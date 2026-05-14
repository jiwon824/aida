#!/usr/bin/env python3
"""Generate pet image embeddings for R1/R2/TEST sources (DISPLAY excluded by default).

This script is intentionally a production-ready skeleton:
- DB candidate selection and UPSERT are implemented.
- MobileNet inference is left as TODO in `build_embedding_vector`.
- Use `--mock-embedding` for end-to-end pipeline smoke tests.
"""

from __future__ import annotations

import argparse
import json
import os
import random
import re
import sys
import time
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from typing import Iterable, Sequence
import hashlib

DEFAULT_SOURCE_TYPES = (
    "R1_COCOSSD",
    "R2_TRAIN1_WEBP",
    "R2_TRAIN2_WEBP",
    "TEST_WEBP",
)

ROUND_BY_SOURCE_TYPE = {
    "R1_COCOSSD": "ROUND1",
    "R2_TRAIN1_WEBP": "ROUND2",
    "R2_TRAIN2_WEBP": "ROUND2",
    "TEST_WEBP": "TEST",
}

_S3_CLIENT = None
_MOBILENET_MODEL = None

try:
    from PIL import Image
    _BILINEAR = Image.Resampling.BILINEAR
except Exception:  # noqa: BLE001
    _BILINEAR = 2


@dataclass(frozen=True)
class DbConfig:
    host: str
    port: int
    name: str
    user: str
    password: str


@dataclass(frozen=True)
class CandidateImage:
    image_id: int
    s3_bucket: str
    s3_key: str
    data_source_type: str
    pair_key: str


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate embeddings and upsert pet_image_embeddings.")
    parser.add_argument("--env-file", default=".env", help="Path to env file that contains AIDA_DB_*.")
    parser.add_argument("--limit", type=int, default=None, help="Max number of candidates to process.")
    parser.add_argument("--offset", type=int, default=0, help="Offset for candidate query.")
    parser.add_argument("--batch-size", type=int, default=100, help="Batch size for candidate query and commits.")
    parser.add_argument("--dry-run", action="store_true", help="Query and log only. No DB upsert.")
    parser.add_argument("--mock-embedding", action="store_true", help="Use generated mock vectors instead of model inference.")
    parser.add_argument(
        "--source-types",
        nargs="+",
        default=list(DEFAULT_SOURCE_TYPES),
        help="Allowed data_source_type values. DISPLAY is rejected by default.",
    )
    parser.add_argument("--model-name", default="mobilenet_v2", help="Model name for embedding rows.")
    parser.add_argument("--model-version", default="2.1.1", help="Model version for embedding rows.")
    parser.add_argument("--preprocess-profile", default="default_224", help="Preprocess profile value.")
    parser.add_argument("--augment-type", default=None, help="(Deprecated) single augment type value.")
    parser.add_argument(
        "--augment-types",
        nargs="+",
        default=None,
        help="Augment types to generate per image. e.g. none flip_lr rotate_p15 rotate_m15",
    )
    parser.add_argument("--vector-dim", type=int, default=1280, help="Expected embedding dimension.")
    parser.add_argument("--fail-on-error", action="store_true", help="Exit with code 1 if any image embedding fails.")
    return parser.parse_args()


