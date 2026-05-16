import shutil
from koi.ui.colors import *


def print_status_bar(model: str, tokens_in: int, tokens_out: int, cost: float):
    cols = shutil.get_terminal_size().columns

    left = f" {model}"
    right = f"↑{tokens_in:,} ↓{tokens_out:,}  ${cost:.4f} "
    padding = cols - len(left) - len(right)

    bar = f"{BG_GRAY}{WHITE}{left}{' ' * max(padding, 1)}{right}{RESET}"
    print(bar)
