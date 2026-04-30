from typing import Protocol


SYSTEM_MESSAGE = "너는 초등학생에게 설명하는 친절한 도우미야. 항상 한국어로 짧게 답해."
MAX_LLM_ANSWER_LENGTH = 200


class AnswerProvider(Protocol):
    model: str

    def generate_answer(
        self,
        *,
        question: str,
        target_field_label: str,
        selected_card_content: str,
    ) -> str:
        ...


def supports_custom_temperature(model: str) -> bool:
    return not model.startswith("gpt-5")


def build_answer_prompt(
    *,
    question: str,
    target_field_label: str,
    content: str,
) -> str:
    return f"""
너는 초등학생에게 설명하는 도우미야.

규칙:
- 반드시 아래 카드 내용만 근거로 답해.
- 카드 밖 정보는 절대 사용하지 마.
- 답변은 최대 2문장, 100자 이내로 작성해.
- 너 자신을 학생이라고 말하지 마.
- 학생의 말처럼 답하지 마.
- "이 카드에 따르면 ..."처럼 가이드 관점으로 말해.
- "~라고 생각해", "~인 것 같아"처럼 부드럽게 말해.

질문:
{question}

찾고 싶은 항목:
{target_field_label}

카드 내용:
{content}

답변:
"""


class LangChainAnswerProvider:
    def __init__(
        self,
        *,
        api_key: str,
        base_url: str,
        model: str,
        temperature: float,
        timeout: float,
        chat_model=None,
    ) -> None:
        if not api_key:
            raise ValueError("GMS_API_KEY is required")

        self.model = model
        if chat_model is not None:
            self._llm = chat_model
            return

        from langchain_openai import ChatOpenAI

        llm_kwargs = {
            "api_key": api_key,
            "base_url": base_url,
            "model": model,
            "timeout": timeout,
        }
        if supports_custom_temperature(model):
            llm_kwargs["temperature"] = temperature

        self._llm = ChatOpenAI(**llm_kwargs)

    def generate_answer(
        self,
        *,
        question: str,
        target_field_label: str,
        selected_card_content: str,
    ) -> str:
        prompt = build_answer_prompt(
            question=question,
            target_field_label=target_field_label,
            content=selected_card_content,
        )
        response = self._llm.invoke(
            [
                ("system", SYSTEM_MESSAGE),
                ("user", prompt),
            ]
        )
        answer = response.content.strip()
        if not answer:
            raise RuntimeError("Empty LLM response")
        if len(answer) > MAX_LLM_ANSWER_LENGTH:
            answer = answer[:MAX_LLM_ANSWER_LENGTH]
        return answer
