ALTER TABLE pet_dataset_images
    ADD COLUMN pair_key VARCHAR(255);

CREATE INDEX idx_pet_dataset_images_pair_key_active
    ON pet_dataset_images (pair_key, is_active);
