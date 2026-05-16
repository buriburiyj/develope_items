import { Spinner } from "../ui/spinner.js";
import { printAgentStart, printAgentDone, printAgentError } from "../ui/output.js";
import type { BaseAgent } from "../agents/base.js";
import type { State } from "./state.js";

export interface PipelineStep {
  agent: BaseAgent;
  input?: string;
  skip?: (state: State) => boolean;
}

export class Pipeline {
  private steps: PipelineStep[] = [];
  private spinner = new Spinner();

  add(step: PipelineStep): void {
    this.steps.push(step);
  }

  async run(state: State): Promise<boolean> {
    for (const step of this.steps) {
      const { agent, input, skip } = step;

      if (skip && skip(state)) {
        continue;
      }

      printAgentStart(agent.name, agent.description);
      this.spinner.start(agent.description);

      try {
        const result = await agent.execute(state, input);
        this.spinner.stop();

        if (result.success) {
          printAgentDone(agent.name, result.message);
        } else {
          printAgentError(agent.name, result.message);
          return false;
        }
      } catch (err: any) {
        this.spinner.stop();
        printAgentError(agent.name, err.message);
        state.addLog(agent.name, "error", err.message, false);
        return false;
      }
    }
    return true;
  }
}
