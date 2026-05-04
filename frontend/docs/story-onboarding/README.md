# Story Onboarding Reference

This folder keeps source reference files for the story onboarding layout work.

## Files

- `reference/aida-town-full-script-v2.1.md`: canonical full story script for scenario, dialogue, and review alignment.
- `reference/aida_final_script_scenes_v2.json`: full scene script data exported for the AIDA story flow.
- `reference/aida_dialogue_payload_chunks.json`: chunked dialogue payload. Join the string chunks before parsing.
- `parts/*-scenes.json`: part-level reference copies split from the full scene JSON.

## Usage

Treat these files as reference material, not runtime data. When implementing story screens, extract only the needed scene fields into `src/features/story/data/` and keep the runtime data small, typed, and easy to review. See `../story-publishing-guide.md` for the part ranges and publishing rules.

Do not copy archived wireframe files here unless a later task needs a specific artifact.

## Layout Guidelines

- Fill the full viewport with the scene background.
- Treat the bottom 20-25% as the dialogue safe area when a dialogue panel is visible.
- Keep important character faces, mission objects, and interactive targets above the dialogue safe area.
- Place speaking characters in the scene layer, not inside the dialogue panel.
- Hide the dialogue panel on non-dialogue beats so the background can use the full viewport.
