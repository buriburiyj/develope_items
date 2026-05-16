MODELS = {
    "gemini-2.5-flash": {
        "name": "Gemini 2.5 Flash",
        "context": 1048576,
        "free_tier": True,
    },
    "gemini-2.5-flash-lite": {
        "name": "Gemini 2.5 Flash Lite",
        "context": 1048576,
        "free_tier": True,
    },
    "gemini-2.0-flash": {
        "name": "Gemini 2.0 Flash",
        "context": 1048576,
        "free_tier": True,
    },
    "gemini-2.5-pro": {
        "name": "Gemini 2.5 Pro",
        "context": 1048576,
        "free_tier": False,
    },
}


def list_models() -> list:
    return list(MODELS.keys())


def get_info(model: str) -> dict | None:
    return MODELS.get(model)


def is_valid(model: str) -> bool:
    return model in MODELS
