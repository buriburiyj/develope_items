import type { State } from "./state.js";
import { FallbackProvider } from "../providers/fallback.js";
export declare class Orchestrator {
    provider: FallbackProvider;
    private state;
    private fileManager;
    private reviewer;
    private tester;
    private gitAgent;
    private planner;
    private coder;
    constructor(provider: FallbackProvider, state: State);
    execute(input: string, autoApprove: boolean): Promise<void>;
    private isSimpleQuestion;
    private handleSimpleQuestion;
    private handleComplexTask;
    private getMaxSafetyLevel;
}
