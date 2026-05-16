from koi.ui.colors import *
from koi.safety.levels import Level


def ask_permission(level: Level, action: str, detail: str = "") -> bool:
    if level == Level.SAFE:
        return True

    if level == Level.BLOCKED:
        print(f"\n  {BG_RED}{WHITE}{BOLD} 🚫 차단 {RESET} {RED}{action}{RESET}")
        if detail:
            print(f"  {DIM}{detail}{RESET}")
        return False

    if level == Level.CAUTION:
        print(f"\n  {BG_YELLOW}{BLACK}{BOLD} ⚠ 확인 {RESET} {YELLOW}{action}{RESET}")
        if detail:
            print(f"  {DIM}{detail}{RESET}")
        try:
            ans = input(f"  {YELLOW}진행할까요? [Y/n]{RESET} ").strip().lower()
            return ans in ("", "y", "yes", "ㅇ")
        except (EOFError, KeyboardInterrupt):
            return False

    if level == Level.DANGER:
        print(f"\n  {BG_RED}{WHITE}{BOLD} ⛔ 위험 {RESET} {RED}{BOLD}{action}{RESET}")
        if detail:
            print(f"  {RED}{detail}{RESET}")
        print(f"  {RED}이 작업은 되돌릴 수 없습니다.{RESET}")
        try:
            ans = input(f"  {RED}계속하려면 \"{BOLD}CONFIRM{RESET}{RED}\"을 입력하세요:{RESET} ")
            return ans.strip() == "CONFIRM"
        except (EOFError, KeyboardInterrupt):
            return False

    return False
