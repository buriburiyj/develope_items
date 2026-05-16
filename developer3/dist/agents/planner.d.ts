import { BaseAgent, type AgentResult } from "./base.js";
import type { State } from "../core/state.js";
import type { FallbackProvider } from "../providers/fallback.js";
export declare class PlannerAgent extends BaseAgent {
    name: string;
    description: string;
    private provider;
    private fileManager;
    constructor(provider: FallbackProvider);
    execute(state: State, input?: string): Promise<AgentResult>;
    private buildContext;
    private parseJSON;
}
