import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { bootstrap } from "@/lib/aizen";

export async function GET(req: NextRequest) {
  await bootstrap();
  const limit = Number(new URL(req.url).searchParams.get("limit") ?? 20);
  const rows = await db.chatMessage.findMany({ orderBy: { id: "desc" }, take: Math.min(100, Math.max(1, limit)) });
  return NextResponse.json({ history: rows.reverse().map((r) => ({ id: r.id, ts: r.ts.toISOString(), model: r.model, prompt: r.prompt, response: r.response, tokensIn: r.tokensIn, tokensOut: r.tokensOut, elapsedMs: r.elapsedMs })) });
}
