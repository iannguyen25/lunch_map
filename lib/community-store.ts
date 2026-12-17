import { list, put } from "@vercel/blob";
import { type CommunityPoi, validPoi } from "./community-pois";
import { hasBlobConfiguration } from "./blob-config";

export async function readPois(): Promise<CommunityPoi[]> {
  if (!hasBlobConfiguration()) return [];
  let cursor: string | undefined;
  let latest: Awaited<ReturnType<typeof list>>["blobs"][number] | undefined;
  do {
    const page = await list({ prefix: "food-map/pois-", limit: 1000, cursor });
    if (page.blobs.length) latest = page.blobs[page.blobs.length - 1];
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  if (!latest) return [];
  const response = await fetch(latest.url, { cache: "no-store" });
  if (!response.ok) throw new Error("Không đọc được dữ liệu bản đồ.");
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(validPoi)) throw new Error("Dữ liệu bản đồ không hợp lệ.");
  return data;
}

export async function writePois(pois: CommunityPoi[]) {
  const pathname = `food-map/pois-${new Date().toISOString()}-${crypto.randomUUID()}.json`;
  await put(pathname, JSON.stringify(pois), {
    access: "public",
    addRandomSuffix: false,
    contentType: "application/json",
  });
}
