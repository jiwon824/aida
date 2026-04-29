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
