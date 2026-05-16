import { BaseAgent } from "./base.js";
import { FileManagerAgent } from "./file-manager.js";
const SYSTEM_PROMPT = `You are a coding planner. Analyze the request and create a plan.
Respond ONLY with valid JSON array. Each item: {"filepath":"...","action":"create|modify|delete","description":"..."}
No explanation. No markdown. Just JSON array.`;
export class PlannerAgent extends BaseAgent {
    name = "Planner";
    description = "작업 계획 수립 (API 사용)";
    provider;
    fileManager;
    constructor(provider) {
        super();
        this.provider = provider;
        this.fileManager = new FileManagerAgent();
    }
    async execute(state, input) {
        if (!input)
            return { success: false, message: "요청이 비어있습니다." };
        const context = this.buildContext(state);
        const prompt = `${context}\n\nUser request: ${input}`;
        try {
            const response = await this.provider.generate(prompt, SYSTEM_PROMPT);
            state.addTokens(response.inputTokens, response.outputTokens);
            const plan = this.parseJSON(response.text);
            if (!plan || !Array.isArray(plan)) {
                return { success: false, message: "계획 파싱 실패" };
            }
            state.plan = plan;
            state.addLog(this.name, "plan", `${plan.length}개 작업 계획`, true);
            return {
                success: true,
                message: `${plan.length}개 작업 계획 완료`,
                data: plan,
            };
        }
        catch (err) {
            state.addLog(this.name, "plan", err.message, false);
            return { success: false, message: err.message };
        }
    }
    buildContext(state) {
        const parts = [];
        parts.push(`Project type: ${state.projectType}`);
        parts.push(`Files (${state.projectFiles.length}): ${state.projectFiles.slice(0, 30).join(", ")}`);
        if (state.projectPatterns.length) {
            parts.push(`Patterns: ${state.projectPatterns.join(", ")}`);
        }
        // 핵심 파일 내용 포함 (토큰 절약: 주요 설정 파일만)
        const keyFiles = ["package.json", "pyproject.toml", "Cargo.toml", "go.mod"];
        for (const kf of keyFiles) {
            if (state.projectFiles.includes(kf)) {
                const content = this.fileManager.readFile(kf, state.projectRoot);
                if (content && content.length < 2000) {
                    parts.push(`\n--- ${kf} ---\n${content}`);
                }
            }
        }
        if (state.history.length > 0) {
            const recent = state.history.slice(-4);
            parts.push(`\nRecent conversation:\n${recent.map(h => `${h.role}: ${h.content}`).join("\n")}`);
        }
        return parts.join("\n");
    }
    parseJSON(text) {
        try {
            return JSON.parse(text);
        }
        catch {
            const match = text.match(/\[[\s\S]*\]/);
            if (match) {
                try {
                    return JSON.parse(match[0]);
                }
                catch { }
            }
            return null;
        }
    }
}
//# sourceMappingURL=planner.js.map