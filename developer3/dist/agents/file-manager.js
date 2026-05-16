import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync, unlinkSync } from "fs";
import { join, dirname } from "path";
import { BaseAgent } from "./base.js";
const SKIP_DIRS = ["node_modules", ".git", "dist", "build", ".next", "__pycache__", ".venv", "venv", ".cache", "coverage"];
const MAX_FILES = 500;
const MAX_FILE_SIZE = 100_000;
export class FileManagerAgent extends BaseAgent {
    name = "FileManager";
    description = "프로젝트 파일 스캔, 읽기, 저장";
    async execute(state, input) {
        const action = input ?? "scan";
        if (action === "scan")
            return this.scan(state);
        if (action === "save")
            return this.save(state);
        return { success: false, message: `알 수 없는 작업: ${action}` };
    }
    scan(state) {
        const files = [];
        const root = state.projectRoot;
        const walk = (dir, depth) => {
            if (depth > 5 || files.length >= MAX_FILES)
                return;
            try {
                const entries = readdirSync(dir, { withFileTypes: true });
                for (const entry of entries) {
                    if (entry.name.startsWith(".") && entry.name !== ".env.example")
                        continue;
                    if (SKIP_DIRS.includes(entry.name))
                        continue;
                    const fullPath = join(dir, entry.name);
                    if (entry.isDirectory()) {
                        walk(fullPath, depth + 1);
                    }
                    else if (entry.isFile()) {
                        const rel = fullPath.replace(root + "/", "");
                        files.push(rel);
                    }
                }
            }
            catch { }
        };
        walk(root, 0);
        state.projectFiles = files;
        state.projectType = this.detectProjectType(root, files);
        state.projectPatterns = this.detectPatterns(root, files);
        return {
            success: true,
            message: `${files.length}개 파일 발견 (${state.projectType})`,
            data: { files, projectType: state.projectType },
        };
    }
    save(state) {
        let saved = 0;
        let errors = [];
        for (const change of state.changes) {
            try {
                const fullPath = join(state.projectRoot, change.filepath);
                if (change.type === "delete") {
                    if (existsSync(fullPath))
                        unlinkSync(fullPath);
                }
                else {
                    const dir = dirname(fullPath);
                    if (!existsSync(dir))
                        mkdirSync(dir, { recursive: true });
                    writeFileSync(fullPath, change.content, "utf-8");
                }
                saved++;
            }
            catch (err) {
                errors.push(`${change.filepath}: ${err.message}`);
            }
        }
        return {
            success: errors.length === 0,
            message: `${saved}개 파일 저장 완료${errors.length ? `, ${errors.length}개 실패` : ""}`,
            data: { saved, errors },
        };
    }
    readFile(filepath, root) {
        try {
            const fullPath = join(root, filepath);
            const stat = statSync(fullPath);
            if (stat.size > MAX_FILE_SIZE)
                return `[파일이 너무 큼: ${stat.size} bytes]`;
            return readFileSync(fullPath, "utf-8");
        }
        catch {
            return null;
        }
    }
    detectProjectType(root, files) {
        if (files.includes("package.json"))
            return "node";
        if (files.includes("requirements.txt") || files.includes("pyproject.toml"))
            return "python";
        if (files.includes("Cargo.toml"))
            return "rust";
        if (files.includes("go.mod"))
            return "go";
        if (files.includes("pom.xml") || files.includes("build.gradle"))
            return "java";
        return "unknown";
    }
    detectPatterns(root, files) {
        const patterns = [];
        if (files.some(f => f.includes("test") || f.includes("spec")))
            patterns.push("has-tests");
        if (files.includes(".eslintrc.json") || files.includes(".eslintrc.js"))
            patterns.push("eslint");
        if (files.includes(".prettierrc"))
            patterns.push("prettier");
        if (files.includes("Dockerfile"))
            patterns.push("docker");
        if (files.includes(".github/workflows"))
            patterns.push("ci-cd");
        if (files.some(f => f.endsWith(".tsx") || f.endsWith(".jsx")))
            patterns.push("react");
        return patterns;
    }
}
//# sourceMappingURL=file-manager.js.map