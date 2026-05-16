from abc import ABC, abstractmethod


class Provider(ABC):
    @abstractmethod
    def init(self, api_key: str, model: str):
        pass

    @abstractmethod
    def chat(self, messages: list, tools: list) -> dict:
        """
        Returns:
            {
                "text": str or None,
                "tool_calls": [{"name": str, "args": dict, "id": str}] or [],
                "tokens_in": int,
                "tokens_out": int,
            }
        """
        pass

    @abstractmethod
    def send_tool_result(self, tool_results: list) -> dict:
        """Send tool results back, returns same format as chat()"""
        pass
