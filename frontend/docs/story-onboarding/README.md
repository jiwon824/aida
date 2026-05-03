# Story Onboarding Reference

This folder keeps source reference files for the story onboarding layout work.

## Files

- `reference/aida_final_script_scenes_v2.json`: full scene script data exported for the AIDA story flow.
- `reference/aida_dialogue_payload_chunks.json`: chunked dialogue payload. Join the string chunks before parsing.

## Usage

Treat these files as reference material, not runtime data. When implementing story screens, extract only the needed scene fields into `src/features/story/data/` and keep the runtime data small, typed, and easy to review.

Do not copy archived wireframe files here unless a later task needs a specific artifact.
