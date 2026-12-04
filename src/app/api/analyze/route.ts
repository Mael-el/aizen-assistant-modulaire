import { NextRequest, NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function POST(req: NextRequest) {
  await bootstrap();
  let body: { content?: string; filename?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON invalide" }, { status: 400 }); }
  if (!body.content || typeof body.content !== "string") return NextResponse.json({ error: "Champ 'content' requis" }, { status: 400 });
  const result = await assistant.analyze(body.content, body.filename);
  return NextResponse.json(result);
}
