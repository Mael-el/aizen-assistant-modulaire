import { createHash } from "crypto";
import { db } from "@/lib/db";
import type { AuditEntry, AuditLevel } from "../types";

function shortHash(input: string): string {
  return createHash("sha256").update(input).digest("hex").slice(0, 16);
}

export class AuditLogger {
  private lastHash = "";
  private buffer: { level: AuditLevel; action: string; details: Record<string, unknown> }[] = [];
  private flushing: Promise<void> | null = null;

  constructor() {
    this.init().catch((e) => console.error("[audit] init failed:", e));
  }

  private async init() {
    const last = await db.auditLog.findFirst({ orderBy: { id: "desc" } });
    if (last) this.lastHash = last.hash;
  }

  log(action: string, details: Record<string, unknown>, level: AuditLevel = "info") {
    this.buffer.push({ level, action, details });
    void this.flush();
  }

  private async flush() {
    if (this.flushing) return;
    this.flushing = (async () => {
      while (this.buffer.length > 0) {
        const item = this.buffer.shift()!;
        const ts = new Date().toISOString();
        const raw = JSON.stringify({ ts, level: item.level, action: item.action, details: item.details, prevHash: this.lastHash }, ["action", "details", "level", "prevHash", "ts"].sort());
        const hash = shortHash(this.lastHash + raw);
        await db.auditLog.create({
          data: { ts: new Date(ts), level: item.level, action: item.action, details: JSON.stringify(item.details), hash, prevHash: this.lastHash },
        });
        this.lastHash = hash;
      }
    })();
    await this.flushing;
    this.flushing = null;
  }

  async tail(limit = 20): Promise<AuditEntry[]> {
    const rows = await db.auditLog.findMany({ orderBy: { id: "desc" }, take: limit });
    return rows.reverse().map((r) => ({
      id: r.id,
      ts: r.ts.toISOString(),
      level: r.level as AuditLevel,
      action: r.action,
      details: JSON.parse(r.details) as Record<string, unknown>,
      hash: r.hash,
      prevHash: r.prevHash,
    }));
  }

  async stats() {
    const all = await db.auditLog.findMany({ orderBy: { id: "asc" } });
    const byAction: Record<string, number> = {};
    const byLevel: Record<string, number> = {};
    let last24h = 0;
    const cutoff = new Date(Date.now() - 24 * 3600 * 1000);
    let prev = "";
    let integrityOk = true;
    for (const r of all) {
      byAction[r.action] = (byAction[r.action] ?? 0) + 1;
      byLevel[r.level] = (byLevel[r.level] ?? 0) + 1;
      if (r.ts > cutoff) last24h++;
      const raw = JSON.stringify({ ts: r.ts.toISOString(), level: r.level, action: r.action, details: JSON.parse(r.details), prevHash: r.prevHash }, ["action", "details", "level", "prevHash", "ts"].sort());
      const expected = shortHash(prev + raw);
      if (expected !== r.hash) { integrityOk = false; break; }
      prev = r.hash;
    }
    return { total: all.length, byAction, byLevel, last24h, integrityOk };
  }

  async clear() {
    await db.auditLog.deleteMany({});
    this.lastHash = "";
    this.buffer = [];
  }
}

export const auditLogger = new AuditLogger();
