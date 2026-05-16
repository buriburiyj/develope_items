import re

# 절대 차단 — 어떤 경우에도 실행 불가
BLOCKED_COMMANDS = [
    r"rm\s+(-[a-zA-Z]*f[a-zA-Z]*\s+)?/\s*$",
    r"rm\s+(-[a-zA-Z]*r[a-zA-Z]*\s+){1,2}/\s*$",
    r"rm\s+-rf\s+[~/]",
    r"mkfs\b",
    r"dd\s+if=",
    r":\(\)\s*\{\s*:\|:\s*&\s*\}\s*;",
    r"chmod\s+(-R\s+)?777\s+/",
    r">\s*/dev/sd",
    r"curl\b.*\|\s*(sudo\s+)?bash",
    r"wget\b.*\|\s*(sudo\s+)?bash",
    r"shutdown",
    r"reboot",
    r"init\s+[06]",
]

BLOCKED_PREFIXES = [
    "sudo ",
    "su ",
    "doas ",
]

# 프로젝트 밖 접근 차단
SYSTEM_PATHS = [
    "/etc", "/usr", "/bin", "/sbin", "/var",
    "/System", "/Library", "/boot", "/dev",
    "/proc", "/sys", "/root",
]

# 민감 파일 — 읽기도 확인 필요
SENSITIVE_FILES = [
    ".env", ".env.local", ".env.production", ".env.development",
    "id_rsa", "id_ed25519", "id_ecdsa",
    "credentials.json", "service-account.json",
    "*.pem", "*.key", "*.p12", "*.pfx",
    ".npmrc", ".pypirc",
    ".netrc", ".pgpass",
]

# 쓰기 보호 — 이중 확인
PROTECTED_WRITE = [
    ".git/*",
    "*.lock",
    "package-lock.json", "yarn.lock", "pnpm-lock.yaml",
    "Gemfile.lock", "poetry.lock", "gradle.lockfile",
    "build.gradle", "pom.xml", "Makefile", "CMakeLists.txt",
    ".github/workflows/*",
    ".gitlab-ci.yml",
    "Dockerfile", "docker-compose.yml",
]

# 위험 명령어 패턴 — 이중 확인
DANGER_COMMANDS = [
    r"rm\s+",
    r"mv\s+",
    r"git\s+push\s+.*--force",
    r"git\s+reset\s+--hard",
    r"git\s+clean\s+-[a-zA-Z]*f",
    r"drop\s+database",
    r"drop\s+table",
    r"truncate\s+",
    r"npx?\s+.*--yes",
    r"pip\s+install\s+(?!-e\s+\.)",
]

# 네트워크 전송 — 확인 필요
NETWORK_COMMANDS = [
    r"curl\s+.*(-X\s+(POST|PUT|DELETE|PATCH)|-d\s+)",
    r"wget\s+",
    r"scp\s+",
    r"rsync\s+",
    r"ssh\s+",
    r"nc\s+",
    r"ncat\s+",
]


def is_sensitive_file(filename: str) -> bool:
    import fnmatch
    name = filename.split("/")[-1]
    return any(fnmatch.fnmatch(name, pat) for pat in SENSITIVE_FILES)


def is_protected_write(filepath: str) -> bool:
    import fnmatch
    for pat in PROTECTED_WRITE:
        if fnmatch.fnmatch(filepath, pat):
            return True
        if "/" in pat and fnmatch.fnmatch(filepath, f"*/{pat}"):
            return True
    return False


def is_system_path(filepath: str) -> bool:
    import os
    abspath = os.path.abspath(filepath)
    return any(abspath.startswith(p) for p in SYSTEM_PATHS)
