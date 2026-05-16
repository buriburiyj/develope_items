import os
import sys
from koi import __version__, __app_name__
from koi.ui.output import print_info, print_error, print_success, print_warning
from koi.ui.prompt import get_input
from koi import config, session


def cmd_install():
    import stat
    from pathlib import Path

    bin_dir = Path.home() / ".local" / "bin"
    bin_dir.mkdir(parents=True, exist_ok=True)
    target = bin_dir / "koi"

    script = f"""#!/usr/bin/env bash
if [ -d ".venv" ] && [ -f ".venv/bin/python3" ]; then
    exec .venv/bin/python3 -m koi "$@"
elif [ -n "$VIRTUAL_ENV" ]; then
    exec "$VIRTUAL_ENV/bin/python3" -m koi "$@"
else
    exec python3 -m koi "$@"
fi
"""
    target.write_text(script)
    target.chmod(target.stat().st_mode | stat.S_IEXEC)

    shell_rc = Path.home() / ".zshrc"
    if not shell_rc.exists():
        shell_rc = Path.home() / ".bashrc"

    line = 'export PATH="$HOME/.local/bin:$PATH"'
    rc_content = shell_rc.read_text() if shell_rc.exists() else ""
    if line not in rc_content:
        with open(shell_rc, "a") as f:
            f.write(f"\n{line}\n")

    print_success(f"설치 완료: {target}")
    print_info(f"셸 재로드: source {shell_rc}")


def cmd_uninstall():
    from pathlib import Path

    target = Path.home() / ".local" / "bin" / "koi"
    if target.exists():
        target.unlink()
        print_success("삭제 완료")
    else:
        print_warning("설치된 koi를 찾을 수 없습니다")


def cmd_help():
    print(f"""
  {__app_name__} v{__version__}

  사용법:
    koi                 인터랙티브 모드
    koi "질문"          원샷 모드
    koi install         명령어 등록
    koi uninstall       명령어 제거
    koi --version       버전 확인

  인터랙티브 명령어:
    /help               도움말
    /quit               종료
    /clear              대화 초기화
    /model              현재 모델 확인
    /save <name>        세션 저장
    /resume <name>      세션 복원
    /sessions           저장된 세션 목록
    /cost               토큰 사용량
    /cd <dir>           작업 디렉토리 변경
""")


def handle_slash(cmd: str, agent) -> bool:
    parts = cmd.strip().split(maxsplit=1)
    command = parts[0].lower()
    arg = parts[1] if len(parts) > 1 else ""

    if command in ("/quit", "/exit", "/q"):
        print_info("종료합니다.")
        sys.exit(0)

    elif command == "/help":
        cmd_help()

    elif command == "/clear":
        agent.reset()

    elif command == "/model":
        print_info(f"현재 모델: {agent.model}")

    elif command == "/cost":
        cost = (agent.total_in * 0.00001) + (agent.total_out * 0.00004)
        print_info(f"입력: {agent.total_in:,}  출력: {agent.total_out:,}  비용: ${cost:.4f}")

    elif command == "/save":
        name = arg or "default"
        path = session.save_session(name, agent.messages, agent.model)
        print_success(f"세션 저장: {path}")

    elif command == "/resume":
        name = arg or "default"
        data = session.load_session(name)
        if data:
            agent.messages = data["messages"]
            print_success(f"세션 복원: {name}")
        else:
            print_error(f"세션을 찾을 수 없음: {name}")

    elif command == "/sessions":
        sessions = session.list_sessions()
        if sessions:
            for s in sessions:
                print_info(s)
        else:
            print_warning("저장된 세션이 없습니다")

    elif command == "/cd":
        if arg:
            try:
                os.chdir(arg)
                agent.project_root = os.getcwd()
                print_success(f"이동: {agent.project_root}")
            except Exception as e:
                print_error(str(e))
        else:
            print_info(f"현재: {agent.project_root}")

    else:
        print_warning(f"알 수 없는 명령어: {command}")

    return True


def run_interactive(agent):
    agent.start()

    while True:
        user_input = get_input()

        if user_input is None:
            print_info("\n종료합니다.")
            break

        if not user_input.strip():
            continue

        if user_input.startswith("/"):
            handle_slash(user_input, agent)
            continue

        agent.process(user_input)


def run_oneshot(agent, prompt: str):
    agent.process(prompt)


def main():
    if len(sys.argv) > 1:
        arg = sys.argv[1]

        if arg == "install":
            cmd_install()
            return
        elif arg == "uninstall":
            cmd_uninstall()
            return
        elif arg in ("--version", "-v"):
            print(f"{__app_name__} v{__version__}")
            return
        elif arg in ("--help", "-h"):
            cmd_help()
            return

    api_key = config.get_api_key()
    if not api_key:
        print_error("API 키가 필요합니다")
        print_info("export GEMINI_API_KEY=\"your-key\"")
        print_info("또는: https://aistudio.google.com/apikey")
        sys.exit(1)

    from koi.agent import Agent

    cfg = config.load()
    agent = Agent(api_key, cfg.get("model"))

    if len(sys.argv) > 1 and not sys.argv[1].startswith("-"):
        prompt = " ".join(sys.argv[1:])
        run_oneshot(agent, prompt)
    else:
        run_interactive(agent)
