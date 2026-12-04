import { NextResponse } from "next/server";
import { bootstrap, assistant } from "@/lib/aizen";

export async function GET() {
  await bootstrap();
  return NextResponse.json({ tasks: assistant.listTasks() });
}
