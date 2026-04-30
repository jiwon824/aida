CREATE TABLE user_learning_scenario_progress (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    scenario_code VARCHAR(30) NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_learning_scenario_progress_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uk_user_learning_scenario_progress_user_scenario
        UNIQUE (user_id, scenario_code)
);

CREATE INDEX idx_user_learning_scenario_progress_user
    ON user_learning_scenario_progress (user_id);
