import { NextRequest, NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function GET() {
  await bootstrap();
  const perms = await assistant.listPermissions();
  return NextResponse.json({ permissions: perms });
}

export async function POST(req: NextRequest) {
  await bootstrap();
  const body = await req.json();
  if (!body.action || typeof body.action !== "string") return NextResponse.json({ error: "Champ 'action' requis" }, { status: 400 });
  if (body.policy === "allow") await assistant.allow(body.action);
  else if (body.policy === "deny") await assistant.deny(body.action);
  else return NextResponse.json({ error: "Champ 'policy' doit être 'allow' ou 'deny'" }, { status: 400 });
  return NextResponse.json({ ok: true, action: body.action, policy: body.policy });
}
