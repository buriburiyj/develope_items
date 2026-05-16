import re
import os
from koi.safety.levels import Level
from koi.safety import rules


def classify_command(command: str) -> Level:
    cmd = command.strip()

    for prefix in rules.BLOCKED_PREFIXES:
        if cmd.startswith(prefix):
            return Level.BLOCKED

    for pattern in rules.BLOCKED_COMMANDS:
        if re.search(pattern, cmd):
            return Level.BLOCKED

    for pattern in rules.DANGER_COMMANDS:
        if re.search(pattern, cmd, re.IGNORECASE):
            return Level.DANGER

    for pattern in rules.NETWORK_COMMANDS:
        if re.search(pattern, cmd, re.IGNORECASE):
            return Level.CAUTION

    return Level.CAUTION


def classify_read(filepath: str, project_root: str) -> Level:
    abspath = os.path.abspath(filepath)
    proj = os.path.abspath(project_root)

    if rules.is_system_path(abspath):
        return Level.BLOCKED

    if not abspath.startswith(proj):
        return Level.BLOCKED

    if rules.is_sensitive_file(filepath):
        return Level.CAUTION

    return Level.SAFE


def classify_write(filepath: str, project_root: str) -> Level:
    abspath = os.path.abspath(filepath)
    proj = os.path.abspath(project_root)

    if rules.is_system_path(abspath):
        return Level.BLOCKED

    if not abspath.startswith(proj):
        return Level.BLOCKED

    if rules.is_sensitive_file(filepath):
        return Level.DANGER

    if rules.is_protected_write(filepath):
        return Level.DANGER

    return Level.CAUTION
