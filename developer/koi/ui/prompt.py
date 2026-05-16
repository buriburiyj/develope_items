from typing import Optional
from koi.ui.colors import *


def get_input():
    # type: () -> Optional[str]
    try:
        return input(f"\n  {ORANGE}{BOLD}>{RESET} ")
    except (EOFError, KeyboardInterrupt):
        return None
