WITH villager_cards (
    code,
    owner_name,
    title,
    content,
    favorite_color,
    favorite_food,
    yesterday_food,
    sort_order
) AS (
    VALUES
        ('villager-ai', '아이', '아이의 취향 카드', '나는 짙은 초록색을 보면 숲속에 있는 기분이 들어서 좋아해. 도토리묵 무침도 자주 먹는 편이야.', '짙은 초록색', '도토리묵 무침', '버섯전골', 10),
        ('villager-copy', '카피', '카피의 취향 카드', '귤은 새콤달콤해서 간식으로 최고라고 생각해! 그리고 나는 밝은 주황색을 제일 좋아해.', '주황색', '귤', '당근주스', 20),
        ('villager-nami', '나미', '나미의 취향 카드', '탕수육은 소스에 푹 찍어 먹어야 맛있더라구! 내가 가장 좋아하는 색은 차분한 남색이야.', '남색', '탕수육', '유부초밥', 30),
        ('villager-woni', '워니', '워니의 취향 카드', '음~ 나는 따뜻한 카레라이스를 정말 좋아해. 그리고 파란 하늘 같은 하늘색을 보면 기분이 좋아져!', '하늘색', '카레라이스', '감자수프', 40),
        ('villager-hoho', '호호', '호호의 취향 카드', '하루를 시작할 때 마시는 커피 한 잔이 정말 중요해요. 제가 가장 좋아하는 색은 시원한 파란색이에요.', '파란색', '커피', '샐러드', 50),
        ('villager-oye', '오예', '오예의 취향 카드', '샌드위치는 안에 뭘 넣어도 맛있어서 좋아! 특히 초록색을 보면 괜히 신나는 기분이 들어.', '초록색', '샌드위치', '토마토파스타', 60),
        ('villager-eunbi', '은비', '은비의 취향 카드', '맑은 하늘색은 보고 있으면 마음이 편안해져. 그리고 새우 요리는 어떤 메뉴든 다 좋아하는 편이야!', '맑은 하늘색', '새우', '크림리조또', 70),
        ('villager-mrchoi', '미스터 초이', '미스터 초이의 취향 카드', '초콜릿은 집중이 안 될 때 먹으면 힘이 나는 느낌이지. 의외라고들 하지만 분홍색도 꽤 좋아한단다.', '분홍색', '초콜릿', '치즈오믈렛', 80),
        ('villager-jimi', '지미', '지미의 취향 카드', '브리또는 한 손으로 먹기 편해서 자주 먹어. 노란색처럼 밝은 분위기도 좋아하는 편이고!', '노란색', '브리또', '핫도그', 90),
        ('villager-yeoni', '연이', '연이의 취향 카드', '따뜻한 갈비탕 한 그릇 먹으면 기운이 나는 것 같아. 내가 좋아하는 색은 잔잔한 녹색이야.', '녹색', '갈비탕', '두부김치', 100),
        ('villager-songi', '송이', '송이의 취향 카드', '떡볶이는 매워도 계속 먹게 되는 묘한 매력이 있어. 반짝이는 메탈릭 실버 색도 괜히 멋져 보여서 좋아해.', '메탈릭 실버', '떡볶이', '김치볶음밥', 110)
)
INSERT INTO rag_villager_cards (
    code,
    owner_name,
    title,
    content,
    favorite_color,
    favorite_food,
    yesterday_food,
    sort_order,
    updated_at
)
SELECT
    code,
    owner_name,
    title,
    content,
    favorite_color,
    favorite_food,
    yesterday_food,
    sort_order,
    CURRENT_TIMESTAMP
FROM villager_cards
ON CONFLICT (code) DO UPDATE SET
    owner_name = EXCLUDED.owner_name,
    title = EXCLUDED.title,
    content = EXCLUDED.content,
    favorite_color = EXCLUDED.favorite_color,
    favorite_food = EXCLUDED.favorite_food,
    yesterday_food = EXCLUDED.yesterday_food,
    sort_order = EXCLUDED.sort_order,
    is_active = TRUE,
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO rag_knowledge_cards (
    code,
    owner_type,
    owner_name,
    scenario_code,
    source_type,
    source_id,
    title,
    content,
    is_active,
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
    TRUE,
    CURRENT_TIMESTAMP
FROM rag_villager_cards
WHERE code IN (
    'villager-ai',
    'villager-copy',
    'villager-nami',
    'villager-woni',
    'villager-hoho',
    'villager-oye',
    'villager-eunbi',
    'villager-mrchoi',
    'villager-jimi',
    'villager-yeoni',
    'villager-songi'
)
ON CONFLICT (code) DO UPDATE SET
    owner_type = EXCLUDED.owner_type,
    owner_name = EXCLUDED.owner_name,
    scenario_code = EXCLUDED.scenario_code,
    source_type = EXCLUDED.source_type,
    source_id = EXCLUDED.source_id,
    title = EXCLUDED.title,
    content = EXCLUDED.content,
    is_active = TRUE,
    updated_at = CURRENT_TIMESTAMP;
