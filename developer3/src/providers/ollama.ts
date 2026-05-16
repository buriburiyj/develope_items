import { BaseProvider, type LLMResponse } from "./base.js";

export class OllamaProvider extends BaseProvider {
  name = "Ollama";
  model = "llama3.2";
  private baseUrl: string;

  constructor(baseUrl: string = "http://localhost:11434") {
    super();
    this.baseUrl = baseUrl;
  }

  async generate(prompt: string, systemPrompt?: string): Promise<LLMResponse> {
    const body: any = {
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

  isAvailable(): boolean {
    return true; // Ollama는 로컬이라 항상 시도 가능
  }
}
