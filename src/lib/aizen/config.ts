export interface AizenConfig {
  home: string;
  defaultModel: string;
  permissionPolicy: "open" | "ask" | "strict";
  auditLevel: "info" | "debug" | "verbose";
  apiPort: number;
}

export function loadConfig(): AizenConfig {
  return {
    home: process.env.AIZEN_HOME ?? ".aizen",
    defaultModel: process.env.AIZEN_DEFAULT_MODEL ?? "mock",
    permissionPolicy: (process.env.AIZEN_PERMISSION_POLICY as AizenConfig["permissionPolicy"]) ?? "open",
    auditLevel: (process.env.AIZEN_AUDIT_LEVEL as AizenConfig["auditLevel"]) ?? "info",
    apiPort: Number(process.env.AIZEN_API_PORT ?? 8700),
  };
}

export const CONFIG = loadConfig();
