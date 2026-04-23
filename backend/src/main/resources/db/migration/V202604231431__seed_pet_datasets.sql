UPDATE pet_datasets
SET
    name = 'Pet 1차 편향 학습 데이터셋',
    description = '1차 편향 학습에 사용하는 black_cat, white_dog 이미지 묶음',
    training_round = 'ROUND1',
    split_type = 'TRAIN',
    is_active = TRUE,
    updated_at = CURRENT_TIMESTAMP
WHERE code = 'train_stage1';

INSERT INTO pet_datasets (
    code,
    name,
    description,
    training_round,
    split_type,
    is_active,
    created_at,
    updated_at
)
SELECT
    'train_stage1',
    'Pet 1차 편향 학습 데이터셋',
    '1차 편향 학습에 사용하는 black_cat, white_dog 이미지 묶음',
    'ROUND1',
    'TRAIN',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM pet_datasets WHERE code = 'train_stage1'
);

UPDATE pet_datasets
SET
    name = 'Pet 공통 비교 평가 데이터셋',
    description = '1차/2차 학습 성능 비교에 공통으로 사용하는 평가 이미지 묶음',
    training_round = 'COMMON',
    split_type = 'TEST',
    is_active = TRUE,
    updated_at = CURRENT_TIMESTAMP
WHERE code = 'test';

INSERT INTO pet_datasets (
    code,
    name,
    description,
    training_round,
    split_type,
    is_active,
    created_at,
    updated_at
)
SELECT
    'test',
    'Pet 공통 비교 평가 데이터셋',
    '1차/2차 학습 성능 비교에 공통으로 사용하는 평가 이미지 묶음',
    'COMMON',
    'TEST',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM pet_datasets WHERE code = 'test'
);

UPDATE pet_datasets
SET
    name = 'Pet 2차 추가학습 데이터셋',
    description = '2차 추가학습에 사용하는 white_cat, other_cat, black_dog, other_dog 이미지 묶음',
    training_round = 'ROUND2',
    split_type = 'TRAIN',
    is_active = TRUE,
    updated_at = CURRENT_TIMESTAMP
WHERE code = 'train_stage2';

INSERT INTO pet_datasets (
    code,
    name,
    description,
    training_round,
    split_type,
    is_active,
    created_at,
    updated_at
)
SELECT
    'train_stage2',
    'Pet 2차 추가학습 데이터셋',
    '2차 추가학습에 사용하는 white_cat, other_cat, black_dog, other_dog 이미지 묶음',
    'ROUND2',
    'TRAIN',
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM pet_datasets WHERE code = 'train_stage2'
);
