export const BLOCKED_COMMANDS = [
  /rm\s+(-rf|-fr)\s+\/\s*$/,
  /mkfs\./,
  /dd\s+if=.*of=\/dev\//,
  /:(){ :\|:& };:/,
  /chmod\s+-R\s+777\s+\//,
  /shutdown/,
  /reboot/,
  /init\s+0/,
  /halt/,
];

export const DANGER_COMMANDS = [
  /rm\s+(-rf|-fr)/,
  /sudo\s+/,
  /chmod\s+/,
  /chown\s+/,
  /mv\s+.*\//,
  /cp\s+.*--force/,
  /git\s+push\s+--force/,
  /git\s+reset\s+--hard/,
  /drop\s+database/i,
  /drop\s+table/i,
  /truncate/i,
  /npm\s+publish/,
  /curl\s+.*\|\s*sh/,
  /wget\s+.*\|\s*sh/,
];

export const CAUTION_COMMANDS = [
  /npm\s+install/,
  /pip\s+install/,
  /brew\s+install/,
  /git\s+commit/,
  /git\s+push/,
  /git\s+merge/,
  /git\s+checkout/,
  /rm\s+/,
  /mv\s+/,
];

export const SYSTEM_PATHS = [
  "/etc/",
  "/usr/",
  "/bin/",
  "/sbin/",
  "/var/",
  "/System/",
  "/Library/",
  "/boot/",
];

export const SENSITIVE_FILES = [
  ".env",
  ".env.local",
  ".env.production",
  "id_rsa",
  "id_ed25519",
  ".ssh/",
  ".aws/",
  ".npmrc",
  ".gitconfig",
  "credentials",
  "secrets",
  "password",
  "token",
];
