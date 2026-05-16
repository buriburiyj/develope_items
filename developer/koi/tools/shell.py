import subprocess
from koi.tools.registry import register
from koi.safety import classify_command, ask_permission


def run_command(command: str, timeout: int = 30) -> dict:
    level = classify_command(command)
    if not ask_permission(level, f"명령어 실행: {command}", f"타임아웃: {timeout}초"):
        return {"error": "차단됨"}

    try:
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            timeout=timeout,
            cwd=None,
        )
        return {
            "stdout": result.stdout[:5000],
            "stderr": result.stderr[:2000],
            "code": result.returncode,
        }
    except subprocess.TimeoutExpired:
        return {"error": f"타임아웃 ({timeout}초)"}
    except Exception as e:
        return {"error": str(e)}


DECL_RUN = {
    "name": "run_command",
    "description": "Execute a shell command",
    "parameters": {
        "type": "object",
        "properties": {
            "command": {"type": "string", "description": "Shell command to run"},
            "timeout": {"type": "integer", "description": "Timeout in seconds"},
        },
        "required": ["command"],
    },
}

register("run_command", run_command, DECL_RUN)
