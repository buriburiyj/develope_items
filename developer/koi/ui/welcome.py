import shutil
from koi import __version__, __app_name__
from koi.ui.colors import *

LOGO = r"""
    ╭─────────────────────╮
    │   ██╗  ██╗ ██████╗  │
    │   ██║ ██╔╝██╔═══██╗ │
    │   █████╔╝ ██║   ██║ │
    │   ██╔═██╗ ██║   ██║ │
    │   ██║  ██╗╚██████╔╝ │
    │   ╚═╝  ╚═╝ ╚═════╝  │
    ╰─────────────────────╯
"""


def print_welcome(model: str, cwd: str):
    cols = shutil.get_terminal_size().columns

    for line in LOGO.strip().splitlines():
        padding = (cols - len(line)) // 2
        print(f"{' ' * max(padding, 0)}{ORANGE}{BOLD}{line}{RESET}")

    print()
    info = f"  {__app_name__} v{__version__}"
    print(f"{WHITE}{BOLD}{info}{RESET}")
    print(f"  {GRAY}model  {RESET}{model}")
    print(f"  {GRAY}cwd    {RESET}{cwd}")
    print()
    print(f"  {DIM}도움말: /help  나가기: /quit{RESET}")
    print(f"  {CYAN}{'─' * min(cols - 4, 60)}{RESET}")
    print()
