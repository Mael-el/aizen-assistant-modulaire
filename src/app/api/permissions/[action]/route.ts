import { NextRequest, NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  await bootstrap();
  const { action } = await params;
  await assistant.removePerm(action);
  return NextResponse.json({ ok: true, action });
}
