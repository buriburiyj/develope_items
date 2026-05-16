const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

export class Spinner {
  private interval: ReturnType<typeof setInterval> | null = null;
  private frameIndex = 0;
  private msg = "";

  start(msg: string): void {
    this.msg = msg;
    this.frameIndex = 0;
    this.interval = setInterval(() => {
      const frame = FRAMES[this.frameIndex % FRAMES.length];
      process.stdout.write(`\r  \x1b[38;2;255;68;68m${frame}\x1b[0m ${this.msg}`);
      this.frameIndex++;
    }, 80);
  }

  update(msg: string): void {
    this.msg = msg;
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      process.stdout.write("\r\x1b[K");
    }
  }
}
