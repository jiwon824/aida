from pathlib import Path

from app import config


def test_repo_root_falls_back_for_shallow_container_path(monkeypatch):
    class FakePath:
        def __init__(self, _: str) -> None:
            pass

        def resolve(self) -> "FakePath":
            return self

        @property
        def parents(self):
            return (Path("/app/app"), Path("/app"), Path("/"))

    monkeypatch.setattr(config, "Path", FakePath)

    assert config._repo_root() == Path("/app")


def test_get_settings_reads_llm_defaults(monkeypatch):
    monkeypatch.setattr(config, "load_environment", lambda: None)
    monkeypatch.delenv("RAG_LLM_MODEL", raising=False)
    monkeypatch.delenv("RAG_LLM_TEMPERATURE", raising=False)
    monkeypatch.delenv("RAG_LLM_TIMEOUT_SECONDS", raising=False)

    settings = config.get_settings()

    assert settings.llm_model == "gpt-5-mini"
    assert settings.llm_temperature == 0.0
    assert settings.llm_timeout_seconds == 30.0


def test_get_settings_reads_llm_environment(monkeypatch):
    monkeypatch.setattr(config, "load_environment", lambda: None)
    monkeypatch.setenv("RAG_LLM_MODEL", "custom-chat-model")
    monkeypatch.setenv("RAG_LLM_TEMPERATURE", "0.3")
    monkeypatch.setenv("RAG_LLM_TIMEOUT_SECONDS", "12.5")

    settings = config.get_settings()

    assert settings.llm_model == "custom-chat-model"
    assert settings.llm_temperature == 0.3
    assert settings.llm_timeout_seconds == 12.5
