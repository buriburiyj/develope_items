import { C } from "./theme.js";
export function printDiff(filename, oldContent, newContent) {
    console.log(`\n  ${C.bold}${C.blue}--- ${filename}${C.reset}`);
    const oldLines = oldContent.split("\n");
    const newLines = newContent.split("\n");
    const maxLen = Math.max(oldLines.length, newLines.length);
    for (let i = 0; i < maxLen; i++) {
        const ol = oldLines[i];
        const nl = newLines[i];
        if (ol === undefined) {
            console.log(`  ${C.green}+ ${nl}${C.reset}`);
        }
        else if (nl === undefined) {
            console.log(`  ${C.red}- ${ol}${C.reset}`);
        }
        else if (ol !== nl) {
            console.log(`  ${C.red}- ${ol}${C.reset}`);
            console.log(`  ${C.green}+ ${nl}${C.reset}`);
        }
    }
}
export function printCodePreview(filename, content) {
    console.log(`\n  ${C.bold}${C.blue}${filename}${C.reset}`);
    const lines = content.split("\n");
    const preview = lines.slice(0, 20);
    preview.forEach((line, i) => {
        const num = String(i + 1).padStart(3, " ");
        console.log(`  ${C.gray}${num}${C.reset} ${line}`);
    });
    if (lines.length > 20) {
        console.log(`  ${C.gray}... +${lines.length - 20} more lines${C.reset}`);
    }
}
//# sourceMappingURL=diff.js.map