import { BaseAgent, type AgentResult } from "./base.js";
import type { State } from "../core/state.js";
export declare class ReviewerAgent extends BaseAgent {
    name: string;
    description: string;
    execute(state: State): Promise<AgentResult>;
    private checkJS;
    private checkPython;
}
