import { BaseProvider, type LLMResponse } from "./base.js";
export declare class OllamaProvider extends BaseProvider {
    name: string;
    model: string;
    private baseUrl;
    constructor(baseUrl?: string);
    generate(prompt: string, systemPrompt?: string): Promise<LLMResponse>;
    isAvailable(): boolean;
}
