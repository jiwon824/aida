import pytest

from app.llm import (
    LangChainAnswerProvider,
    build_answer_prompt,
    supports_custom_temperature,
)


def test_prompt_uses_only_selected_card_content():
    prompt = build_answer_prompt(
        question="좋아하는 음식이 뭐야?",
        target_field_label="좋아하는 음식",
        content="내 최애 음식은 떡볶이야.",
    )

    assert "내 최애 음식은 떡볶이야." in prompt
    assert "좋아하는 음식이 뭐야?" in prompt
    assert "좋아하는 음식" in prompt
    assert "selectedCardId" not in prompt
    assert "후보 카드" not in prompt


def test_prompt_requires_guide_perspective():
    prompt = build_answer_prompt(
        question="좋아하는 음식이 뭐야?",
        target_field_label="좋아하는 음식",
        content="내 최애 음식은 떡볶이야.",
    )

    assert "너 자신을 학생이라고 말하지 마" in prompt
    assert "이 카드에 따르면" in prompt
    assert "학생의 말처럼 답하지 마" in prompt


class FakeMessage:
    def __init__(self, content: str) -> None:
        self.content = content


class FakeChatModel:
    def __init__(self, content: str) -> None:
        self.content = content
        self.last_messages = None

    def invoke(self, messages):
        self.last_messages = messages
        return FakeMessage(self.content)


def test_langchain_answer_provider_uses_system_and_user_messages():
    chat_model = FakeChatModel("떡볶이를 좋아하는 것 같아.")
    provider = LangChainAnswerProvider(
        api_key="test-key",
        base_url="https://example.com/v1",
        model="gpt-5-mini",
        temperature=0.0,
        timeout=30,
        chat_model=chat_model,
    )

    answer = provider.generate_answer(
        question="좋아하는 음식이 뭐야?",
        target_field_label="좋아하는 음식",
        selected_card_content="내 최애 음식은 떡볶이야.",
    )

    assert answer == "떡볶이를 좋아하는 것 같아."
    assert chat_model.last_messages[0][0] == "system"
    assert "항상 한국어로 짧게 답해" in chat_model.last_messages[0][1]
    assert chat_model.last_messages[1][0] == "user"
    assert "내 최애 음식은 떡볶이야." in chat_model.last_messages[1][1]


def test_langchain_answer_provider_rejects_empty_response():
    provider = LangChainAnswerProvider(
        api_key="test-key",
        base_url="https://example.com/v1",
        model="gpt-5-mini",
        temperature=0.0,
        timeout=30,
        chat_model=FakeChatModel("   "),
    )

    with pytest.raises(RuntimeError, match="Empty LLM response"):
        provider.generate_answer(
            question="좋아하는 음식이 뭐야?",
            target_field_label="좋아하는 음식",
            selected_card_content="내 최애 음식은 떡볶이야.",
        )


def test_langchain_answer_provider_truncates_long_response():
    provider = LangChainAnswerProvider(
        api_key="test-key",
        base_url="https://example.com/v1",
        model="gpt-5-mini",
        temperature=0.0,
        timeout=30,
        chat_model=FakeChatModel("가" * 250),
    )

    answer = provider.generate_answer(
        question="좋아하는 음식이 뭐야?",
        target_field_label="좋아하는 음식",
        selected_card_content="내 최애 음식은 떡볶이야.",
    )

    assert len(answer) == 200


def test_gpt5_models_use_provider_default_temperature():
    assert supports_custom_temperature("gpt-5-mini") is False
    assert supports_custom_temperature("gpt-4o-mini") is True
