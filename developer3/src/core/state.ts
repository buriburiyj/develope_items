export interface FileChange {
  filepath: string;
  type: "create" | "modify" | "delete";
  content: string;
  oldContent?: string;
}

export interface PlanItem {
  filepath: string;
  action: "create" | "modify" | "delete";
  description: string;
  dependencies?: string[];
}

export interface LogEntry {
  timestamp: number;
  agent: string;
  action: string;
  detail: string;
  success: boolean;
}

export class State {
  // 프로젝트 정보
  projectRoot: string = process.cwd();
  projectType: string = "unknown";
  projectFiles: string[] = [];
  projectPatterns: string[] = [];

  // 계획
  plan: PlanItem[] = [];

  // 변경사항
  changes: FileChange[] = [];

  // 리뷰
  reviewPassed: boolean | null = null;
  reviewErrors: string[] = [];

  // 테스트
  testPassed: boolean | null = null;
  testOutput: string = "";

  // 토큰 사용량
  totalIn: number = 0;
  totalOut: number = 0;
  totalCost: number = 0;
  apiCalls: number = 0;

  // 로그
  logs: LogEntry[] = [];

  // 대화 히스토리
  history: { role: string; content: string }[] = [];

  addLog(agent: string, action: string, detail: string, success: boolean): void {
    this.logs.push({
      timestamp: Date.now(),
      agent,
      action,
      detail,
      success,
    });
  }

  addTokens(input: number, output: number): void {
    this.totalIn += input;
    this.totalOut += output;
    this.apiCalls++;
    this.totalCost += (input * 0.15 + output * 0.60) / 1_000_000;
  }

  addHistory(role: string, content: string): void {
    this.history.push({ role, content });
    if (this.history.length > 8) {
      this.history = this.history.slice(-6);
    }
  }

  reset(): void {
    this.plan = [];
    this.changes = [];
    this.reviewPassed = null;
    this.reviewErrors = [];
    this.testPassed = null;
    this.testOutput = "";
  }
}
