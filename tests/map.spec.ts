import { expect, test } from "@playwright/test";

test("bản đồ mở trên điện thoại và đưa quán về luồng chọn món", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const worker = await page.request.get("/vendor/maplibre-gl-worker.mjs");
  expect(worker.ok()).toBe(true);
  await page.goto("/ban-do");
  await expect(page.locator(".map-building-marker")).toHaveCount(2, { timeout: 15000 });
  await expect(page.locator(".food-map-fallback")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Trưa nay ghé đâu?" })).toBeVisible();
  await expect(page.getByRole("link", { name: "OpenStreetMap" })).toBeVisible();
  await page.getByRole("button", { name: /Pizza 4P’s/ }).click();
  await expect(page.getByRole("heading", { name: "Pizza 4P’s" })).toBeVisible();
  await page.getByRole("link", { name: /Chọn quán này/ }).click();
  await expect(page.getByText("Cậu thích món nào?")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflow).toBe(false);
});

test("chỉ chủ bản đồ được gọi API biên tập", async ({ request }) => {
  const response = await request.put("/api/map-pois", { data: { poi: {} }, headers: { origin: "http://127.0.0.1:3218" } });
  expect(response.status()).toBe(403);
});

test("chủ bản đồ có thể sửa điểm và nội dung mới hiện trên danh sách", async ({ page }) => {
  const poi = {
    id: "place-one", name: "Quán thử", latitude: 21.016, longitude: 105.783,
    note: "Món nóng", suggestion: "Gọi hai món", review: "", rating: null,
    dishes: "", images: [], updatedAt: "2026-12-17T00:00:00.000Z",
  };
  await page.route("**/api/map-auth", (route) => route.fulfill({ json: { editor: true, available: true } }));
  await page.route("**/api/map-pois", async (route) => {
    if (route.request().method() === "PUT") {
      const updated = route.request().postDataJSON().poi;
      Object.assign(poi, updated);
    }
    await route.fulfill({ json: { pois: [poi], configured: true } });
  });
  await page.goto("/ban-do");
  await page.getByRole("button", { name: /Quán thử/ }).click();
  await page.getByRole("button", { name: /Sửa điểm này/ }).click();
  await page.getByRole("textbox", { name: "Ghi chú ngắn" }).fill("Có mì nóng và rau.");
  await page.getByRole("button", { name: /Lưu và hiện cho mọi người/ }).click();
  await expect(page.getByText("Có mì nóng và rau.")).toBeVisible();
});
