import { execSync } from "child_process";
import { BaseAgent } from "./base.js";
export class GitAgent extends BaseAgent {
    name = "GitAgent";
    description = "Git 작업 (로컬, 토큰 0)";
    async execute(state, input) {
        const action = input ?? "status";
        const root = state.projectRoot;
        try {
            if (action === "status")
                return this.status(root);
            if (action === "commit")
                return this.commit(root, state);
            return { success: false, message: `알 수 없는 작업: ${action}` };
        }
        catch (err) {
            state.addLog(this.name, action, err.message, false);
            return { success: false, message: err.message };
        }
    }
    status(root) {
        try {
            const output = execSync("git status --short", { cwd: root, timeout: 5000, stdio: "pipe" }).toString();
            return {
                success: true,
                message: output.trim() || "변경사항 없음",
                data: { output },
            };
        }
        catch {
            return { success: true, message: "Git 저장소 아님", data: { isGit: false } };
        }
    }
    commit(root, state) {
        const msg = this.generateCommitMessage(state);
        execSync("git add -A", { cwd: root, timeout: 5000, stdio: "pipe" });
        execSync(`git commit -m "${msg}"`, { cwd: root, timeout: 10000, stdio: "pipe" });
        state.addLog(this.name, "commit", msg, true);
        return { success: true, message: `커밋 완료: ${msg}` };
    }
    generateCommitMessage(state) {
        const creates = state.changes.filter(c => c.type === "create").length;
        const modifies = state.changes.filter(c => c.type === "modify").length;
        const deletes = state.changes.filter(c => c.type === "delete").length;
        const parts = [];
        if (creates)
            parts.push(`add ${creates} files`);
        if (modifies)
            parts.push(`update ${modifies} files`);
        if (deletes)
            parts.push(`remove ${deletes} files`);
        return `autoclaw: ${parts.join(", ")}`;
    }
}
//# sourceMappingURL=git-agent.js.map