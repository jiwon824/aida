#!/usr/bin/env python3
"""Import Pet S3 object metadata into pet_dataset_images (v2 for 2-2 layout).

Default layout (2-2, complete local PET paths):
- train_stage1: pet/train1/cocossd_crop_webp/train_stage1/{group}/*.webp
- train_stage2: pet/train2/webp/{group}/*.webp
- test:         pet/test/webp/{group}/*.webp
- display:      pet/display/{split}/{group}/*

You can switch to other 2-2 layouts with --layout:
- raw
- display
- train1_webp
- all_22
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import hmac
import json
import mimetypes
import os
import subprocess
import sys
from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable
from urllib import parse, request
from xml.etree import ElementTree


DATASET_CODES = ("train_stage1", "test", "train_stage2")

GROUPS = {
    "black_cat": ("BLACK_CAT", "CAT", "BLACK"),
    "white_cat": ("WHITE_CAT", "CAT", "WHITE"),
    "other_cat": ("OTHER_CAT", "CAT", "OTHER"),
    "black_dog": ("BLACK_DOG", "DOG", "BLACK"),
    "white_dog": ("WHITE_DOG", "DOG", "WHITE"),
    "other_dog": ("OTHER_DOG", "DOG", "OTHER"),
}

MINIMUM_COUNTS = {
    ("train_stage1", "BLACK_CAT"): 10,
    ("train_stage1", "WHITE_DOG"): 10,
    ("test", "BLACK_CAT"): 3,
    ("test", "WHITE_DOG"): 3,
    ("test", "BLACK_DOG"): 3,
    ("test", "WHITE_CAT"): 3,
    ("test", "OTHER_CAT"): 4,
    ("test", "OTHER_DOG"): 4,
    ("train_stage2", "WHITE_CAT"): 5,
    ("train_stage2", "OTHER_CAT"): 5,
    ("train_stage2", "BLACK_DOG"): 5,
    ("train_stage2", "OTHER_DOG"): 5,
}

ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


@dataclass(frozen=True)
class PrefixRule:
    name: str
    s3_prefix: str
    parser_mode: str  # group | split_group
    dataset_code: str | None = None


LAYOUT_RULES = {
    "default_22": [
        PrefixRule(
            name="round1-cocossd",
            s3_prefix="pet/train1/cocossd_crop_webp",
            parser_mode="split_group",
            dataset_code="train_stage1",
        ),
        PrefixRule(
            name="round2-webp",
            s3_prefix="pet/train2/webp",
            parser_mode="group",
            dataset_code="train_stage2",
        ),
        PrefixRule(
            name="test-webp",
            s3_prefix="pet/test/webp",
            parser_mode="group",
            dataset_code="test",
        ),
    ],
    "train1_webp": [
        PrefixRule(
            name="round1-webp",
            s3_prefix="pet/train1/webp",
            parser_mode="group",
            dataset_code="train_stage1",
        ),
    ],
    "raw": [
        PrefixRule(
            name="raw",
            s3_prefix="pet/raw",
            parser_mode="split_group",
            dataset_code=None,
        ),
    ],
    "display": [
        PrefixRule(
            name="display",
            s3_prefix="pet/display",
            parser_mode="split_group",
            dataset_code=None,
        ),
    ],
}
LAYOUT_RULES["all_22"] = (
    LAYOUT_RULES["default_22"]
    + LAYOUT_RULES["train1_webp"]
    + LAYOUT_RULES["raw"]
    + LAYOUT_RULES["display"]
)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate or execute SQL for Pet S3 image metadata import (2-2 layout v2)."
    )
    parser.add_argument("--env-file", default=".env", help="Path to backend .env file")
    parser.add_argument("--bucket", help="S3 bucket name. Overrides env values.")
    parser.add_argument(
        "--layout",
        action="append",
        choices=tuple(LAYOUT_RULES.keys()),
        help="2-2 layout preset. Can be passed multiple times. Default: all_22.",
    )
    parser.add_argument(
        "--prefix",
        action="append",
        default=[],
        help="Custom S3 prefix to scan. Uses split_group parser by default.",
    )
    parser.add_argument(
        "--input-json",
        action="append",
        default=[],
        help="Optional aws s3api list-objects-v2 JSON file. Can be passed multiple times.",
    )
    parser.add_argument(
        "--s3-client",
        choices=("auto", "aws-cli", "signed-rest"),
        default="auto",
        help="S3 listing client. auto tries AWS CLI first and falls back to signed REST.",
    )
    parser.add_argument(
        "--output-sql",
        default="build/pet_dataset_images_import_v2.sql",
        help="SQL file path to write.",
    )
    parser.add_argument(
        "--execute-docker-container",
        help="Optional Docker container name to run psql in after SQL generation.",
    )
    parser.add_argument("--db-user", help="Database user for docker psql execution.")
    parser.add_argument("--db-name", help="Database name for docker psql execution.")
    return parser.parse_args()


def load_env_file(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.exists():
        return values

    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def resolve_bucket(args: argparse.Namespace, env_values: dict[str, str]) -> str:
    candidates = (
        args.bucket,
        env_values.get("AWS_S3_BUCKET"),
        env_values.get("AWS_BUCKET_NAME"),
        env_values.get("S3_BUCKET"),
        env_values.get("CLOUD_AWS_S3_BUCKET"),
    )
    for value in candidates:
        if value:
            return value
    raise SystemExit("S3 bucket is required. Set --bucket or AWS_S3_BUCKET.")


def aws_env(env_values: dict[str, str]) -> dict[str, str]:
    merged = os.environ.copy()
    for key, value in env_values.items():
        if key.startswith("AWS_") or key in {"AWS_PROFILE"}:
            merged[key] = value
    return merged


def env_value(env_values: dict[str, str], *keys: str) -> str | None:
    for key in keys:
        value = os.environ.get(key) or env_values.get(key)
        if value:
            return value
    return None


def list_s3_objects_cli(bucket: str, prefix: str, env: dict[str, str]) -> list[dict]:
    objects: list[dict] = []
    continuation_token: str | None = None

    while True:
        command = [
            "aws",
            "s3api",
            "list-objects-v2",
            "--bucket",
            bucket,
            "--prefix",
            prefix,
            "--output",
            "json",
        ]
        if continuation_token:
            command.extend(["--continuation-token", continuation_token])

        try:
            result = subprocess.run(
                command,
                check=False,
                capture_output=True,
                text=True,
                encoding="utf-8",
                env=env,
            )
        except FileNotFoundError as exc:
            raise FileNotFoundError("AWS CLI was not found.") from exc
        if result.returncode != 0:
            raise RuntimeError(result.stderr.strip() or "AWS CLI list-objects-v2 failed.")

        payload = json.loads(result.stdout or "{}")
        objects.extend(payload.get("Contents", []))
        if not payload.get("IsTruncated"):
            break
        continuation_token = payload.get("NextContinuationToken")
        if not continuation_token:
            break

    return objects


def signing_key(secret_key: str, date_stamp: str, region: str, service: str) -> bytes:
    date_key = hmac.new(("AWS4" + secret_key).encode("utf-8"), date_stamp.encode("utf-8"), hashlib.sha256).digest()
    region_key = hmac.new(date_key, region.encode("utf-8"), hashlib.sha256).digest()
    service_key = hmac.new(region_key, service.encode("utf-8"), hashlib.sha256).digest()
    return hmac.new(service_key, b"aws4_request", hashlib.sha256).digest()


def list_s3_objects_signed_rest(bucket: str, prefix: str, env_values: dict[str, str]) -> list[dict]:
    access_key = env_value(env_values, "AWS_ACCESS_KEY_ID")
    secret_key = env_value(env_values, "AWS_SECRET_ACCESS_KEY")
    session_token = env_value(env_values, "AWS_SESSION_TOKEN")
    region = env_value(env_values, "AWS_REGION", "AWS_DEFAULT_REGION", "CLOUD_AWS_REGION") or "ap-northeast-2"

    if not access_key or not secret_key:
        raise SystemExit("AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are required for signed REST S3 listing.")

    objects: list[dict] = []
    continuation_token: str | None = None
    while True:
        params = {
            "list-type": "2",
            "prefix": prefix,
        }
        if continuation_token:
            params["continuation-token"] = continuation_token

        now = dt.datetime.now(dt.UTC)
        amz_date = now.strftime("%Y%m%dT%H%M%SZ")
        date_stamp = now.strftime("%Y%m%d")
        service = "s3"
        host = f"{bucket}.s3.{region}.amazonaws.com"
        payload_hash = hashlib.sha256(b"").hexdigest()
        canonical_query = parse.urlencode(sorted(params.items()), quote_via=parse.quote, safe="-_.~")

        headers = {
            "host": host,
            "x-amz-content-sha256": payload_hash,
            "x-amz-date": amz_date,
        }
        if session_token:
            headers["x-amz-security-token"] = session_token

        signed_headers = ";".join(sorted(headers))
        canonical_headers = "".join(f"{key}:{headers[key]}\n" for key in sorted(headers))
        canonical_request = "\n".join(
            [
                "GET",
                "/",
                canonical_query,
                canonical_headers,
                signed_headers,
                payload_hash,
            ]
        )

        credential_scope = f"{date_stamp}/{region}/{service}/aws4_request"
        string_to_sign = "\n".join(
            [
                "AWS4-HMAC-SHA256",
                amz_date,
                credential_scope,
                hashlib.sha256(canonical_request.encode("utf-8")).hexdigest(),
            ]
        )
        signature = hmac.new(
            signing_key(secret_key, date_stamp, region, service),
            string_to_sign.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

        authorization = (
            "AWS4-HMAC-SHA256 "
            f"Credential={access_key}/{credential_scope}, "
            f"SignedHeaders={signed_headers}, "
            f"Signature={signature}"
        )
        headers["Authorization"] = authorization

        url = f"https://{host}/?{canonical_query}"
        req = request.Request(url, headers=headers, method="GET")
        try:
            with request.urlopen(req, timeout=30) as response:
                payload = response.read()
        except Exception as exc:
            raise SystemExit(f"S3 signed REST listing failed for prefix {prefix}: {exc}") from exc

        root = ElementTree.fromstring(payload)
        for content in root.findall(".//{*}Contents"):
            key = content.findtext("{*}Key")
            size_text = content.findtext("{*}Size")
            if key:
                objects.append({"Key": key, "Size": int(size_text or "0")})

        is_truncated = (root.findtext(".//{*}IsTruncated") or "").lower() == "true"
        if not is_truncated:
            break
        continuation_token = root.findtext(".//{*}NextContinuationToken")
        if not continuation_token:
            break

    return objects


def list_s3_objects(
        bucket: str,
        prefix: str,
        env: dict[str, str],
        env_values: dict[str, str],
        client: str
) -> list[dict]:
    if client in {"auto", "aws-cli"}:
        try:
            return list_s3_objects_cli(bucket, prefix, env)
        except (FileNotFoundError, RuntimeError) as exc:
            if client == "aws-cli":
                raise SystemExit(str(exc)) from exc
            print(f"[info] AWS CLI unavailable for {prefix}; falling back to signed REST.", file=sys.stderr)

    return list_s3_objects_signed_rest(bucket, prefix, env_values)


def load_objects_from_json_files(paths: Iterable[str]) -> list[dict]:
    objects: list[dict] = []
    for path_value in paths:
        path = Path(path_value)
        payload = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(payload, list):
            objects.extend(payload)
            continue
        objects.extend(payload.get("Contents", []))
    return objects


def normalize_prefix(value: str) -> str:
    return value.strip("/")


def rules_from_args(args: argparse.Namespace) -> list[PrefixRule]:
    selected_layouts = args.layout or ["all_22"]
    rules: list[PrefixRule] = []
    seen: set[tuple[str, str, str, str | None]] = set()

    for layout in selected_layouts:
        for rule in LAYOUT_RULES[layout]:
            key = (rule.name, rule.s3_prefix, rule.parser_mode, rule.dataset_code)
            if key in seen:
                continue
            seen.add(key)
            rules.append(rule)

    for raw_prefix in args.prefix:
        prefix = normalize_prefix(raw_prefix)
        key = (f"custom:{prefix}", prefix, "split_group", None)
        if key in seen:
            continue
        seen.add(key)
        rules.append(
            PrefixRule(
                name=f"custom:{prefix}",
                s3_prefix=prefix,
                parser_mode="split_group",
                dataset_code=None,
            )
        )

    return rules


def parse_object_with_rule(key: str, size: int | None, bucket: str, rule: PrefixRule) -> dict | None:
    if key.endswith("/"):
        return None

    prefix = f"{rule.s3_prefix}/"
    if key != rule.s3_prefix and not key.startswith(prefix):
        return None

    relative_key = key[len(prefix):] if key.startswith(prefix) else ""
    parts = [part for part in relative_key.split("/") if part]
    if not parts:
        return None

    dataset_code: str
    group_dir: str
    file_name = parts[-1]
    extension = Path(file_name).suffix.lower()
    if extension and extension not in ALLOWED_IMAGE_EXTENSIONS:
        return None

    if rule.parser_mode == "group":
        if len(parts) < 2:
            print(f"[skip] unsupported key path for group mode: {key}", file=sys.stderr)
            return None
        if not rule.dataset_code:
            print(f"[skip] missing dataset_code for group mode: {key}", file=sys.stderr)
            return None
        dataset_code = rule.dataset_code
        group_dir = parts[0]
    elif rule.parser_mode == "split_group":
        if len(parts) < 3:
            print(f"[skip] unsupported key path for split_group mode: {key}", file=sys.stderr)
            return None
        dataset_code = parts[0]
        group_dir = parts[1]
        if rule.dataset_code and dataset_code != rule.dataset_code:
            print(
                f"[skip] split mismatch ({dataset_code} != {rule.dataset_code}): {key}",
                file=sys.stderr,
            )
            return None
    else:
        print(f"[skip] unknown parser mode {rule.parser_mode}: {key}", file=sys.stderr)
        return None

    if dataset_code not in DATASET_CODES:
        print(f"[skip] unsupported split: {key}", file=sys.stderr)
        return None
    if group_dir not in GROUPS:
        print(f"[skip] unsupported group: {key}", file=sys.stderr)
        return None

    group_tag, label, color_tag = GROUPS[group_dir]
    content_type = mimetypes.guess_type(file_name)[0] or "application/octet-stream"
    file_stem = Path(file_name).stem
    pair_key = f"{dataset_code}/{group_dir}/{file_stem}"
    if rule.s3_prefix.startswith("pet/display"):
        data_source_type = "DISPLAY"
    elif rule.s3_prefix.startswith("pet/train1/cocossd_crop_webp"):
        data_source_type = "R1_COCOSSD"
    elif rule.s3_prefix.startswith("pet/train1/webp"):
        data_source_type = "R2_TRAIN1_WEBP"
    elif rule.s3_prefix.startswith("pet/train2/webp"):
        data_source_type = "R2_TRAIN2_WEBP"
    elif rule.s3_prefix.startswith("pet/test/webp"):
        data_source_type = "TEST_WEBP"
    else:
        data_source_type = "R1_COCOSSD"

    return {
        "split": dataset_code,
        "label": label,
        "group_tag": group_tag,
        "s3_bucket": bucket,
        "s3_key": key,
        "original_file_name": file_name,
        "content_type": content_type,
        "file_size": size,
        "color_tag": color_tag,
        "pair_key": pair_key,
        "data_source_type": data_source_type,
    }


def sql_literal(value: object) -> str:
    if value is None:
        return "NULL"
    if isinstance(value, bool):
        return "TRUE" if value else "FALSE"
    if isinstance(value, int):
        return str(value)
    escaped = str(value).replace("'", "''")
    return f"'{escaped}'"


def build_sql(rows: Iterable[dict]) -> str:
    statements = [
        "BEGIN;",
        "",
    ]
    for row in rows:
        statements.append(
            "\n".join(
                [
                    "INSERT INTO pet_dataset_images (",
                    "    dataset_id,",
                    "    label,",
                    "    group_tag,",
                    "    s3_bucket,",
                    "    s3_key,",
                    "    image_url,",
                    "    original_file_name,",
                    "    content_type,",
                    "    file_size,",
                    "    color_tag,",
                    "    background_tag,",
                    "    pair_key,",
                    "    data_source_type,",
                    "    is_active,",
                    "    created_at,",
                    "    updated_at",
                    ")",
                    "SELECT",
                    "    d.id,",
                    f"    {sql_literal(row['label'])},",
                    f"    {sql_literal(row['group_tag'])},",
                    f"    {sql_literal(row['s3_bucket'])},",
                    f"    {sql_literal(row['s3_key'])},",
                    "    NULL,",
                    f"    {sql_literal(row['original_file_name'])},",
                    f"    {sql_literal(row['content_type'])},",
                    f"    {sql_literal(row['file_size'])},",
                    f"    {sql_literal(row['color_tag'])},",
                    "    NULL,",
                    f"    {sql_literal(row['pair_key'])},",
                    f"    {sql_literal(row['data_source_type'])},",
                    "    TRUE,",
                    "    CURRENT_TIMESTAMP,",
                    "    CURRENT_TIMESTAMP",
                    "FROM pet_datasets d",
                    f"WHERE d.code = {sql_literal(row['split'])}",
                    "ON CONFLICT (s3_key) DO UPDATE SET",
                    "    dataset_id = EXCLUDED.dataset_id,",
                    "    label = EXCLUDED.label,",
                    "    group_tag = EXCLUDED.group_tag,",
                    "    s3_bucket = EXCLUDED.s3_bucket,",
                    "    image_url = EXCLUDED.image_url,",
                    "    original_file_name = EXCLUDED.original_file_name,",
                    "    content_type = EXCLUDED.content_type,",
                    "    file_size = EXCLUDED.file_size,",
                    "    color_tag = EXCLUDED.color_tag,",
                    "    background_tag = EXCLUDED.background_tag,",
                    "    pair_key = EXCLUDED.pair_key,",
                    "    data_source_type = EXCLUDED.data_source_type,",
                    "    is_active = TRUE,",
                    "    updated_at = CURRENT_TIMESTAMP;",
                    "",
                ]
            )
        )
    statements.append("COMMIT;")
    statements.append("")
    return "\n".join(statements)


def parse_db_name(env_values: dict[str, str]) -> str:
    url = env_values.get("SPRING_DATASOURCE_URL", "")
    if "/" in url:
        return url.rsplit("/", 1)[-1].split("?", 1)[0] or "aida"
    return "aida"


def execute_sql_in_docker(container: str, db_user: str, db_name: str, sql: str) -> None:
    command = ["docker", "exec", "-i", container, "psql", "-U", db_user, "-d", db_name]
    result = subprocess.run(
        command,
        input=sql,
        check=False,
        text=True,
        encoding="utf-8",
        capture_output=True,
    )
    if result.stdout:
        print(result.stdout)
    if result.returncode != 0:
        raise SystemExit(result.stderr.strip() or "docker psql execution failed.")


def print_summary(rows: list[dict], rules: list[PrefixRule]) -> None:
    print("Applied prefix rules:")
    for rule in rules:
        dataset_text = rule.dataset_code if rule.dataset_code else "derived-from-path"
        print(f"- {rule.name}: {rule.s3_prefix} ({rule.parser_mode}, {dataset_text})")

    print(f"Total rows to upsert: {len(rows)}")

    counts = Counter((row["split"], row["group_tag"]) for row in rows)
    print("Imported object count summary:")
    for split in DATASET_CODES:
        split_counts = {
            group_tag: count
            for (count_split, group_tag), count in sorted(counts.items())
            if count_split == split
        }
        print(f"- {split}: {split_counts or {}}")

    for key, minimum in MINIMUM_COUNTS.items():
        actual = counts.get(key, 0)
        if actual < minimum:
            print(
                f"[warn] {key[0]} {key[1]} has {actual}, required at least {minimum}.",
                file=sys.stderr,
            )


def main() -> None:
    args = parse_args()
    env_file = Path(args.env_file)
    env_values = load_env_file(env_file)
    bucket = resolve_bucket(args, env_values)
    rules = rules_from_args(args)

    key_to_row: dict[str, dict] = {}
    if args.input_json:
        for obj in load_objects_from_json_files(args.input_json):
            key = obj.get("Key")
            if not key:
                continue
            for rule in rules:
                row = parse_object_with_rule(key, obj.get("Size"), bucket, rule)
                if not row:
                    continue
                key_to_row.setdefault(key, row)
                break
    else:
        env = aws_env(env_values)
        for rule in rules:
            for obj in list_s3_objects(bucket, rule.s3_prefix.rstrip("/") + "/", env, env_values, args.s3_client):
                row = parse_object_with_rule(obj["Key"], obj.get("Size"), bucket, rule)
                if not row:
                    continue
                key_to_row.setdefault(obj["Key"], row)

    rows = list(key_to_row.values())
    sql = build_sql(rows)
    output_path = Path(args.output_sql)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(sql, encoding="utf-8")
    print(f"Wrote SQL: {output_path}")
    print_summary(rows, rules)

    if args.execute_docker_container:
        db_user = args.db_user or env_values.get("SPRING_DATASOURCE_USERNAME") or "postgres"
        db_name = args.db_name or parse_db_name(env_values)
        execute_sql_in_docker(args.execute_docker_container, db_user, db_name, sql)


if __name__ == "__main__":
    main()

