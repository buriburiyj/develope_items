import { C, ICONS } from "./theme.js";
import { t } from "../locale/index.js";
import { printCodePreview } from "./diff.js";
import * as readline from "readline";
export async function askApproval(action, detail, safetyLevel, previewContent, previewFilename) {
    if (safetyLevel === "safe")
        return "yes";
    const color = safetyLevel === "danger" ? C.red : C.yellow;
    const icon = safetyLevel === "danger" ? ICONS.warning : ICONS.info;
    console.log(`\n  ${color}${icon} ${action}${C.reset}`);
    console.log(`  ${C.gray}${detail}${C.reset}`);
    if (safetyLevel === "danger") {
        console.log(`  ${C.bgRed}${C.white}${C.bold} ${t("danger.warning")} ${C.reset}`);
    }
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((resolve) => {
        const prompt = safetyLevel === "danger"
            ? `  ${t("danger.confirmMsg")} `
            : `  ${t("approval.confirm")} `;
        rl.question(prompt, (answer) => {
            rl.close();
            const a = answer.trim().toUpperCase();
            if (safetyLevel === "danger") {
                resolve(a === "CONFIRM" ? "yes" : "no");
            }
            else if (a === "A") {
                resolve("always");
            }
            else if (a === "V" && previewContent && previewFilename) {
                printCodePreview(previewFilename, previewContent);
                resolve("no");
            }
            else {
                resolve(a === "Y" || a === "YES" ? "yes" : "no");
            }
        });
    });
}
//# sourceMappingURL=approval.js.map