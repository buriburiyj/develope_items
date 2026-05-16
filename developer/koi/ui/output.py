import sys
import time
from koi.ui.colors import *


def print_response(text: str, typing: bool = True):
    print()
    for line in text.splitlines():
        if typing and len(line) > 0:
            for ch in line:
                sys.stdout.write(ch)
                sys.stdout.flush()
                time.sleep(0.008)
            print()
        else:
            print(f"  {line}")
    print()


def print_info(msg: str):
    print(f"  {CYAN}ℹ{RESET} {msg}")


def print_success(msg: str):
    print(f"  {GREEN}✓{RESET} {msg}")


def print_warning(msg: str):
    print(f"  {YELLOW}⚠{RESET} {msg}")


def print_error(msg: str):
    print(f"  {RED}✗{RESET} {msg}")


def print_blocked(msg: str):
    print(f"  {RED}{BOLD}🚫 차단됨:{RESET} {msg}")


def print_diff(old: str, new: str):
    old_lines = old.splitlines()
    new_lines = new.splitlines()

    for line in old_lines:
        if line not in new_lines:
            print(f"  {RED}- {line}{RESET}")
    for line in new_lines:
        if line not in old_lines:
            print(f"  {GREEN}+ {line}{RESET}")
