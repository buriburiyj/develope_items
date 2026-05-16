import type { State } from "../core/state.js";
export interface AgentResult {
    success: boolean;
    message: string;
    data?: any;
}
export declare abstract class BaseAgent {
    abstract name: string;
    abstract description: string;
    abstract execute(state: State, input?: string): Promise<AgentResult>;
}
