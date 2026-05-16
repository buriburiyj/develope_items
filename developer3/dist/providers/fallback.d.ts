import { BaseProvider, type LLMResponse } from "./base.js";
export declare class FallbackProvider extends BaseProvider {
    name: string;
    model: string;
    private providers;
    private currentIndex;
    constructor();
    generate(prompt: string, systemPrompt?: string): Promise<LLMResponse>;
    isAvailable(): boolean;
    getCurrentProvider(): string;
}
