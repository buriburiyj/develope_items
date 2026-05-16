TOOLS = {}


def register(name: str, func, declaration: dict):
    TOOLS[name] = {"func": func, "declaration": declaration}


def get_func(name: str):
    return TOOLS[name]["func"] if name in TOOLS else None


def get_declarations() -> list:
    return [t["declaration"] for t in TOOLS.values()]
