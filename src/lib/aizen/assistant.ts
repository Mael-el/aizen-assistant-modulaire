import { REGISTRY } from "./registry";
import { CONFIG } from "./config";
import { auditLogger } from "./audit/logger";
import { permissionManager } from "./permissions/manager";
import { fileAnalyzer } from "./analysis/file_analyzer";
import { db } from "@/lib/db";
import type { ModelResponse, TaskResult, AnalysisResult, AuditEntry } from "./types";

class Assistant {
  private initialized = false;

  async ensureInit() {
    if (this.initialized) return;
    this.initialized = true;
    auditLogger.log("assistant.start", {
      model: CONFIG.defaultModel,
      policy: CONFIG.permissionPolicy,
      auditLevel: CONFIG.auditLevel,
    });
  }

  async chat(prompt: string, modelName?: string): Promise<ModelResponse> {
    await this.ensureInit();
    const chosen = modelName ?? CONFIG.defaultModel;
    auditLogger.log("chat.send", { promptLen: prompt.length, model: chosen });
    const model = await REGISTRY.instantiateModel(chosen);
    const start = Date.now();
    const resp = await model.generate(prompt);
    const elapsedMs = Date.now() - start;
    auditLogger.log("chat.recv", {
      model: resp.model,
      tokensIn: resp.tokensIn,
      tokensOut: resp.tokensOut,
      elapsedMs,
    });
    await db.chatMessage.create({
      data: {
        model: resp.model,
        prompt,
        response: resp.text,
        tokensIn: resp.tokensIn,
        tokensOut: resp.tokensOut,
        elapsedMs,
      },
    });
    return { ...resp, elapsedMs };
  }

  async runTask(name: string, params: Record<string, unknown>): Promise<TaskResult> {
    await this.ensureInit();
    auditLogger.log("task.start", { name, params });
    const taskInfo = REGISTRY.getTask(name);
    if (!taskInfo) {
      const result: TaskResult = { success: false, output: {}, error: `Tâche inconnue: ${name}`, elapsedMs: 0 };
      auditLogger.log("task.error", { name, error: result.error });
      return result;
    }
    if (taskInfo.requiresPermission) {
      const decision = await permissionManager.check(`task.${name}`);
      if (!decision.allowed) {
        const result: TaskResult = { success: false, output: {}, error: `Permission refusée: ${decision.reason}`, elapsedMs: 0 };
        auditLogger.log("task.denied", { name, reason: decision.reason });
        return result;
      }
    }
    const start = Date.now();
    let result: TaskResult;
    try {
      result = await REGISTRY.runTask(name, params);
    } catch (e) {
      result = { success: false, output: {}, error: (e as Error).message, elapsedMs: Date.now() - start };
    }
    auditLogger.log("task.end", { name, success: result.success, elapsedMs: result.elapsedMs, error: result.error });
    await db.taskRun.create({
      data: {
        task: name,
        params: JSON.stringify(params),
        success: result.success,
        output: JSON.stringify(result.output),
        error: result.error,
        elapsedMs: result.elapsedMs,
      },
    });
    return result;
  }

  listTasks() {
    return REGISTRY.listTasks();
  }

  async analyze(content: string, filename?: string): Promise<AnalysisResult> {
    await this.ensureInit();
    return fileAnalyzer.analyze(content, filename);
  }

  async allow(action: string) { return permissionManager.allow(action); }
  async deny(action: string) { return permissionManager.deny(action); }
  async removePerm(action: string) { return permissionManager.remove(action); }
  async listPermissions() { return permissionManager.listAll(); }

  async history(limit = 20): Promise<AuditEntry[]> {
    return auditLogger.tail(limit);
  }
  async auditStats() {
    return auditLogger.stats();
  }

  async listPlugins() {
    const { pluginManager } = await import("./plugins/manager");
    return pluginManager.list();
  }
}

export const assistant = new Assistant();
