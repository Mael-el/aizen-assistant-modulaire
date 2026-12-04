import { NextResponse } from "next/server";
import { bootstrap, CONFIG } from "@/lib/aizen";

export async function GET() {
  await bootstrap();
  return NextResponse.json({
    name: "AIZEN",
    version: "1.0.0",
    status: "ok",
    timestamp: new Date().toISOString(),
    config: { defaultModel: CONFIG.defaultModel, permissionPolicy: CONFIG.permissionPolicy, auditLevel: CONFIG.auditLevel },
    endpoints: ["GET /api","GET /api/models","POST /api/chat","GET /api/tasks","POST /api/tasks/:name","POST /api/analyze","GET /api/permissions","POST /api/permissions","DELETE /api/permissions/:action","GET /api/audit","GET /api/audit/stats","GET /api/history","GET /api/plugins","POST /api/plugins/toggle","GET /api/system"],
  });
}
