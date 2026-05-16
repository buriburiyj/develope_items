export declare class CLI {
    private orchestrator;
    private state;
    private provider;
    private autoApprove;
    private config;
    run(): Promise<void>;
    private interactive;
    private handleSlash;
    private install;
    private uninstall;
}
