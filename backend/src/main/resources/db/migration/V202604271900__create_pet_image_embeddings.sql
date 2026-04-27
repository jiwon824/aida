CREATE TABLE pet_image_embeddings (
    id BIGSERIAL PRIMARY KEY,
    image_id BIGINT NOT NULL,
    round VARCHAR(20) NOT NULL,
    preprocess_profile VARCHAR(50) NOT NULL,
    augment_type VARCHAR(30) NOT NULL,
    model_name VARCHAR(50) NOT NULL,
    model_version VARCHAR(50) NOT NULL,
    vector_dim INT NOT NULL,
    embedding JSONB NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_pet_image_embeddings_image
        FOREIGN KEY (image_id) REFERENCES pet_dataset_images (id) ON DELETE CASCADE,
    CONSTRAINT uq_pet_image_embeddings_lookup
        UNIQUE (image_id, round, preprocess_profile, augment_type, model_version)
);

CREATE INDEX idx_pet_image_embeddings_image_profile_augment
    ON pet_image_embeddings (image_id, preprocess_profile, augment_type);

CREATE INDEX idx_pet_image_embeddings_round_profile_augment_model_active
    ON pet_image_embeddings (round, preprocess_profile, augment_type, model_version, is_active);
