import { NextResponse } from "next/server";
import { makeEditorCookie, isEditor, sameOrigin } from "../../../lib/map-editor-auth";
import { timingSafeEqual } from "node:crypto";
import { hasBlobConfiguration } from "../../../lib/blob-config";

export async function GET() {
  return NextResponse.json({ editor: await isEditor(), available: !!process.env.MAP_EDITOR_PASSWORD && hasBlobConfiguration() });
}

export async function POST(request: Request) {
  if (!sameOrigin(request) || !process.env.MAP_EDITOR_PASSWORD) return NextResponse.json({ error: "Không thể đăng nhập." }, { status: 403 });
  const body: unknown = await request.json().catch(() => null);
  const submitted = typeof body === "object" && body !== null && "password" in body ? String(body.password) : "";
  const expected = Buffer.from(process.env.MAP_EDITOR_PASSWORD);
  const actual = Buffer.from(submitted);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return NextResponse.json({ error: "Mật khẩu chưa đúng." }, { status: 401 });
  const cookie = makeEditorCookie();
  const response = NextResponse.json({ editor: true });
  response.cookies.set(cookie.name, cookie.value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: cookie.maxAge });
  return response;
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({}, { status: 403 });
  const response = NextResponse.json({ editor: false });
  response.cookies.set("lunch_map_editor", "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
