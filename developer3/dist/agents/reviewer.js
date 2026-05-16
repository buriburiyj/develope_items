import { BaseAgent } from "./base.js";
export class ReviewerAgent extends BaseAgent {
    name = "Reviewer";
    description = "코드 검증 (로컬, 토큰 0)";
    async execute(state) {
        const errors = [];
        for (const change of state.changes) {
            if (change.type === "delete")
                continue;
            // 빈 파일 체크
            if (!change.content || change.content.trim().length === 0) {
                errors.push(`${change.filepath}: 빈 파일`);
                continue;
            }
            // JSON 문법 체크
            if (change.filepath.endsWith(".json")) {
                try {
                    JSON.parse(change.content);
                }
                catch {
                    errors.push(`${change.filepath}: JSON 문법 오류`);
                }
            }
            // 기본 문법 체크
            if (change.filepath.endsWith(".ts") || change.filepath.endsWith(".js")) {
                const issues = this.checkJS(change.content, change.filepath);
                errors.push(...issues);
            }
            if (change.filepath.endsWith(".py")) {
                const issues = this.checkPython(change.content, change.filepath);
                errors.push(...issues);
            }
        }
        state.reviewPassed = errors.length === 0;
        state.reviewErrors = errors;
        state.addLog(this.name, "review", `${errors.length}개 문제 발견`, errors.length === 0);
        return {
            success: errors.length === 0,
            message: errors.length === 0
                ? "검증 통과"
                : `${errors.length}개 문제 발견:\n${errors.join("\n")}`,
            data: { errors },
        };
    }
    checkJS(content, filepath) {
        const errors = [];
        const lines = content.split("\n");
        // 괄호 매칭
        let braces = 0, parens = 0, brackets = 0;
        for (const line of lines) {
            for (const ch of line) {
                if (ch === "{")
                    braces++;
                if (ch === "}")
                    braces--;
                if (ch === "(")
                    parens++;
                if (ch === ")")
                    parens--;
                if (ch === "[")
                    brackets++;
                if (ch === "]")
                    brackets--;
            }
        }
        if (braces !== 0)
            errors.push(`${filepath}: 중괄호 불일치 (${braces > 0 ? "열림" : "닫힘"} 초과)`);
        if (parens !== 0)
            errors.push(`${filepath}: 소괄호 불일치`);
        if (brackets !== 0)
            errors.push(`${filepath}: 대괄호 불일치`);
        // console.log 경고
        const consoleLogs = lines.filter(l => l.includes("console.log") && !l.trim().startsWith("//"));
        if (consoleLogs.length > 5) {
            errors.push(`${filepath}: console.log ${consoleLogs.length}개 (너무 많음)`);
        }
        return errors;
    }
    checkPython(content, filepath) {
        const errors = [];
        const lines = content.split("\n");
        // 들여쓰기 혼합 체크
        let hasTab = false, hasSpace = false;
        for (const line of lines) {
            if (line.startsWith("\t"))
                hasTab = true;
            if (line.match(/^ {2,}/))
                hasSpace = true;
        }
        if (hasTab && hasSpace) {
            errors.push(`${filepath}: 탭/스페이스 혼합 들여쓰기`);
        }
        return errors;
    }
}
//# sourceMappingURL=reviewer.js.map