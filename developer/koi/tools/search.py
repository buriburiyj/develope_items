import os
from pathlib import Path
from koi.tools.registry import register

SKIP_DIRS = {".git", "node_modules", "__pycache__", ".venv", "venv", "build", "dist", ".idea", ".gradle"}


def search_files(pattern: str, directory: str = ".") -> dict:
    matches = []
    for path in Path(directory).rglob(pattern):
        if any(skip in path.parts for skip in SKIP_DIRS):
            continue
        matches.append(str(path))
        if len(matches) >= 50:
            break
    return {"matches": matches, "count": len(matches)}


def list_directory(directory: str = ".") -> dict:
    try:
        entries = []
        for entry in sorted(os.scandir(directory), key=lambda e: e.name):
            if entry.name.startswith("."):
                continue
            info = {
                "name": entry.name,
                "type": "dir" if entry.is_dir() else "file",
            }
            if entry.is_file():
                info["size"] = entry.stat().st_size
            entries.append(info)
        return {"entries": entries, "count": len(entries)}
    except Exception as e:
        return {"error": str(e)}


DECL_SEARCH = {
    "name": "search_files",
    "description": "Search for files matching a glob pattern",
    "parameters": {
        "type": "object",
        "properties": {
            "pattern": {"type": "string", "description": "Glob pattern"},
            "directory": {"type": "string", "description": "Search root directory"},
        },
        "required": ["pattern"],
    },
}

DECL_LIST = {
    "name": "list_directory",
    "description": "List files and directories",
    "parameters": {
        "type": "object",
        "properties": {
            "directory": {"type": "string", "description": "Directory path"},
        },
        "required": [],
    },
}

register("search_files", search_files, DECL_SEARCH)
register("list_directory", list_directory, DECL_LIST)
