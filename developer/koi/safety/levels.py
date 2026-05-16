from enum import Enum


class Level(Enum):
    SAFE = "safe"         # 초록 — 자동 실행
    CAUTION = "caution"   # 노랑 — y/n 확인
    DANGER = "danger"     # 빨강 — 단어 입력 재확인
    BLOCKED = "blocked"   # 실행 불가
