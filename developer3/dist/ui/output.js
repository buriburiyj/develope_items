import { C, ICONS } from "./theme.js";
import { getLogo } from "./logo.js";
import { t } from "../locale/index.js";
export function printWelcome(model, cwd, state, logoStyle) {
    console.clear();
    console.log(getLogo(logoStyle));
    console.log();
    console.log(`  ${C.gray}Model: ${C.white}${model}${C.reset}`);
    console.log(`  ${C.gray}CWD:   ${C.white}${cwd}${C.reset}`);
    console.log(`  ${C.gray}Agents: ${C.green}7${C.gray} (${C.cyan}2 LLM${C.gray} + ${C.green}5 Code${C.gray})${C.reset}`);
    console.log(`  ${C.gray}─────────────────────────────────────${C.reset}\n`);
}
export function printHelp() {
    console.log(`\n  ${C.brand}${C.bold}${t("help.title")}${C.reset}`);
    console.log(`${C.gray}${t("help.commands")}${C.reset}\n`);
}
export function printAgentStart(name, task) {
    console.log(`  ${C.cyan}${ICONS.agent} ${name}${C.reset} ${C.gray}${task}${C.reset}`);
}
export function printAgentDone(name, result) {
    console.log(`  ${C.green}${ICONS.success} ${name}${C.reset} ${C.gray}${result}${C.reset}`);
}
export function printAgentError(name, error) {
    console.log(`  ${C.red}${ICONS.error} ${name}${C.reset} ${C.gray}${error}${C.reset}`);
}
export function printResponse(text) {
    console.log(`\n  ${C.white}${text}${C.reset}\n`);
}
export function printStatusBar(model, state) {
    const cost = state.totalCost.toFixed(4);
    const tokens = state.totalIn + state.totalOut;
    const calls = state.apiCalls;
    console.log(`  ${C.gray}── ${model} │ ${tokens} tokens │ ${calls} calls │ $${cost} ──${C.reset}`);
}
export function printError(msg) {
    console.log(`  ${C.red}${ICONS.error} ${msg}${C.reset}`);
}
export function printSuccess(msg) {
    console.log(`  ${C.green}${ICONS.success} ${msg}${C.reset}`);
}
export function printWarning(msg) {
    console.log(`  ${C.yellow}${ICONS.warning} ${msg}${C.reset}`);
}
export function printResult(state) {
    console.log(`\n  ${C.brand}${C.bold}── Result ──${C.reset}`);
    for (const change of state.changes) {
        const icon = change.type === "create" ? C.green + ICONS.success : C.yellow + ICONS.info;
        const label = change.type === "create" ? t("result.created") : t("result.modified");
        console.log(`  ${icon} ${change.filepath} ${C.gray}${label}${C.reset}`);
    }
    if (state.reviewPassed !== null) {
        const rIcon = state.reviewPassed ? C.green + ICONS.success : C.red + ICONS.error;
        const rText = state.reviewPassed ? t("result.reviewOk") : t("result.reviewFail");
        console.log(`  ${rIcon} ${rText}${C.reset}`);
    }
    console.log();
}
//# sourceMappingURL=output.js.map