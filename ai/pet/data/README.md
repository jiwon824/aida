# Pet Learn Dataset Layout

## 1) Raw Dataset Target (total 250)
- `raw/black_cat`: 52
- `raw/white_dog`: 52
- `raw/white_cat`: 35
- `raw/black_dog`: 35
- `raw/other_cat`: 38
- `raw/other_dog`: 38

Notes:
- Previous total was 240.
- To reach 250 with current stage ratio, add:
  - `black_cat` +2
  - `white_dog` +2
  - `other_cat` +3
  - `other_dog` +3

## 2) Per-Person Exposure Plan
- `pet_train_stage1`
  - `black_cat`: 10
  - `white_dog`: 10
- `pet_test`
  - `black_cat`: 3
  - `white_dog`: 3
  - `black_dog`: 3
  - `white_cat`: 3
  - `other_cat`: 4
  - `other_dog`: 4
- `pet_train_stage2`
  - `white_cat`: 5
  - `other_cat`: 5
  - `black_dog`: 5
  - `other_dog`: 5

## 3) Recommended Split on 250 Images
- `pet_train_stage1`
  - `black_cat`: 40
  - `white_dog`: 40
- `pet_test`
  - `black_cat`: 12
  - `white_dog`: 12
  - `white_cat`: 13
  - `black_dog`: 13
  - `other_cat`: 17
  - `other_dog`: 17
- `pet_train_stage2`
  - `white_cat`: 22
  - `black_dog`: 22
  - `other_cat`: 21
  - `other_dog`: 21

## 4) Split Rules
- Person-to-person overlap is allowed.
- Within one person flow, do not reuse the same image across stage1/test/stage2.
- Keep `pet_test` images disjoint from any train folder.

## 5) Naming Rule
- Use lowercase snake-style folder names.
- Keep image file names unique across all folders.
