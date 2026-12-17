import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isEditor, sameOrigin } from "../../../lib/map-editor-auth";
import { hasBlobConfiguration } from "../../../lib/blob-config";

export async function POST(request: Request) {
  if (!sameOrigin(request) || !(await isEditor())) return NextResponse.json({ error: "Chỉ chủ bản đồ được thêm ảnh." }, { status: 403 });
  if (!hasBlobConfiguration()) return NextResponse.json({ error: "Chưa cấu hình kho ảnh." }, { status: 503 });
  const form = await request.formData();
  const image = form.get("image");
  if (!(image instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(image.type) || image.size > 4_000_000) return NextResponse.json({ error: "Chọn ảnh JPG, PNG hoặc WebP dưới 4 MB." }, { status: 400 });
  try {
    const blob = await put(`food-map/photos/${crypto.randomUUID()}.${image.type.split("/")[1]}`, image, { access: "public", addRandomSuffix: false, contentType: image.type });
    return NextResponse.json({ url: blob.url });
  } catch {
    return NextResponse.json({ error: "Chưa tải ảnh lên được." }, { status: 502 });
  }
}
