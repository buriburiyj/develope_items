import { resolve } from "path";
import { homedir } from "os";
import { existsSync, writeFileSync, unlinkSync, mkdirSync, readFileSync, chmodSync } from "fs";
import { join } from "path";
import { Orchestrator } from "./core/orchestrator.js";
import { State } from "./core/state.js";
import { FallbackProvider } from "./providers/fallback.js";
import { printWelcome, printHelp, printStatusBar, printError, printSuccess, printWarning } from "./ui/output.js";
import * as readline from "readline";
const VERSION = "1.0.0";
const CONFIG_DIR = join(homedir(), ".autoclaw");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");
function loadConfig() {
    try {
        if (existsSync(CONFIG_FILE)) {
            return JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
        }
    }
    catch { }
    return { logo: "block", locale: "ko" };
}
function saveConfig(config) {
    try {
        mkdirSync(CONFIG_DIR, { recursive: true });
        writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), "utf-8");
    }
    catch { }
}
async function chooseLogo() {
    const { getLogo } = await import("./ui/logo.js");
    console.log("\n  로고 스타일을 선택하세요:\n");
    console.log("  [1] Clean");
    console.log(getLogo("clean"));
    console.log("\n  [2] Block");
    console.log(getLogo("block"));
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((res) => {
        rl.question("\n  선택 (1 또는 2): ", (answer) => {
            rl.close();
            res(answer.trim() === "1" ? "clean" : "block");
        });
    });
}
export class CLI {
    orchestrator;
    state;
    provider;
    autoApprove = false;
    config;
    async run() {
        const args = process.argv.slice(2);
        if (args[0] === "install")
            return this.install();
        if (args[0] === "uninstall")
            return this.uninstall();
        if (args[0] === "--version" || args[0] === "-v") {
            console.log("AutoClaw v" + VERSION);
            process.exit(0);
        }
        if (args[0] === "--help" || args[0] === "-h") {
            printHelp();
            process.exit(0);
        }
        if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
            printError("API 키가 설정되지 않았습니다.");
            console.log("\n  다음 중 하나를 ~/.zshrc에 추가하세요:\n");
            console.log('  export GEMINI_API_KEY="your-key"   # https://aistudio.google.com/apikey');
            console.log('  export GROQ_API_KEY="your-key"     # https://console.groq.com/keys\n');
            process.exit(1);
        }
        this.config = loadConfig();
        if (!existsSync(CONFIG_FILE)) {
            this.config.logo = await chooseLogo();
            saveConfig(this.config);
        }
        this.provider = new FallbackProvider();
        this.state = new State();
        this.orchestrator = new Orchestrator(this.provider, this.state);
        printWelcome(this.provider.getCurrentProvider(), process.cwd(), this.state, this.config.logo);
        if (args.length > 0) {
            const query = args.join(" ");
            await this.orchestrator.execute(query, this.autoApprove);
            printStatusBar(this.provider.getCurrentProvider(), this.state);
            process.exit(0);
        }
        await this.interactive();
    }
    async interactive() {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        const ask = () => new Promise((res) => {
            rl.question("\n  \x1b[38;2;255;68;68m\x1b[1m>\x1b[0m ", (answer) => res(answer.trim()));
        });
        process.on("SIGINT", () => {
            console.log("\n  \x1b[90mGoodbye!\x1b[0m\n");
            rl.close();
            process.exit(0);
        });
        while (true) {
            const inp = await ask();
            if (!inp)
                continue;
            if (inp.startsWith("/")) {
                const quit = this.handleSlash(inp);
                if (quit)
                    break;
                continue;
            }
            await this.orchestrator.execute(inp, this.autoApprove);
            printStatusBar(this.provider.getCurrentProvider(), this.state);
        }
        rl.close();
    }
    handleSlash(inp) {
        const parts = inp.split(" ");
        const cmd = parts[0].toLowerCase();
        switch (cmd) {
            case "/quit":
            case "/exit":
            case "/q":
                console.log("\n  \x1b[90mGoodbye!\x1b[0m\n");
                return true;
            case "/help":
                printHelp();
                break;
            case "/clear":
                this.state.history = [];
                printSuccess("대화 초기화 완료");
                break;
            case "/model":
                console.log("\n  모델: " + this.provider.getCurrentProvider());
                break;
            case "/approve":
                this.autoApprove = !this.autoApprove;
                printSuccess("자동승인: " + (this.autoApprove ? "ON" : "OFF"));
                break;
            case "/cost":
                console.log("\n  토큰: " + (this.state.totalIn + this.state.totalOut));
                console.log("  API 호출: " + this.state.apiCalls);
                console.log("  비용: $" + this.state.totalCost.toFixed(4));
                break;
            case "/cd":
                const dir = parts.slice(1).join(" ");
                if (dir) {
                    try {
                        const resolved = resolve(dir);
                        process.chdir(resolved);
                        this.state.projectRoot = resolved;
                        printSuccess("작업 디렉토리: " + resolved);
                    }
                    catch {
                        printError("디렉토리 변경 실패: " + dir);
                    }
                }
                else {
                    console.log("  현재: " + process.cwd());
                }
                break;
            default:
                printWarning("알 수 없는 명령: " + cmd);
                printHelp();
        }
        return false;
    }
    install() {
        const binDir = join(homedir(), ".local", "bin");
        const link = join(binDir, "autoclaw");
        mkdirSync(binDir, { recursive: true });
        const wrapper = "#!/bin/bash\n# AutoClaw - Autonomous Coding Agent\nexec node \"" + resolve("dist/index.js") + "\" \"$@\"\n";
        writeFileSync(link, wrapper, "utf-8");
        chmodSync(link, "755");
        const shellRc = existsSync(join(homedir(), ".zshrc"))
            ? join(homedir(), ".zshrc")
            : join(homedir(), ".bashrc");
        const rcContent = existsSync(shellRc) ? readFileSync(shellRc, "utf-8") : "";
        if (!rcContent.includes(".local/bin")) {
            writeFileSync(shellRc, rcContent + "\n" + 'export PATH="$HOME/.local/bin:$PATH"' + "\n", "utf-8");
            console.log("\n  PATH 추가됨 -> " + shellRc);
        }
        console.log("\n  설치 완료!");
        console.log("  위치: " + link);
        console.log("  소스: " + resolve("dist/index.js"));
        console.log("\n  source " + shellRc + " 후 autoclaw 실행하세요.\n");
    }
    uninstall() {
        const link = join(homedir(), ".local", "bin", "autoclaw");
        try {
            if (existsSync(link)) {
                unlinkSync(link);
                console.log("\n  삭제 완료: " + link + "\n");
            }
            else {
                console.log("\n  설치되어 있지 않습니다.\n");
            }
        }
        catch (err) {
            printError("삭제 실패: " + err.message);
        }
    }
}
//# sourceMappingURL=cli.js.map