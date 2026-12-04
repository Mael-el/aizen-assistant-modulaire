import { NextResponse } from "next/server";
import { bootstrap, REGISTRY } from "@/lib/aizen";

export async function GET() {
  await bootstrap();
  return NextResponse.json({ models: REGISTRY.listModels() });
}
