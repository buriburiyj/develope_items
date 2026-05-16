export type ApprovalResult = "yes" | "no" | "always";
export declare function askApproval(action: string, detail: string, safetyLevel: "safe" | "caution" | "danger", previewContent?: string, previewFilename?: string): Promise<ApprovalResult>;
