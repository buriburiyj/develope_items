import { mkdirSync, writeFileSync } from "fs";
import { homedir } from "os";
import { join } from "path";
import type { LogEntry } from "./state.js";

const LOG_DIR = join(homedir(), ".autoclaw", "logs");

export function saveLogs(logs: LogEntry[]): void {
  try {
    mkdirSync(LOG_DIR, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filepath = join(LOG_DIR, `${timestamp}.json`);
    writeFileSync(filepath, JSON.stringify(logs, null, 2), "utf-8");
  } catch {
    // 로그 저장 실패해도 무시
  }
}
