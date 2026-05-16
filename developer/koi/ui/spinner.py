import sys
import time
import threading
import random
import shutil
from koi.ui.colors import *

FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]

PHRASES = [
    "생각 중",
    "분석 중",
    "코드 읽는 중",
    "구조 파악 중",
    "해결책 탐색 중",
    "패턴 분석 중",
    "최적화 검토 중",
    "코드 작성 중",
]


class Spinner:
    def __init__(self):
        self._running = False
        self._thread = None
        self._start_time = 0

    def start(self, message=None):
        self._message = message or random.choice(PHRASES)
        self._running = True
        self._start_time = time.time()
        self._thread = threading.Thread(target=self._spin, daemon=True)
        self._thread.start()

    def _spin(self):
        i = 0
        while self._running:
            elapsed = time.time() - self._start_time
            frame = FRAMES[i % len(FRAMES)]
            text = f"\r  {CYAN}{frame}{RESET} {GRAY}{self._message} {DIM}({elapsed:.0f}s){RESET}"
            cols = shutil.get_terminal_size().columns
            sys.stdout.write(text.ljust(cols))
            sys.stdout.flush()
            i += 1
            time.sleep(0.08)

    def stop(self):
        self._running = False
        if self._thread:
            self._thread.join()
        sys.stdout.write("\r" + " " * shutil.get_terminal_size().columns + "\r")
        sys.stdout.flush()

    def update(self, message):
        self._message = message