def load_env_file(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.exists():
        return values
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def read_setting(env_values: dict[str, str], key: str, default: str | None = None) -> str | None:
    return os.environ.get(key) or env_values.get(key) or default


def apply_env_values(env_values: dict[str, str]) -> None:
    for key, value in env_values.items():
        os.environ.setdefault(key, value)


def parse_jdbc_url(jdbc_url: str) -> tuple[str, int, str]:
    # Example: jdbc:postgresql://127.0.0.1:5433/aida
    match = re.match(r"^jdbc:postgresql://([^:/]+)(?::(\d+))?/([^?]+)", jdbc_url)
    if not match:
        raise SystemExit(f"Unsupported JDBC url format: {jdbc_url}")
    host = match.group(1)
    port = int(match.group(2) or "5432")
    name = match.group(3)
    return host, port, name


def build_db_config(env_values: dict[str, str]) -> DbConfig:
    jdbc = read_setting(env_values, "AIDA_DB_URL")
    if not jdbc:
        raise SystemExit("AIDA_DB_URL is required in env or --env-file.")
    host, port, name = parse_jdbc_url(jdbc)
    user = read_setting(env_values, "AIDA_DB_USERNAME", "postgres")
    password = read_setting(env_values, "AIDA_DB_PASSWORD", "")
    return DbConfig(host=host, port=port, name=name, user=user or "postgres", password=password or "")


def connect_postgres(config: DbConfig):
    try:
        import psycopg2
    except ImportError as exc:
        raise SystemExit("psycopg2 is required. Install with: pip install psycopg2-binary") from exc

    return psycopg2.connect(
        host=config.host,
        port=config.port,
        dbname=config.name,
        user=config.user,
        password=config.password,
    )


def validate_source_types(source_types: Sequence[str]) -> None:
    normalized = {value.strip().upper() for value in source_types}
    if "DISPLAY" in normalized:
        raise SystemExit("DISPLAY must be excluded for embedding generation.")
    unsupported = sorted(normalized - set(DEFAULT_SOURCE_TYPES))
    if unsupported:
        raise SystemExit(f"Unsupported source types: {unsupported}")


def resolve_augment_types(args: argparse.Namespace) -> list[str]:
    if args.augment_types:
        values = [value.strip() for value in args.augment_types if value.strip()]
    elif args.augment_type:
        values = [args.augment_type.strip()]
    else:
        values = ["none"]
    if not values:
        raise SystemExit("At least one augment type is required.")
    deduped: list[str] = []
    seen = set()
    for value in values:
        if value not in seen:
            deduped.append(value)
            seen.add(value)
    return deduped


def fetch_candidates(cur, source_types: Sequence[str], limit: int | None, offset: int, batch_size: int) -> list[CandidateImage]:
    query = """
        SELECT id, s3_bucket, s3_key, data_source_type, pair_key
        FROM pet_dataset_images
        WHERE is_active = TRUE
          AND data_source_type = ANY(%s)
        ORDER BY id ASC
        OFFSET %s
        LIMIT %s
    """
    effective_limit = batch_size if limit is None else min(batch_size, max(limit, 0))
    cur.execute(query, (list(source_types), offset, effective_limit))
    rows = cur.fetchall()
    return [
        CandidateImage(
            image_id=row[0],
            s3_bucket=row[1],
            s3_key=row[2],
            data_source_type=row[3],
            pair_key=row[4],
        )
        for row in rows
    ]


def _get_s3_client():
    global _S3_CLIENT
    if _S3_CLIENT is not None:
        return _S3_CLIENT
    try:
        import boto3
    except ImportError as exc:
        raise SystemExit("boto3 is required. Install with: pip install boto3") from exc
    _S3_CLIENT = boto3.client("s3")
    return _S3_CLIENT


def _get_mobilenet_model():
    global _MOBILENET_MODEL
    if _MOBILENET_MODEL is not None:
        return _MOBILENET_MODEL
    try:
        from tensorflow.keras.applications import MobileNetV2
    except ImportError as exc:
        raise SystemExit(
            "Failed to import MobileNetV2 from tensorflow.keras. "
            "Check tensorflow/keras installation compatibility. "
            f"Original error: {exc}"
        ) from exc
    # Feature extractor output: 1280-dim ImageNet embedding.
    _MOBILENET_MODEL = MobileNetV2(weights="imagenet", include_top=False, pooling="avg")
    return _MOBILENET_MODEL


def _apply_augmentation(image, augment_type: str):
    try:
        from PIL import ImageOps
    except ImportError as exc:
        raise SystemExit("pillow is required. Install with: pip install pillow") from exc

    if augment_type == "none":
        return image
    if augment_type == "flip_lr":
        return ImageOps.mirror(image)
    if augment_type == "rotate_p15":
        return image.rotate(15, resample=_BILINEAR, expand=False)
    if augment_type == "rotate_m15":
        return image.rotate(-15, resample=_BILINEAR, expand=False)
    raise ValueError(f"Unsupported augment_type: {augment_type}")


def build_embedding_vector(
    candidate: CandidateImage,
    vector_dim: int,
    use_mock: bool,
    augment_type: str = "none",
    s3_client=None,
    model=None,
) -> list[float]:
    if use_mock:
        seed_input = f"{candidate.image_id}:{augment_type}".encode("utf-8")
        seed = int.from_bytes(hashlib.sha256(seed_input).digest()[:8], "big")
        rng = random.Random(seed)
        return [rng.uniform(-1.0, 1.0) for _ in range(vector_dim)]

    try:
        import numpy as np
        from PIL import Image
        from tensorflow.keras.applications.mobilenet_v2 import preprocess_input
    except ImportError as exc:
        raise SystemExit(
            "Failed to import numpy/pillow/tensorflow preprocess_input. "
            "Install dependencies and verify tensorflow.keras compatibility. "
            f"Original error: {exc}"
        ) from exc

    if s3_client is None or model is None:
        raise ValueError("s3_client and model are required when use_mock=False")

    response = s3_client.get_object(Bucket=candidate.s3_bucket, Key=candidate.s3_key)
    image_bytes = response["Body"].read()

    with Image.open(BytesIO(image_bytes)) as img:
        rgb = img.convert("RGB")
        rgb = _apply_augmentation(rgb, augment_type)
        resized = rgb.resize((224, 224), _BILINEAR)
        array = np.asarray(resized, dtype=np.float32)

    batch = np.expand_dims(array, axis=0)
    batch = preprocess_input(batch)
    embedding = model.predict(batch, verbose=0)[0]
    vector = [float(x) for x in embedding]

    if len(vector) != vector_dim:
        raise ValueError(
            f"Embedding dimension mismatch for image_id={candidate.image_id}: "
            f"expected={vector_dim}, actual={len(vector)}"
        )
    return vector


def upsert_embedding_row(
    cur,
    candidate: CandidateImage,
    embedding: list[float],
    model_name: str,
    model_version: str,
    preprocess_profile: str,
    augment_type: str,
) -> None:
    upsert_sql = """
        INSERT INTO pet_image_embeddings (
            image_id,
            round,
            preprocess_profile,
            augment_type,
            model_name,
            model_version,
            vector_dim,
            embedding,
            is_active,
            created_at,
            updated_at
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s, %s, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        ON CONFLICT (image_id, round, preprocess_profile, augment_type, model_version)
        DO UPDATE SET
            model_name = EXCLUDED.model_name,
            vector_dim = EXCLUDED.vector_dim,
            embedding = EXCLUDED.embedding,
            is_active = TRUE,
            updated_at = CURRENT_TIMESTAMP
    """
    round_value = ROUND_BY_SOURCE_TYPE[candidate.data_source_type]
    cur.execute(
        upsert_sql,
        (
            candidate.image_id,
            round_value,
            preprocess_profile,
            augment_type,
            model_name,
            model_version,
            len(embedding),
            json.dumps(embedding),
        ),
    )


def main() -> None:
    args = parse_args()
    validate_source_types(args.source_types)
    augment_types = resolve_augment_types(args)

    env_values = load_env_file(Path(args.env_file))
    apply_env_values(env_values)
    db_config = build_db_config(env_values)

    started = time.time()
    scanned = 0
    success = 0
    failed = 0
    offset = args.offset
    remaining = args.limit
    s3_client = None
    model = None
    if not args.mock_embedding:
        s3_client = _get_s3_client()
        model = _get_mobilenet_model()

    with connect_postgres(db_config) as conn:
        conn.autocommit = False
        with conn.cursor() as cur:
            while True:
                batch_limit = args.batch_size if remaining is None else min(args.batch_size, remaining)
                if batch_limit <= 0:
                    break

                candidates = fetch_candidates(cur, args.source_types, batch_limit, offset, batch_limit)
                if not candidates:
                    break

                scanned += len(candidates)
                print(f"[batch] fetched={len(candidates)} offset={offset}")

                for candidate in candidates:
                    for augment_type in augment_types:
                        try:
                            embedding = build_embedding_vector(
                                candidate,
                                args.vector_dim,
                                args.mock_embedding,
                                augment_type=augment_type,
                                s3_client=s3_client,
                                model=model,
                            )
                            if not args.dry_run:
                                upsert_embedding_row(
                                    cur,
                                    candidate,
                                    embedding,
                                    args.model_name,
                                    args.model_version,
                                    args.preprocess_profile,
                                    augment_type,
                                )
                            success += 1
                        except Exception as exc:  # noqa: BLE001
                            failed += 1
                            print(
                                f"[error] image_id={candidate.image_id} source={candidate.data_source_type} key={candidate.s3_key} augment_type={augment_type} reason={exc}",
                                file=sys.stderr,
                            )
                        finally:
                            processed = success + failed
                            if processed > 0 and processed % 100 == 0:
                                elapsed_now = time.time() - started
                                print(
                                    f"[progress] processed={processed} success={success} failed={failed} elapsed_sec={elapsed_now:.2f}"
                                )

                if args.dry_run:
                    conn.rollback()
                else:
                    conn.commit()

                offset += len(candidates)
                if remaining is not None:
                    remaining -= len(candidates)

    elapsed = time.time() - started
    print("\n=== Embedding Job Summary ===")
    print(f"source_types={','.join(args.source_types)}")
    print(f"dry_run={args.dry_run} mock_embedding={args.mock_embedding}")
    print(f"augment_types={','.join(augment_types)}")
    print(f"processed={scanned} success={success} failed={failed}")
    print(f"vector_dim={args.vector_dim}")
    print(f"elapsed_sec={elapsed:.2f}")

    if args.fail_on_error and failed > 0:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
