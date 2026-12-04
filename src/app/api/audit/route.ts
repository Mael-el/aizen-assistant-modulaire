import { NextRequest, NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function GET(req: NextRequest) {
  await bootstrap();
  const limit = Number(new URL(req.url).searchParams.get("limit") ?? 20);
  const history = await assistant.history(Math.min(100, Math.max(1, limit)));
  return NextResponse.json({ history });
}
