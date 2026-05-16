import os
import re
import time
from typing import Optional
from koi.providers.base import Provider
from koi.ui.output import print_warning, print_error

MODEL_CHAIN = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
]

MAX_RETRIES = 5
RETRY_BASE_WAIT = 5


class GeminiProvider(Provider):
    def __init__(self):
        self.client = None
        self.chat_session = None
        self.model = None
        self.model_index = 0

    def init(self, api_key, model=None):
        from google import genai
        self.api_key = api_key
        self.client = genai.Client(api_key=api_key)
        if model:
            self.model = model
            if model in MODEL_CHAIN:
                self.model_index = MODEL_CHAIN.index(model)
        else:
            self.model = MODEL_CHAIN[0]
            self.model_index = 0

    def _start_chat(self, tools, system=None):
        from google.genai import types

        func_decls = []
        for t in tools:
            func_decls.append(types.FunctionDeclaration(
                name=t["name"],
                description=t["description"],
                parameters=t["parameters"],
            ))

        config = types.GenerateContentConfig(
            tools=[types.Tool(function_declarations=func_decls)] if func_decls else None,
            system_instruction=system,
        )
        self.chat_session = self.client.chats.create(
            model=self.model,
            config=config,
        )

    def _parse_response(self, response):
        result = {
            "text": None,
            "tool_calls": [],
            "tokens_in": 0,
            "tokens_out": 0,
        }
        if hasattr(response, "usage_metadata") and response.usage_metadata:
            meta = response.usage_metadata
            result["tokens_in"] = getattr(meta, "prompt_token_count", 0) or 0
            result["tokens_out"] = getattr(meta, "candidates_token_count", 0) or 0
        if not response.candidates:
            return result
        for part in response.candidates[0].content.parts:
            if hasattr(part, "function_call") and part.function_call:
                fc = part.function_call
                result["tool_calls"].append({
                    "name": fc.name,
                    "args": dict(fc.args) if fc.args else {},
                    "id": fc.name,
                })
            elif hasattr(part, "text") and part.text:
                if result["text"] is None:
                    result["text"] = part.text
                else:
                    result["text"] += part.text
        return result

    def _retry_with_fallback(self, call_fn):
        for attempt in range(MAX_RETRIES):
            try:
                response = call_fn()
                return self._parse_response(response)
            except Exception as e:
                err = str(e)
                if "404" in err or "NOT_FOUND" in err:
                    if self._next_model():
                        continue
                    raise
                if "429" in err or "RESOURCE_EXHAUSTED" in err:
                    wait = self._parse_retry_delay(err)
                    if wait is None:
                        wait = RETRY_BASE_WAIT * (attempt + 1)
                    print_warning("레이트 리밋. %.0f초 대기 중..." % wait)
                    time.sleep(wait)
                    continue
                if "503" in err or "UNAVAILABLE" in err:
                    wait = RETRY_BASE_WAIT * (attempt + 1)
                    print_warning("서버 과부하. %d초 대기 중..." % wait)
                    time.sleep(wait)
                    continue
                raise
        print_error("최대 재시도 초과")
        return {"text": "API 오류가 지속됩니다.", "tool_calls": [], "tokens_in": 0, "tokens_out": 0}

    def _next_model(self):
        self.model_index += 1
        if self.model_index < len(MODEL_CHAIN):
            old = self.model
            self.model = MODEL_CHAIN[self.model_index]
            print_warning("모델 전환: %s -> %s" % (old, self.model))
            return True
        self.model_index = 0
        self.model = MODEL_CHAIN[0]
        return False

    def _parse_retry_delay(self, err):
        match = re.search(r"retry.*?(\d+\.?\d*)\s*s", err, re.IGNORECASE)
        if match:
            return float(match.group(1)) + 1
        return None

    def chat(self, messages, tools, system=None):
        if not self.chat_session:
            self._start_chat(tools, system)
        user_msg = messages[-1] if messages else ""
        return self._retry_with_fallback(
            lambda: self.chat_session.send_message(user_msg)
        )

    def send_tool_result(self, tool_results):
        from google.genai import types
        parts = []
        for tr in tool_results:
            parts.append(types.Part.from_function_response(
                name=tr["name"],
                response=tr["result"],
            ))
        return self._retry_with_fallback(
            lambda: self.chat_session.send_message(parts)
        )

    def reset(self):
        self.chat_session = None

    @property
    def current_model(self):
        return self.model
