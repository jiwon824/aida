# Frontend Asset WebP Hook

## Summary

- Targets: `frontend/src/assets/images/**`, `frontend/src/assets/sprites/**`
- Only lowercase `.png` files are converted.
- The pre-commit hook processes staged PNG files only.
- The matching WebP path is derived directly from each PNG path.
- The converter remains at `backend/scripts/convert_frontend_assets_to_webp.mjs`.

## One-Time Setup

```bash
git config core.hooksPath .githooks
pnpm --dir backend/scripts install
pnpm --dir frontend install
```

## Manual Run

```bash
pnpm --dir frontend run ensure:staged:webp
```

## Notes

- If a PNG was modified but not staged with `git add`, the hook will ignore it.
- Uppercase extensions such as `.PNG` are not converted.
- PNG deletion does not automatically delete the matching `.webp` file.
