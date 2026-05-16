import { BaseAgent } from "./base.js";
import { FileManagerAgent } from "./file-manager.js";
const SYSTEM_PROMPT = `You are a code generator. Write complete file contents based on the plan.
Respond ONLY with valid JSON array. Each item: {"filepath":"...","content":"full file content here"}
No explanation. No markdown. Just JSON array. Write production-quality code.`;
export class CoderAgent extends BaseAgent {
    name = "Coder";
    description = "코드 생성 (API 사용)";
    provider;
    fileManager;
    constructor(provider) {
        super();
        this.provider = provider;
        this.fileManager = new FileManagerAgent();
    }
    async execute(state, input) {
        if (state.plan.length === 0) {
            return { success: false, message: "계획이 비어있습니다." };
        }
        const context = this.buildContext(state);
        const prompt = `${context}\n\nGenerate code for all files in the plan.`;
        try {
            const response = await this.provider.generate(prompt, SYSTEM_PROMPT);
            state.addTokens(response.inputTokens, response.outputTokens);
            const files = this.parseJSON(response.text);
            if (!files || !Array.isArray(files)) {
                return { success: false, message: "코드 파싱 실패" };
            }
            state.changes = files.map((f) => {
                const existing = this.fileManager.readFile(f.filepath, state.projectRoot);
                return {
                    filepath: f.filepath,
                    type: existing ? "modify" : "create",
                    content: f.content,
                    oldContent: existing ?? undefined,
                };
            });
            state.addLog(this.name, "code", `${files.length}개 파일 생성`, true);
            return {
                success: true,
                message: `${files.length}개 파일 코드 생성 완료`,
                data: files,
            };
        }
        catch (err) {
            state.addLog(this.name, "code", err.message, false);
            return { success: false, message: err.message };
        }
    }
    buildContext(state) {
        const parts = [];
        parts.push(`Project type: ${state.projectType}`);
        parts.push(`\nPlan:\n${JSON.stringify(state.plan, null, 2)}`);
        // 수정 대상 파일의 기존 내용 포함
        for (const item of state.plan) {
            if (item.action === "modify") {
                const content = this.fileManager.readFile(item.filepath, state.projectRoot);
                if (content && content.length < 3000) {
                    parts.push(`\n--- Current ${item.filepath} ---\n${content}`);
                }
            }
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
//# sourceMappingURL=coder.js.map