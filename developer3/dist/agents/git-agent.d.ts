import { BaseAgent, type AgentResult } from "./base.js";
import type { State } from "../core/state.js";
export declare class GitAgent extends BaseAgent {
    name: string;
    description: string;
    execute(state: State, input?: string): Promise<AgentResult>;
    private status;
    private commit;
    private generateCommitMessage;
}
