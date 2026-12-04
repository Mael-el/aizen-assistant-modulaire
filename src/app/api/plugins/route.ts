import { NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function GET() {
  await bootstrap();
  const plugins = await assistant.listPlugins();
  return NextResponse.json({ plugins });
}
