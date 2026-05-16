import os
import json
from koi import __version__, __app_name__
from koi.providers.gemini import GeminiProvider
from koi.tools.registry import get_func, get_declarations
from koi.ui import (
    Spinner,
    print_welcome,
    print_response,
    print_info,
    print_success,
    print_warning,
    print_error,
    print_status_bar,
)
from koi import config

SYSTEM_PROMPT = """You are KOI, an AI coding assistant running in the user's terminal.
Working directory: {cwd}

Available tools: read_file, write_file, edit_file, run_command, search_files, list_directory

Guidelines:
- Always read_file before editing
- Use edit_file for modifications, write_file for new files
- Explain what you're doing before and after tool calls
- Answer in the same language as the user
- Be concise and direct
"""


class Agent:
    def __init__(self, api_key: str, model: str = None):
        self.provider = GeminiProvider()
        self.provider.init(api_key, model)
        self.spinner = Spinner()
        self.project_root = os.getcwd()
        self.messages = []
        self.total_in = 0
        self.total_out = 0
        self.cfg = config.load()
        self.max_loops = self.cfg.get("max_tool_loops", 10)

    def start(self):
        print_welcome(self.provider.current_model, self.project_root)

    def process(self, user_input: str):
        self.messages.append(user_input)

        system = SYSTEM_PROMPT.format(cwd=self.project_root)
        tools = get_declarations()

        self.spinner.start()
        try:
            result = self.provider.chat(self.messages, tools, system)
        except Exception as e:
            self.spinner.stop()
            print_error(f"API 오류: {e}")
            return
        self.spinner.stop()

        self.total_in += result["tokens_in"]
        self.total_out += result["tokens_out"]

        loop = 0
        while result["tool_calls"] and loop < self.max_loops:
            loop += 1
            tool_results = []

            for tc in result["tool_calls"]:
                name = tc["name"]
                args = tc["args"]
                func = get_func(name)

                if not func:
                    print_error(f"알 수 없는 도구: {name}")
                    tool_results.append({"name": name, "result": {"error": "unknown tool"}})
                    continue

                print_info(f"도구 호출: {name}")

                if name in ("read_file", "write_file", "edit_file"):
                    args["project_root"] = self.project_root

                try:
                    output = func(**args)
                except Exception as e:
                    output = {"error": str(e)}

                if "error" in output:
                    print_error(f"{name}: {output['error']}")
                else:
                    print_success(f"{name} 완료")

                tool_results.append({"name": name, "result": output})

            self.spinner.start()
            try:
                result = self.provider.send_tool_result(tool_results)
            except Exception as e:
                self.spinner.stop()
                print_error(f"API 오류: {e}")
                return
            self.spinner.stop()

            self.total_in += result["tokens_in"]
            self.total_out += result["tokens_out"]

        if result["text"]:
            print_response(result["text"])

        cost = (self.total_in * 0.00001) + (self.total_out * 0.00004)
        print_status_bar(self.provider.current_model, self.total_in, self.total_out, cost)

    def reset(self):
        self.provider.reset()
        self.messages = []
        print_info("대화가 초기화되었습니다.")

    @property
    def model(self) -> str:
        return self.provider.current_model
