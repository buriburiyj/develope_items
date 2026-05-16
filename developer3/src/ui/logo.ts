import { C } from "./theme.js";

const LOGO_CLEAN = `
  ╔═╗ ╦ ╦╔╦╗╔═╗  ╔═╗╦  ╔═╗╦ ╦
  ╠═╣ ║ ║ ║ ║ ║  ║  ║  ╠═╣║║║
  ╩ ╩ ╚═╝ ╩ ╚═╝  ╚═╝╩═╝╩ ╩╚╩╝
     { } Autonomous Coding Agent`;

const LOGO_BLOCK = `
  █████╗ ██╗   ██╗████████╗ ██████╗  ██████╗██╗      █████╗ ██╗    ██╗
 ██╔══██╗██║   ██║╚══██╔══╝██╔═══██╗██╔════╝██║     ██╔══██╗██║    ██║
 ███████║██║   ██║   ██║   ██║   ██║██║     ██║     ███████║██║ █╗ ██║
 ██╔══██║██║   ██║   ██║   ██║   ██║██║     ██║     ██╔══██║██║███╗██║
 ██║  ██║╚██████╔╝   ██║   ╚██████╔╝╚██████╗███████╗██║  ██║╚███╔███╔╝
 ╚═╝  ╚═╝ ╚═════╝    ╚═╝    ╚═════╝  ╚═════╝╚══════╝╚═╝  ╚═╝ ╚══╝╚══╝
            { } Autonomous Coding Agent v1.0.0`;

export function getLogo(style: "clean" | "block"): string {
  const logo = style === "block" ? LOGO_BLOCK : LOGO_CLEAN;
  return `${C.brand}${C.bold}${logo}${C.reset}`;
}

export type LogoStyle = "clean" | "block";
