import { NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function GET() {
  await bootstrap();
  const stats = await assistant.auditStats();
  return NextResponse.json(stats);
}
