#!/usr/bin/env python3
"""Prepare pet images for S3 upload: resize + convert to WebP.

This script keeps the original relative directory layout (split/group/...).
Typical usage:
  python backend/scripts/prepare_pet_images_webp.py ^
    --input-root eunji/s3_pet ^
    --output-root eunji/s3_pet_webp_224 ^
    --size 224 ^
    --mode letterbox
"""

from __future__ import annotations

import argparse
from pathlib import Path
from typing import Iterable

from PIL import Image, ImageOps


IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Resize and convert pet dataset images to WebP while preserving folder layout."
    )
    parser.add_argument(
        "--input-root",
        required=True,
        help="Input root folder (example: eunji/s3_pet).",
    )
    parser.add_argument(
        "--output-root",
        required=True,
        help="Output root folder (example: eunji/s3_pet_webp_224).",
    )
    parser.add_argument(
        "--size",
        type=int,
        default=224,
        help="Target width/height (square). Default: 224",
    )
    parser.add_argument(
        "--mode",
        choices=("letterbox", "center-crop", "stretch"),
        default="letterbox",
        help="Resize mode. Default: letterbox",
    )
    parser.add_argument(
        "--quality",
        type=int,
        default=90,
        help="WebP quality (0-100). Default: 90",
    )
    parser.add_argument(
        "--overwrite",
        action="store_true",
        help="Overwrite existing output files.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print planned actions without writing files.",
    )
    return parser.parse_args()


def iter_image_files(root: Path) -> Iterable[Path]:
    for path in root.rglob("*"):
        if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS:
            yield path


def resize_letterbox(image: Image.Image, size: int) -> Image.Image:
    image = image.copy()
    image.thumbnail((size, size), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (size, size), (128, 128, 128))
    offset = ((size - image.width) // 2, (size - image.height) // 2)
    canvas.paste(image, offset)
    return canvas


def resize_center_crop(image: Image.Image, size: int) -> Image.Image:
    return ImageOps.fit(
        image,
        (size, size),
        method=Image.Resampling.LANCZOS,
        centering=(0.5, 0.5),
    )


def resize_stretch(image: Image.Image, size: int) -> Image.Image:
    return image.resize((size, size), Image.Resampling.LANCZOS)


def transform_image(source: Path, target: Path, size: int, mode: str, quality: int) -> None:
    with Image.open(source) as raw:
        image = ImageOps.exif_transpose(raw).convert("RGB")
        if mode == "letterbox":
            image = resize_letterbox(image, size)
        elif mode == "center-crop":
            image = resize_center_crop(image, size)
        else:
            image = resize_stretch(image, size)

        target.parent.mkdir(parents=True, exist_ok=True)
        image.save(target, format="WEBP", quality=quality, method=6)


def main() -> None:
    args = parse_args()
    input_root = Path(args.input_root).resolve()
    output_root = Path(args.output_root).resolve()

    if not input_root.exists():
        raise SystemExit(f"Input root does not exist: {input_root}")

    sources = sorted(iter_image_files(input_root))
    if not sources:
        raise SystemExit(f"No image files found under: {input_root}")

    converted = 0
    skipped = 0

    for source in sources:
        relative = source.relative_to(input_root)
        target = output_root.joinpath(relative).with_suffix(".webp")

        if target.exists() and not args.overwrite:
            skipped += 1
            continue

        if args.dry_run:
            print(f"[dry-run] {source} -> {target}")
            converted += 1
            continue

        try:
            transform_image(
                source=source,
                target=target,
                size=args.size,
                mode=args.mode,
                quality=args.quality,
            )
            converted += 1
        except Exception as exc:
            print(f"[error] Failed: {source} ({exc})")

    print("Done.")
    print(f"- input_root: {input_root}")
    print(f"- output_root: {output_root}")
    print(f"- mode: {args.mode}, size: {args.size}, quality: {args.quality}")
    print(f"- converted: {converted}")
    print(f"- skipped(existing): {skipped}")


if __name__ == "__main__":
    main()
