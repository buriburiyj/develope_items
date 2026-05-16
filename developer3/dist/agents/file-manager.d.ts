import { BaseAgent, type AgentResult } from "./base.js";
import type { State } from "../core/state.js";
export declare class FileManagerAgent extends BaseAgent {
    name: string;
    description: string;
    execute(state: State, input?: string): Promise<AgentResult>;
    private scan;
    private save;
    readFile(filepath: string, root: string): string | null;
    private detectProjectType;
    private detectPatterns;
}
