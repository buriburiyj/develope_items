import os
from pathlib import Path
from koi.tools.registry import register
from koi.safety import classify_read, classify_write, ask_permission


def read_file(file_path: str, project_root: str) -> dict:
    level = classify_read(file_path, project_root)
    if not ask_permission(level, f"파일 읽기: {file_path}"):
        return {"error": "차단됨"}

    try:
        path = Path(file_path)
        content = path.read_text(encoding="utf-8")
        return {
            "content": content,
            "lines": len(content.splitlines()),
            "path": str(path.resolve()),
        }
    except Exception as e:
        return {"error": str(e)}


def write_file(file_path: str, content: str, project_root: str) -> dict:
    level = classify_write(file_path, project_root)
    detail = f"{len(content.splitlines())}줄 작성"
    if not ask_permission(level, f"파일 생성: {file_path}", detail):
        return {"error": "차단됨"}

    try:
        path = Path(file_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")
        return {
            "path": str(path.resolve()),
            "lines": len(content.splitlines()),
        }
    except Exception as e:
        return {"error": str(e)}


def edit_file(file_path: str, old_text: str, new_text: str, project_root: str) -> dict:
    level = classify_write(file_path, project_root)
    detail = f"'{old_text[:40]}...' → '{new_text[:40]}...'"
    if not ask_permission(level, f"파일 수정: {file_path}", detail):
        return {"error": "차단됨"}

    try:
        path = Path(file_path)
        content = path.read_text(encoding="utf-8")
        if old_text not in content:
            return {"error": "old_text를 찾을 수 없음"}
        updated = content.replace(old_text, new_text, 1)
        path.write_text(updated, encoding="utf-8")
        return {
            "path": str(path.resolve()),
            "replaced": True,
        }
    except Exception as e:
        return {"error": str(e)}


# Gemini function declarations
DECL_READ = {
    "name": "read_file",
    "description": "Read a file and return its content",
    "parameters": {
        "type": "object",
        "properties": {
            "file_path": {"type": "string", "description": "Path to the file"}
        },
        "required": ["file_path"],
    },
}

DECL_WRITE = {
    "name": "write_file",
    "description": "Create or overwrite a file with content",
    "parameters": {
        "type": "object",
        "properties": {
            "file_path": {"type": "string", "description": "Path to the file"},
            "content": {"type": "string", "description": "File content to write"},
        },
        "required": ["file_path", "content"],
    },
}

DECL_EDIT = {
    "name": "edit_file",
    "description": "Replace old_text with new_text in a file",
    "parameters": {
        "type": "object",
        "properties": {
            "file_path": {"type": "string", "description": "Path to the file"},
            "old_text": {"type": "string", "description": "Text to find"},
            "new_text": {"type": "string", "description": "Replacement text"},
        },
        "required": ["file_path", "old_text", "new_text"],
    },
}

register("read_file", read_file, DECL_READ)
register("write_file", write_file, DECL_WRITE)
register("edit_file", edit_file, DECL_EDIT)
