import { BLOCKED_COMMANDS, DANGER_COMMANDS, CAUTION_COMMANDS, SYSTEM_PATHS, SENSITIVE_FILES, } from "./rules.js";
export function classifyCommand(cmd) {
    const trimmed = cmd.trim();
    for (const pattern of BLOCKED_COMMANDS) {
        if (pattern.test(trimmed))
            return "blocked";
    }
    for (const pattern of DANGER_COMMANDS) {
        if (pattern.test(trimmed))
            return "danger";
    }
    for (const pattern of CAUTION_COMMANDS) {
        if (pattern.test(trimmed))
            return "caution";
    }
    return "safe";
}
export function classifyFileWrite(filepath) {
    const lower = filepath.toLowerCase();
    for (const sp of SYSTEM_PATHS) {
        if (filepath.startsWith(sp))
            return "blocked";
    }
    for (const sf of SENSITIVE_FILES) {
        if (lower.includes(sf))
            return "danger";
    }
    if (filepath.startsWith("/") || filepath.startsWith("~"))
        return "caution";
    return "safe";
}
export function classifyFileRead(filepath) {
    const lower = filepath.toLowerCase();
    for (const sf of SENSITIVE_FILES) {
        if (lower.includes(sf))
            return "caution";
    }
    return "safe";
}
//# sourceMappingURL=classifier.js.map