import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "lunch_map_editor";
const lifetime = 7 * 24 * 60 * 60;

function signature(expires: string) {
  return createHmac("sha256", process.env.MAP_EDITOR_PASSWORD || "")
    .update(`map-editor:${expires}`)
    .digest("hex");
}

export function makeEditorCookie() {
  const expires = String(Math.floor(Date.now() / 1000) + lifetime);
  return { value: `${expires}.${signature(expires)}`, maxAge: lifetime, name: cookieName };
}

export async function isEditor() {
  if (!process.env.MAP_EDITOR_PASSWORD) return false;
  const value = (await cookies()).get(cookieName)?.value || "";
  const [expires, received] = value.split(".");
  if (!expires || !received || Number(expires) <= Date.now() / 1000 || !/^\d+$/.test(expires)) return false;
  const expected = Buffer.from(signature(expires), "hex");
  const actual = Buffer.from(received, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const target = new URL(request.url);
    const source = new URL(origin);
    return source.protocol === target.protocol && source.host === target.host;
  } catch {
    return false;
  }
}
