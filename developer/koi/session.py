import json
import time
from pathlib import Path
from typing import Optional

SESSION_DIR = Path.home() / ".koi" / "sessions"


def save_session(name: str, messages: list, model: str):
    SESSION_DIR.mkdir(parents=True, exist_ok=True)
    data = {
        "name": name,
        "model": model,
        "timestamp": time.time(),
        "messages": messages,
    }
    path = SESSION_DIR / f"{name}.json"
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    return str(path)


def load_session(name: str) -> Optional[dict]:
    path = SESSION_DIR / f"{name}.json"
    if not path.exists():
        return None
    try:
        with open(path) as f:
            return json.load(f)
    except Exception:
        return None


def list_sessions() -> list:
    if not SESSION_DIR.exists():
        return []
    return [p.stem for p in SESSION_DIR.glob("*.json")]


def delete_session(name: str) -> bool:
    path = SESSION_DIR / f"{name}.json"
    if path.exists():
        path.unlink()
        return True
    return False
