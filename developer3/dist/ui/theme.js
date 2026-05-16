const hour = new Date().getHours();
const isDayTime = hour >= 6 && hour < 18;
export const C = isDayTime
    ? {
        reset: "\x1b[0m",
        bold: "\x1b[1m",
        dim: "\x1b[2m",
        red: "\x1b[31m",
        green: "\x1b[32m",
        yellow: "\x1b[33m",
        blue: "\x1b[34m",
        cyan: "\x1b[36m",
        gray: "\x1b[90m",
        white: "\x1b[37m",
        bgRed: "\x1b[41m",
        bgGreen: "\x1b[42m",
        brand: "\x1b[31m",
    }
    : {
        reset: "\x1b[0m",
        bold: "\x1b[1m",
        dim: "\x1b[2m",
        red: "\x1b[38;2;255;68;68m",
        green: "\x1b[38;2;0;204;102m",
        yellow: "\x1b[38;2;255;170;0m",
        blue: "\x1b[38;2;102;187;255m",
        cyan: "\x1b[38;2;0;255;255m",
        gray: "\x1b[90m",
        white: "\x1b[97m",
        bgRed: "\x1b[48;2;255;68;68m",
        bgGreen: "\x1b[48;2;0;204;102m",
        brand: "\x1b[38;2;255;68;68m",
    };
export const ICONS = {
    success: "✓",
    error: "✗",
    warning: "⚠",
    info: "●",
    arrow: "→",
    agent: "◉",
    pending: "○",
    blocked: "⊘",
};
//# sourceMappingURL=theme.js.map