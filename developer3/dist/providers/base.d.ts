export interface LLMResponse {
    text: string;
    inputTokens: number;
    outputTokens: number;
}
export declare abstract class BaseProvider {
    abstract name: string;
    abstract model: string;
    abstract generate(prompt: string, systemPrompt?: string): Promise<LLMResponse>;
    abstract isAvailable(): boolean;
}
