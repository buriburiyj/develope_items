import { ko } from "./ko.js";

type LocaleData = typeof ko;
let current: LocaleData = ko;

export function setLocale(locale: string): void {
  if (locale === "ko") current = ko;
}

export function t(path: string): string {
  const keys = path.split(".");
  let obj: any = current;
  for (const k of keys) {
    obj = obj?.[k];
    if (obj === undefined) return path;
  }
  return typeof obj === "string" ? obj : path;
}
