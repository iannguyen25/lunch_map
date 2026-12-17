import { test, expect } from "@playwright/test";
import { POST } from "../app/api/selection/route";

test("API chấp nhận origin từ IP mạng LAN khi Next dùng URL nội bộ", async () => {
  const response = await POST(
    new Request("http://localhost:3000/api/selection", {
      method: "POST",
      headers: {
        host: "172.16.252.225:3000",
        origin: "http://172.16.252.225:3000",
      },
      body: JSON.stringify({ place: "Gardenia", custom: "" }),
    }),
  );
  expect(response.status).toBe(400);
});

for (const width of [320, 390, 1280]) {
  test("Chọn quán và combo ở " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
    await expect(
      page.getByRole("heading", { name: "Cậu thích quán nào?" }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Pizza 4P/ }).click();
    await page.getByRole("button", { name: /Ăn nhẹ nhàng thôi/ }).click();
    await expect(page.locator(".receipt")).toContainText("Mì Ý nghêu");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.reload();
    await expect(page.locator(".receipt")).toContainText("Mì Ý nghêu");
    await page.getByRole("button", { name: "Đổi lựa chọn" }).click();
    await page.getByRole("button", { name: /Mara House/ }).click();
    await expect(
      page.getByRole("button", { name: /Ăn nhiều món một chút/ }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Đến quán rồi chọn cũng được." })
      .click();
    await expect(page.locator(".receipt")).toContainText("Mara House");
    await expect(page.locator(".receipt")).not.toContainText("Mì Ý nghêu");
  });
}
test("Giao chọn và sao chép phiếu", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn giúp tớ đi :))" }).click();
  await expect(page.locator(".receipt")).toContainText(
    "Để tớ chọn quán và món",
  );
  await page.getByRole("button", { name: "Sao chép phiếu" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "Landmark 72",
  );
});
test("Món khác và API chỉ nhận quán trong Landmark", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
  await page.getByRole("button", { name: "Tớ muốn ăn món khác" }).click();
  await page.getByLabel("Cậu thèm món gì?").fill("Món Việt trong Landmark");
  await page.getByRole("button", { name: "Xem phiếu trưa" }).click();
  await expect(page.locator(".receipt")).toContainText(
    "Món Việt trong Landmark",
  );
  const bad = await request.post("/api/selection", {
    data: { place: "Gardenia", custom: "" },
  });
  expect(bad.status()).toBe(400);
  const sameOrigin = await request.post("/api/selection", {
    headers: { Origin: "http://127.0.0.1:3218" },
    data: { place: "Cậu chọn giúp tớ đi", custom: "" },
  });
  expect(sameOrigin.status()).toBe(200);
  expect(await sameOrigin.json()).toEqual({ status: "copy" });
  const crossOrigin = await request.post("/api/selection", {
    headers: { Origin: "https://example.com" },
    data: { place: "Cậu chọn giúp tớ đi", custom: "" },
  });
  expect(crossOrigin.status()).toBe(403);
});
