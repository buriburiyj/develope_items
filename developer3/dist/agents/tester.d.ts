import { BaseAgent, type AgentResult } from "./base.js";
import type { State } from "../core/state.js";
export declare class TesterAgent extends BaseAgent {
    name: string;
    description: string;
    execute(state: State): Promise<AgentResult>;
    private testNode;
    private testPython;
}
