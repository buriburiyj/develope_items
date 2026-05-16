import { BaseProvider } from "./base.js";
import { GeminiProvider } from "./gemini.js";
import { GroqProvider } from "./groq.js";
import { OllamaProvider } from "./ollama.js";
import { C } from "../ui/theme.js";
export class FallbackProvider extends BaseProvider {
    name = "AutoClaw";
    model = "";
    providers = [];
    currentIndex = 0;
    constructor() {
        super();
        const geminiKey = process.env.GEMINI_API_KEY;
        const groqKey = process.env.GROQ_API_KEY;
        if (geminiKey)
            this.providers.push(new GeminiProvider(geminiKey));
        if (groqKey)
            this.providers.push(new GroqProvider(groqKey));
        this.providers.push(new OllamaProvider());
        if (this.providers.length > 0) {
            this.model = this.providers[0].model;
            this.name = this.providers[0].name;
        }
    }
    async generate(prompt, systemPrompt) {
        let lastError = null;
        for (let i = this.currentIndex; i < this.providers.length; i++) {
            const provider = this.providers[i];
            try {
                const result = await provider.generate(prompt, systemPrompt);
                this.currentIndex = i;
                this.model = provider.model;
                this.name = provider.name;
                return result;
            }
            catch (err) {
                lastError = err;
                const isRateLimit = err?.status === 429 || err?.message?.includes("429");
                const isServerError = err?.status === 503 || err?.status === 500;
                const isTimeout = err?.message?.includes("timeout");
                if (isRateLimit || isServerError || isTimeout) {
                    const next = this.providers[i + 1];
                    if (next) {
                        console.log(`  ${C.yellow}⚠ ${provider.name} 실패 → ${next.name}로 전환 중...${C.reset}`);
                        continue;
                    }
                }
                throw err;
            }
        }
        throw lastError ?? new Error("사용 가능한 AI 프로바이더가 없습니다.");
    }
    isAvailable() {
        return this.providers.some((p) => p.isAvailable());
    }
    getCurrentProvider() {
        return `${this.name} (${this.model})`;
    }
}
//# sourceMappingURL=fallback.js.map