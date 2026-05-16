import type { BaseAgent } from "../agents/base.js";
import type { State } from "./state.js";
export interface PipelineStep {
    agent: BaseAgent;
    input?: string;
    skip?: (state: State) => boolean;
}
export declare class Pipeline {
    private steps;
    private spinner;
    add(step: PipelineStep): void;
    run(state: State): Promise<boolean>;
}
