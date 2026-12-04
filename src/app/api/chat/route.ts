import { NextRequest, NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function POST(req: NextRequest) {
  await bootstrap();
  let body: { prompt?: string; model?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "JSON invalide" }, { status: 400 }); }
  if (!body.prompt || typeof body.prompt !== "string") return NextResponse.json({ error: "Champ 'prompt' requis" }, { status: 400 });
  try {
    const resp = await assistant.chat(body.prompt, body.model);
    return NextResponse.json(resp);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
