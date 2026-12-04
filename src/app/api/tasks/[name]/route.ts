import { NextRequest, NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function POST(req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  await bootstrap();
  const { name } = await params;
  let body: { params?: Record<string, unknown> } = {};
  try { body = await req.json(); } catch { /* body vide autorisé */ }
  try {
    const result = await assistant.runTask(name, body.params ?? {});
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
