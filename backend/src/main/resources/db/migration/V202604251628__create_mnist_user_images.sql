CREATE TABLE mnist_user_images (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    label INT NOT NULL,
    s3_key VARCHAR(500) NOT NULL UNIQUE,
    file_size_bytes BIGINT NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    image_width INT NOT NULL,
    image_height INT NOT NULL,
    upload_status VARCHAR(20) NOT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mnist_user_images_user
        FOREIGN KEY (user_id) REFERENCES users (id)
);
