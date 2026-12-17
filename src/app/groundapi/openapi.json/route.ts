import { openApi } from "@/features/groundapi/spec";

export const dynamic = "force-static";

export function GET() {
  return Response.json(openApi, { headers: { "Access-Control-Allow-Origin": "*" } });
}
