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
export declare class State {
    projectRoot: string;
    projectType: string;
    projectFiles: string[];
    projectPatterns: string[];
    plan: PlanItem[];
    changes: FileChange[];
    reviewPassed: boolean | null;
    reviewErrors: string[];
    testPassed: boolean | null;
    testOutput: string;
    totalIn: number;
    totalOut: number;
    totalCost: number;
    apiCalls: number;
    logs: LogEntry[];
    history: {
        role: string;
        content: string;
    }[];
    addLog(agent: string, action: string, detail: string, success: boolean): void;
    addTokens(input: number, output: number): void;
    addHistory(role: string, content: string): void;
    reset(): void;
}
