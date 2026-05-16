export type SafetyLevel = "safe" | "caution" | "danger" | "blocked";
export declare function classifyCommand(cmd: string): SafetyLevel;
export declare function classifyFileWrite(filepath: string): SafetyLevel;
export declare function classifyFileRead(filepath: string): SafetyLevel;
