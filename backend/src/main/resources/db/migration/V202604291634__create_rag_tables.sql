${rag_vector_extension_statement};

CREATE TABLE rag_user_preference_cards (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    favorite_color VARCHAR(50) NOT NULL,
    favorite_food VARCHAR(50) NOT NULL,
    yesterday_food VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rag_user_preference_cards_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE rag_villager_cards (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    owner_name VARCHAR(50) NOT NULL,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    favorite_color VARCHAR(50) NOT NULL,
    favorite_food VARCHAR(50) NOT NULL,
    yesterday_food VARCHAR(50) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rag_villager_cards_active_sort
    ON rag_villager_cards (is_active, sort_order);

CREATE TABLE rag_knowledge_cards (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    owner_type VARCHAR(30) NOT NULL,
    owner_name VARCHAR(50),
    user_id BIGINT,
    scenario_code VARCHAR(50) NOT NULL,
    source_type VARCHAR(30) NOT NULL,
    source_id BIGINT,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rag_knowledge_cards_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT chk_rag_knowledge_cards_owner_type
        CHECK (owner_type IN ('USER', 'VILLAGER')),
    CONSTRAINT chk_rag_knowledge_cards_source_type
        CHECK (source_type IN ('USER_PREFERENCE', 'VILLAGER_CARD'))
);

CREATE INDEX idx_rag_knowledge_cards_scenario_owner_active
    ON rag_knowledge_cards (scenario_code, owner_type, is_active);

CREATE INDEX idx_rag_knowledge_cards_user_scenario_active
    ON rag_knowledge_cards (user_id, scenario_code, is_active);

CREATE INDEX idx_rag_knowledge_cards_source
    ON rag_knowledge_cards (source_type, source_id);

CREATE TABLE rag_card_embeddings (
    id BIGSERIAL PRIMARY KEY,
    card_id BIGINT NOT NULL,
    embedding_model VARCHAR(100) NOT NULL,
    embedding ${rag_embedding_type} NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rag_card_embeddings_card
        FOREIGN KEY (card_id) REFERENCES rag_knowledge_cards (id) ON DELETE CASCADE,
    CONSTRAINT uk_rag_card_embeddings_card_model
        UNIQUE (card_id, embedding_model)
);
