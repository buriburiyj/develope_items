const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
export class Spinner {
    interval = null;
    frameIndex = 0;
    msg = "";
    start(msg) {
        this.msg = msg;
        this.frameIndex = 0;
        this.interval = setInterval(() => {
            const frame = FRAMES[this.frameIndex % FRAMES.length];
            process.stdout.write(`\r  \x1b[38;2;255;68;68m${frame}\x1b[0m ${this.msg}`);
            this.frameIndex++;
        }, 80);
    }
    update(msg) {
        this.msg = msg;
    }
    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
            process.stdout.write("\r\x1b[K");
        }
    }
}
//# sourceMappingURL=spinner.js.map