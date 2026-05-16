import { ko } from "./ko.js";
let current = ko;
export function setLocale(locale) {
    if (locale === "ko")
        current = ko;
}
export function t(path) {
    const keys = path.split(".");
    let obj = current;
    for (const k of keys) {
        obj = obj?.[k];
        if (obj === undefined)
            return path;
    }
    return typeof obj === "string" ? obj : path;
}
//# sourceMappingURL=index.js.map