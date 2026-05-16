export declare class Spinner {
    private interval;
    private frameIndex;
    private msg;
    start(msg: string): void;
    update(msg: string): void;
    stop(): void;
}
