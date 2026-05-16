import { execSync } from "child_process";
import { existsSync } from "fs";
import { join } from "path";
import { BaseAgent, type AgentResult } from "./base.js";
import type { State } from "../core/state.js";

export class TesterAgent extends BaseAgent {
  name = "Tester";
  description = "빌드/테스트 실행 (로컬, 토큰 0)";

  async execute(state: State): Promise<AgentResult> {
    const root = state.projectRoot;

    try {
      if (state.projectType === "node") {
        return this.testNode(root, state);
      }
      if (state.projectType === "python") {
        return this.testPython(root, state);
      }

      // 알 수 없는 프로젝트는 스킵
      state.testPassed = true;
      state.addLog(this.name, "test", "테스트 스킵 (알 수 없는 프로젝트 타입)", true);
      return { success: true, message: "테스트 스킵" };
    } catch (err: any) {
      state.testPassed = false;
      state.testOutput = err.message;
      state.addLog(this.name, "test", err.message, false);
      return { success: false, message: err.message };
    }
  }

  private testNode(root: string, state: State): AgentResult {
    // tsconfig 있으면 tsc 체크
    if (existsSync(join(root, "tsconfig.json"))) {
      try {
        execSync("npx tsc --noEmit", { cwd: root, timeout: 30000, stdio: "pipe" });
      } catch (err: any) {
        const output = err.stdout?.toString() ?? err.stderr?.toString() ?? "tsc 오류";
        state.testPassed = false;
        state.testOutput = output;
        state.addLog(this.name, "tsc", output.slice(0, 200), false);
        return { success: false, message: `타입 체크 실패:\n${output.slice(0, 500)}` };
      }
    }

    state.testPassed = true;
    state.addLog(this.name, "test", "빌드 체크 통과", true);
    return { success: true, message: "빌드 체크 통과" };
  }

  private testPython(root: string, state: State): AgentResult {
    // python -m py_compile 으로 문법 체크
    const pyFiles = state.changes
      .filter(c => c.filepath.endsWith(".py") && c.type !== "delete")
      .map(c => c.filepath);

    const errors: string[] = [];
    for (const f of pyFiles) {
      try {
        execSync(`python3 -m py_compile ${f}`, { cwd: root, timeout: 10000, stdio: "pipe" });
      } catch (err: any) {
        errors.push(`${f}: 문법 오류`);
      }
    }

    if (errors.length > 0) {
      state.testPassed = false;
      state.testOutput = errors.join("\n");
      state.addLog(this.name, "test", errors.join(", "), false);
      return { success: false, message: errors.join("\n") };
    }

    state.testPassed = true;
    state.addLog(this.name, "test", "문법 체크 통과", true);
    return { success: true, message: "문법 체크 통과" };
  }
}
