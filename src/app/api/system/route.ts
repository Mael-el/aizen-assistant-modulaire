import { NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function GET() {
  await bootstrap();
  const result = await assistant.runTask("env_info", {});
  return NextResponse.json(result);
}
