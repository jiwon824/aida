ALTER TABLE mnist_personal_weights
    RENAME COLUMN weights_data TO weights_json;

ALTER TABLE mnist_personal_weights
    RENAME COLUMN accuracy_after TO best_accuracy;

ALTER TABLE mnist_personal_weights
    DROP COLUMN base_model_version;

ALTER TABLE mnist_personal_weights
    DROP COLUMN sample_count;
