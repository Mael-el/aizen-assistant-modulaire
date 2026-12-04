import { NextRequest, NextResponse } from "next/server";
import { bootstrap, pluginManager } from "@/lib/aizen";

export async function POST(req: NextRequest) {
  await bootstrap();
  const body = await req.json();
  if (!body.name || typeof body.enabled !== "boolean") return NextResponse.json({ error: "Champs 'name' et 'enabled' requis" }, { status: 400 });
  await pluginManager.toggle(body.name, body.enabled);
  return NextResponse.json({ ok: true, name: body.name, enabled: body.enabled });
}
