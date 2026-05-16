import os
import json
from pathlib import Path

CONFIG_DIR = Path.home() / ".koi"
CONFIG_FILE = CONFIG_DIR / "config.json"

DEFAULTS = {
    "api_key": "",
    "model": "gemini-2.5-flash",
    "auto_approve": False,
    "theme": "default",
    "timeout": 30,
    "max_tool_loops": 10,
}


def load() -> dict:
    if CONFIG_FILE.exists():
        try:
            with open(CONFIG_FILE) as f:
                saved = json.load(f)
            return {**DEFAULTS, **saved}
        except Exception:
            return DEFAULTS.copy()
    return DEFAULTS.copy()


def save(cfg: dict):
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    with open(CONFIG_FILE, "w") as f:
        json.dump(cfg, f, indent=2, ensure_ascii=False)


def get_api_key() -> str:
    key = os.environ.get("GEMINI_API_KEY", "")
    if not key:
        key = load().get("api_key", "")
    return key
