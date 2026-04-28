ALTER TABLE pet_dataset_images
    ADD COLUMN data_source_type VARCHAR(40) NOT NULL ;

ALTER TABLE pet_dataset_images
    ADD CONSTRAINT ck_pet_dataset_images_data_source_type
        CHECK (data_source_type IN ('R1_COCOSSD', 'R2_TRAIN1_WEBP', 'R2_TRAIN2_WEBP', 'TEST_WEBP', 'DISPLAY'));

CREATE INDEX idx_pet_dataset_images_data_source_type_active
    ON pet_dataset_images (data_source_type, is_active);

