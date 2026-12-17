import { NextResponse } from "next/server";
import { isEditor, sameOrigin } from "../../../lib/map-editor-auth";
import { readPois, writePois } from "../../../lib/community-store";
import { validPoi } from "../../../lib/community-pois";
import { hasBlobConfiguration } from "../../../lib/blob-config";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ pois: await readPois(), configured: hasBlobConfiguration() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Chưa tải được điểm đóng góp." }, { status: 502 });
  }
}

export async function PUT(request: Request) {
  if (!sameOrigin(request) || !(await isEditor())) return NextResponse.json({ error: "Chỉ chủ bản đồ được biên tập." }, { status: 403 });
  if (!hasBlobConfiguration()) return NextResponse.json({ error: "Chưa cấu hình kho dữ liệu." }, { status: 503 });
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("poi" in body) || !validPoi(body.poi)) return NextResponse.json({ error: "Thông tin điểm chưa hợp lệ." }, { status: 400 });
  const submitted = body.poi;
  try {
    const pois = await readPois();
    const index = pois.findIndex((poi) => poi.id === submitted.id);
    const updated = { ...submitted, updatedAt: new Date().toISOString() };
    if (index < 0) pois.push(updated);
    else pois[index] = updated;
    await writePois(pois);
    return NextResponse.json({ pois }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Chưa lưu được. Cậu thử lại nhé." }, { status: 502 });
  }
}
