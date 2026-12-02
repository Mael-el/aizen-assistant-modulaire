import { db } from "@/lib/db";
import { REGISTRY } from "../registry";
import { auditLogger } from "../audit/logger";
import type { PluginManifest } from "../types";

const BUILTIN_PLUGINS: PluginManifest[] = [
  { name: "core_models", version: "1.0.0", models: ["mock", "zai"], tasks: [], source: "builtin", enabled: true },
  { name: "core_tasks", version: "1.0.0", models: [], tasks: ["summarize", "extract_keywords", "classify", "translate", "csv_stats", "env_info", "word_frequency", "hash"], source: "builtin", enabled: true },
  { name: "echo_demo", version: "0.1.0", models: [], tasks: [], source: "builtin", enabled: true },
];

export class PluginManager {
  async syncBuiltin() {
    for (const p of BUILTIN_PLUGINS) {
      await db.plugin.upsert({
        where: { name: p.name },
        update: { version: p.version, models: JSON.stringify(p.models), tasks: JSON.stringify(p.tasks), source: p.source },
        create: { name: p.name, version: p.version, enabled: p.enabled, models: JSON.stringify(p.models), tasks: JSON.stringify(p.tasks), source: p.source },
      });
      REGISTRY.registerPlugin(p);
    }
    auditLogger.log("plugins.sync", { count: BUILTIN_PLUGINS.length });
  }

  async list() {
    const rows = await db.plugin.findMany({ orderBy: { name: "asc" } });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      version: r.version,
      models: JSON.parse(r.models) as string[],
      tasks: JSON.parse(r.tasks) as string[],
      source: r.source as "builtin" | "external",
      enabled: r.enabled,
    }));
  }

  async toggle(name: string, enabled: boolean) {
    await db.plugin.update({ where: { name }, data: { enabled } });
    auditLogger.log("plugins.toggle", { name, enabled });
  }
}

export const pluginManager = new PluginManager();
