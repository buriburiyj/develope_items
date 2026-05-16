import { FileManagerAgent } from "../agents/file-manager.js";
import { PlannerAgent } from "../agents/planner.js";
import { CoderAgent } from "../agents/coder.js";
import { ReviewerAgent } from "../agents/reviewer.js";
import { TesterAgent } from "../agents/tester.js";
import { GitAgent } from "../agents/git-agent.js";
import { classifyFileWrite } from "../safety/classifier.js";
import { askApproval } from "../ui/approval.js";
import { printResponse, printResult, printError, printWarning } from "../ui/output.js";
import { saveLogs } from "./logger.js";
import { C } from "../ui/theme.js";
import { t } from "../locale/index.js";
const SIMPLE_PROMPT = `You are AutoClaw, an autonomous coding assistant. Answer the user's question concisely in Korean. If the question is about coding, provide code examples. No JSON format needed - just respond naturally.`;
export class Orchestrator {
    provider;
    state;
    fileManager = new FileManagerAgent();
    reviewer = new ReviewerAgent();
    tester = new TesterAgent();
    gitAgent = new GitAgent();
    planner;
    coder;
    constructor(provider, state) {
        this.provider = provider;
        this.state = state;
        this.planner = new PlannerAgent(provider);
        this.coder = new CoderAgent(provider);
    }
    async execute(input, autoApprove) {
        this.state.reset();
        this.state.addHistory("user", input);
        // 단순 질문인지 판단
        if (this.isSimpleQuestion(input)) {
            await this.handleSimpleQuestion(input);
            return;
        }
        // 복잡한 작업: 멀티 에이전트 파이프라인
        await this.handleComplexTask(input, autoApprove);
    }
    isSimpleQuestion(input) {
        const codeKeywords = [
            "만들어", "생성", "수정", "고쳐", "삭제", "추가", "변경",
            "작성", "구현", "리팩토링", "설치", "설정", "배포",
            "create", "make", "fix", "edit", "add", "delete", "modify",
            "build", "install", "setup", "deploy", "refactor", "write",
            "파일", "폴더", "프로젝트", "컴포넌트", "함수", "클래스",
        ];
        const lower = input.toLowerCase();
        return !codeKeywords.some((kw) => lower.includes(kw));
    }
    async handleSimpleQuestion(input) {
        try {
            const response = await this.provider.generate(input, SIMPLE_PROMPT);
            this.state.addTokens(response.inputTokens, response.outputTokens);
            this.state.addHistory("assistant", response.text);
            printResponse(response.text);
        }
        catch (err) {
            printError(err.message);
        }
    }
    async handleComplexTask(input, autoApprove) {
        // Phase 1: 프로젝트 스캔
        console.log(`\n  ${C.brand}${C.bold}── AutoClaw Pipeline ──${C.reset}\n`);
        const scanResult = await this.fileManager.execute(this.state, "scan");
        if (!scanResult.success) {
            printError(scanResult.message);
            return;
        }
        console.log(`  ${C.green}✓ FileManager${C.reset} ${C.gray}${scanResult.message}${C.reset}`);
        // Phase 2: 계획 수립 (API 호출 1)
        console.log(`  ${C.cyan}◉ Planner${C.reset} ${C.gray}${t("status.planning")}${C.reset}`);
        const planResult = await this.planner.execute(this.state, input);
        if (!planResult.success) {
            printError(`Planner: ${planResult.message}`);
            return;
        }
        console.log(`  ${C.green}✓ Planner${C.reset} ${C.gray}${planResult.message}${C.reset}`);
        // 계획 표시
        for (const item of this.state.plan) {
            const icon = item.action === "create" ? "+" : item.action === "modify" ? "~" : "-";
            const color = item.action === "create" ? C.green : item.action === "modify" ? C.yellow : C.red;
            console.log(`    ${color}${icon} ${item.filepath}${C.reset} ${C.gray}${item.description}${C.reset}`);
        }
        // Phase 3: 코드 생성 (API 호출 2)
        console.log(`  ${C.cyan}◉ Coder${C.reset} ${C.gray}${t("status.coding")}${C.reset}`);
        const codeResult = await this.coder.execute(this.state, input);
        if (!codeResult.success) {
            printError(`Coder: ${codeResult.message}`);
            return;
        }
        console.log(`  ${C.green}✓ Coder${C.reset} ${C.gray}${codeResult.message}${C.reset}`);
        // Phase 4: 검증 (토큰 0)
        console.log(`  ${C.cyan}◉ Reviewer${C.reset} ${C.gray}${t("status.reviewing")}${C.reset}`);
        const reviewResult = await this.reviewer.execute(this.state);
        if (!reviewResult.success) {
            printWarning(`Reviewer: ${reviewResult.message}`);
            // 리뷰 실패해도 계속 진행 (경고만)
        }
        else {
            console.log(`  ${C.green}✓ Reviewer${C.reset} ${C.gray}${reviewResult.message}${C.reset}`);
        }
        // Phase 5: 승인
        if (!autoApprove) {
            const maxSafety = this.getMaxSafetyLevel();
            if (maxSafety === "blocked") {
                printError(t("danger.blocked"));
                return;
            }
            const approval = await askApproval(`${this.state.changes.length}개 파일 변경`, this.state.changes.map((c) => `${c.type}: ${c.filepath}`).join("\n"), maxSafety === "danger" ? "danger" : maxSafety === "caution" ? "caution" : "safe");
            if (approval === "no") {
                printWarning("작업 취소됨");
                return;
            }
        }
        // Phase 6: 파일 저장
        console.log(`  ${C.cyan}◉ FileManager${C.reset} ${C.gray}${t("status.saving")}${C.reset}`);
        const saveResult = await this.fileManager.execute(this.state, "save");
        if (!saveResult.success) {
            printError(`저장 실패: ${saveResult.message}`);
            return;
        }
        console.log(`  ${C.green}✓ FileManager${C.reset} ${C.gray}${saveResult.message}${C.reset}`);
        // Phase 7: 빌드 테스트 (토큰 0)
        console.log(`  ${C.cyan}◉ Tester${C.reset} ${C.gray}${t("status.testing")}${C.reset}`);
        const testResult = await this.tester.execute(this.state);
        if (testResult.success) {
            console.log(`  ${C.green}✓ Tester${C.reset} ${C.gray}${testResult.message}${C.reset}`);
        }
        else {
            printWarning(`Tester: ${testResult.message}`);
        }
        // 결과 출력
        printResult(this.state);
        this.state.addHistory("assistant", `${this.state.changes.length}개 파일 처리 완료`);
        // 로그 저장
        saveLogs(this.state.logs);
    }
    getMaxSafetyLevel() {
        let max = "safe";
        for (const change of this.state.changes) {
            const level = classifyFileWrite(change.filepath);
            if (level === "blocked")
                return "blocked";
            if (level === "danger")
                max = "danger";
            if (level === "caution" && max === "safe")
                max = "caution";
        }
        return max;
    }
}
//# sourceMappingURL=orchestrator.js.map