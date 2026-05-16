import { BaseProvider, type LLMResponse } from "./base.js";
export declare class GroqProvider extends BaseProvider {
    name: string;
    model: string;
    private client;
    constructor(apiKey: string);
    generate(prompt: string, systemPrompt?: string): Promise<LLMResponse>;
    isAvailable(): boolean;
}
