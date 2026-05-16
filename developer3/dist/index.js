#!/usr/bin/env node
import { CLI } from "./cli.js";
const cli = new CLI();
cli.run().catch((err) => {
    console.error("\n  \x1b[38;2;255;68;68m" + err.message + "\x1b[0m\n");
    process.exit(1);
});
//# sourceMappingURL=index.js.map