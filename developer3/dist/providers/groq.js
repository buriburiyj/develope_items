import Groq from "groq-sdk";
import { BaseProvider } from "./base.js";
export class GroqProvider extends BaseProvider {
    name = "Groq";
    model = "llama-3.3-70b-versatile";
    client;
    constructor(apiKey) {
        super();
        this.client = new Groq({ apiKey });
    }
    async generate(prompt, systemPrompt) {
        const messages = [];
        if (systemPrompt) {
            messages.push({ role: "system", content: systemPrompt });
        }
        messages.push({ role: "user", content: prompt });
        const response = await this.client.chat.completions.create({
            model: this.model,
            messages,
            temperature: 0.3,
            max_tokens: 4096,
        });
        const text = response.choices[0]?.message?.content ?? "";
        const usage = response.usage;
        return {
            text,
            inputTokens: usage?.prompt_tokens ?? 0,
            outputTokens: usage?.completion_tokens ?? 0,
        };
    }
    isAvailable() {
        return !!process.env.GROQ_API_KEY;
    }
}
//# sourceMappingURL=groq.js.map