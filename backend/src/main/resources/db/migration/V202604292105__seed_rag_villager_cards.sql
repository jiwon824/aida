INSERT INTO rag_villager_cards (
    code,
    owner_name,
    title,
    content,
    favorite_color,
    favorite_food,
    yesterday_food,
    sort_order,
    created_at,
    updated_at
) VALUES
(
    'villager-nami',
    '나미',
    '나미의 취향 카드',
    '내 최애 음식은 떡볶이야. 나는 분홍색을 좋아하고, 어제는 라면을 먹었어.',
    '분홍색',
    '떡볶이',
    '라면',
    10,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'villager-hoho',
    '호호',
    '호호의 취향 카드',
    '내가 제일 좋아하는 음식은 김밥이야. 좋아하는 색은 초록색이고, 어제 먹은 건 우동이야.',
    '초록색',
    '김밥',
    '우동',
    20,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'villager-woni',
    '원이',
    '원이의 취향 카드',
    '나는 돈가스를 가장 좋아해. 파란색을 좋아하고, 어제는 카레를 먹었어.',
    '파란색',
    '돈가스',
    '카레',
    30,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

INSERT INTO rag_knowledge_cards (
    code,
    owner_type,
    owner_name,
    scenario_code,
    source_type,
    source_id,
    title,
    content,
    created_at,
    updated_at
)
SELECT
    code,
    'VILLAGER',
    owner_name,
    'RAG_FAVORITE_FOOD',
    'VILLAGER_CARD',
    id,
    title,
    content,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM rag_villager_cards
WHERE code IN ('villager-nami', 'villager-hoho', 'villager-woni');
