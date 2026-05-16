import { GoogleGenerativeAI } from "@google/generative-ai";
import { BaseProvider, type LLMResponse } from "./base.js";

export class GeminiProvider extends BaseProvider {
  name = "Gemini";
  model = "gemini-2.0-flash";
  private client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    super();
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async generate(prompt: string, systemPrompt?: string): Promise<LLMResponse> {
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

  isAvailable(): boolean {
    return !!process.env.GEMINI_API_KEY;
  }
}
