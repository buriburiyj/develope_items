import { BaseProvider } from "./base.js";
export class OllamaProvider extends BaseProvider {
    name = "Ollama";
    model = "llama3.2";
    baseUrl;
    constructor(baseUrl = "http://localhost:11434") {
        super();
        this.baseUrl = baseUrl;
    }
    async generate(prompt, systemPrompt) {
        const body = {
            model: this.model,
            prompt,
            stream: false,
        };
        if (systemPrompt) {
            body.system = systemPrompt;
        }
        const res = await fetch(`${this.baseUrl}/api/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        if (!res.ok) {
            throw new Error(`Ollama error: ${res.status}`);
        }
        const data = await res.json();
        return {
            text: data.response ?? "",
            inputTokens: data.prompt_eval_count ?? 0,
            outputTokens: data.eval_count ?? 0,
        };
    }
    isAvailable() {
        return true; // Ollama는 로컬이라 항상 시도 가능
    }
}
//# sourceMappingURL=ollama.js.map