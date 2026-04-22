# Pet Learn Dataset Layout

## 1) Raw Dataset (total 240)
- `raw/black_cat`: 50
- `raw/white_cat`: 35
- `raw/other_cat`: 35
- `raw/black_dog`: 35
- `raw/white_dog`: 50
- `raw/other_dog`: 35

## 2) Split Plan
- `splits/train_stage1`
  - `black_cat`: 10
  - `white_dog`: 10
- `splits/test`
  - `black_cat`: 3
  - `white_dog`: 3
  - `black_dog`: 3
  - `white_cat`: 3
  - `other_cat`: 4
  - `other_dog`: 4
- `splits/train_stage2`
  - `white_cat`: 5
  - `other_cat`: 5
  - `black_dog`: 5
  - `other_dog`: 5

## Naming Rule
- Use lowercase snake-style folder names.
- Keep image file names unique across all folders.
