import { db } from "@/lib/db";
import { CONFIG } from "../config";
import { auditLogger } from "../audit/logger";
import type { PermissionPolicy } from "../types";

export interface PermissionDecision {
  allowed: boolean;
  reason: string;
  policy: PermissionPolicy;
}

export class PermissionManager {
  constructor(private policy: PermissionPolicy = CONFIG.permissionPolicy) {}

  async allow(action: string, source: "user" | "system" = "user") {
    await db.permission.upsert({
      where: { action },
      update: { policy: "allow", source, updatedAt: new Date() },
      create: { action, policy: "allow", source },
    });
    auditLogger.log("perms.allow", { action, source });
  }

  async deny(action: string, source: "user" | "system" = "user") {
    await db.permission.upsert({
      where: { action },
      update: { policy: "deny", source, updatedAt: new Date() },
      create: { action, policy: "deny", source },
    });
    auditLogger.log("perms.deny", { action, source });
  }

  async remove(action: string) {
    await db.permission.delete({ where: { action } }).catch(() => {});
    auditLogger.log("perms.remove", { action });
  }

  async listAll() {
    const rows = await db.permission.findMany({ orderBy: { action: "asc" } });
    return rows.map((r) => ({ action: r.action, policy: r.policy, source: r.source, updatedAt: r.updatedAt }));
  }

  async check(action: string): Promise<PermissionDecision> {
    const row = await db.permission.findUnique({ where: { action } });
    if (row?.policy === "deny") {
      return { allowed: false, reason: `Action '${action}' explicitement interdite`, policy: this.policy };
    }
    if (row?.policy === "allow") {
      return { allowed: true, reason: `Whitelist: '${action}' autorisé`, policy: this.policy };
    }
    if (this.policy === "open") {
      return { allowed: true, reason: `Politique 'open' — autorisé par défaut`, policy: "open" };
    }
    if (this.policy === "ask") {
      return { allowed: true, reason: `Politique 'ask' — autorisé mais devrait demander confirmation`, policy: "ask" };
    }
    return { allowed: false, reason: `Politique 'strict' — action non listée`, policy: "strict" };
  }

  setPolicy(policy: PermissionPolicy) {
    this.policy = policy;
    auditLogger.log("perms.policy", { policy });
  }

  getPolicy(): PermissionPolicy {
    return this.policy;
  }
}

export const permissionManager = new PermissionManager();
