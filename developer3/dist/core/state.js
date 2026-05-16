export class State {
    // 프로젝트 정보
    projectRoot = process.cwd();
    projectType = "unknown";
    projectFiles = [];
    projectPatterns = [];
    // 계획
    plan = [];
    // 변경사항
    changes = [];
    // 리뷰
    reviewPassed = null;
    reviewErrors = [];
    // 테스트
    testPassed = null;
    testOutput = "";
    // 토큰 사용량
    totalIn = 0;
    totalOut = 0;
    totalCost = 0;
    apiCalls = 0;
    // 로그
    logs = [];
    // 대화 히스토리
    history = [];
    addLog(agent, action, detail, success) {
        this.logs.push({
            timestamp: Date.now(),
            agent,
            action,
            detail,
            success,
        });
    }
    addTokens(input, output) {
        this.totalIn += input;
        this.totalOut += output;
        this.apiCalls++;
        this.totalCost += (input * 0.15 + output * 0.60) / 1_000_000;
    }
    addHistory(role, content) {
        this.history.push({ role, content });
        if (this.history.length > 8) {
            this.history = this.history.slice(-6);
        }
    }
    reset() {
        this.plan = [];
        this.changes = [];
        this.reviewPassed = null;
        this.reviewErrors = [];
        this.testPassed = null;
        this.testOutput = "";
    }
}
//# sourceMappingURL=state.js.map