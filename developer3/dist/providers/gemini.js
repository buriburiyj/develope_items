import { GoogleGenerativeAI } from "@google/generative-ai";
import { BaseProvider } from "./base.js";
export class GeminiProvider extends BaseProvider {
    name = "Gemini";
    model = "gemini-2.0-flash";
    client;
    constructor(apiKey) {
        super();
        this.client = new GoogleGenerativeAI(apiKey);
    }
    async generate(prompt, systemPrompt) {
        const model = this.client.getGenerativeModel({
            model: this.model,
            ...(systemPrompt ? { systemInstruction: systemPrompt } : {}),
        });
        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();
        const usage = response.usageMetadata;
        return {
            text,
            inputTokens: usage?.promptTokenCount ?? 0,
            outputTokens: usage?.candidatesTokenCount ?? 0,
        };
    }
    isAvailable() {
        return !!process.env.GEMINI_API_KEY;
    }
}
//# sourceMappingURL=gemini.js.map