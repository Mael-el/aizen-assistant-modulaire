export type PermissionPolicy = "open" | "ask" | "strict";
export type AuditLevel = "info" | "debug" | "verbose";

export interface ModelResponse {
  text: string;
  model: string;
  tokensIn: number;
  tokensOut: number;
  elapsedMs: number;
  meta?: Record<string, unknown>;
}

export interface TaskResult {
  success: boolean;
  output: Record<string, unknown>;
  error?: string;
  elapsedMs: number;
}

export interface AnalysisResult {
  path: string;
  type: "text" | "csv" | "json" | "code" | "binary" | "directory" | "empty" | "unknown";
  size: number;
  summary: string;
  details: Record<string, unknown>;
  hash: string;
}

export interface AuditEntry {
  id?: number;
  ts: string;
  level: AuditLevel;
  action: string;
  details: Record<string, unknown>;
  hash: string;
  prevHash: string;
}

export interface PluginManifest {
  name: string;
  version: string;
  models?: string[];
  tasks?: string[];
  source: "builtin" | "external";
  enabled: boolean;
}

export interface ModelInfo {
  name: string;
  displayName: string;
  description: string;
  provider: string;
  online: boolean;
  capabilities: string[];
}

export interface TaskInfo {
  name: string;
  description: string;
  params: { name: string; type: "string" | "number" | "boolean"; required: boolean; description: string }[];
  requiresPermission: boolean;
  category: "text" | "data" | "system" | "file";
}
