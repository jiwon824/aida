CREATE TABLE pet_datasets (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    training_round VARCHAR(20) NOT NULL,
    split_type VARCHAR(20) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pet_dataset_images (
    id BIGSERIAL PRIMARY KEY,
    dataset_id BIGINT NOT NULL,
    label VARCHAR(20) NOT NULL,
    group_tag VARCHAR(50) NOT NULL,
    s3_bucket VARCHAR(100) NOT NULL,
    s3_key VARCHAR(500) NOT NULL UNIQUE,
    image_url VARCHAR(1000),
    original_file_name VARCHAR(255),
    content_type VARCHAR(100),
    file_size BIGINT,
    color_tag VARCHAR(50),
    background_tag VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pet_dataset_images_dataset
        FOREIGN KEY (dataset_id) REFERENCES pet_datasets (id) ON DELETE CASCADE
);

CREATE INDEX idx_pet_datasets_code_active
    ON pet_datasets (code, is_active);

CREATE INDEX idx_pet_dataset_images_dataset_group_active
    ON pet_dataset_images (dataset_id, group_tag, is_active);

CREATE INDEX idx_pet_dataset_images_dataset_label_active
    ON pet_dataset_images (dataset_id, label, is_active);
