import { test, expect } from "@playwright/test";
for (const width of [320, 390, 1280]) {
  test("Chọn bữa trưa ở chiều rộng " + width, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 844 });
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    async function fits() {
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await fits();
    await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
    await fits();
    await page.getByRole("button", { name: /Sang Landmark/ }).click();
    await fits();
    await page.getByRole("button", { name: /Pizza 4P/ }).click();
    await page.getByText("Tiếp tục", { exact: true }).click();
    await page.getByRole("button", { name: "Cà phê" }).click();
    await page.getByLabel(/Có món gì/).fill("Ít đường nhé");
    await page.getByText("Xem phiếu trưa").click();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Chốt kèo!" }),
    ).toBeVisible();
    await expect(page.locator("dd", { hasText: "Ít đường nhé" })).toBeVisible();
    await fits();
    await page.getByText("Chốt và gửi cho tớ").click();
    await expect(page.getByRole("status")).toContainText("sao chép");
    await page.getByText("Sao chép phiếu", { exact: true }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
      "Pizza 4P’s",
    );
    await page.getByText("Đổi lựa chọn").click();
    await page.getByRole("button", { name: /Delivery/ }).click();
    await page.getByRole("button", { name: "Tớ muốn ăn món khác" }).click();
    await page.getByLabel("Cậu thèm món gì?").fill("Bún chả");
    await page.getByText("Tiếp tục", { exact: true }).click();
    await page.getByRole("button", { name: "Bỏ qua" }).click();
    await expect(page.locator("dd", { hasText: "Bún chả" })).toBeVisible();
    await expect(page.locator("dd", { hasText: "Ít đường nhé" })).toHaveCount(
      0,
    );
  });
}

test("Ủy quyền chọn món, xác nhận một lần và nhớ phiếu đã gửi", async ({page}) => {
  let calls = 0
  await page.route("**/api/selection", async route => {
    calls++
    await route.fulfill({json: {status: "sent"}})
  })
  await page.goto("/")
  await page.getByRole("button", {name:"Chọn bữa trưa"}).click()
  await page.getByRole("button", {name:/Order & Pick Up/}).click()
  await page.getByRole("button", {name:"Cậu chọn đi"}).click()
  await page.getByRole("button", {name:"Tiếp tục"}).click()
  await page.getByRole("button", {name:"Bỏ qua"}).click()
  expect(calls).toBe(0)
  await page.getByRole("button", {name:"Chốt và gửi cho tớ"}).click()
  await expect(page.getByRole("button", {name:"Đã gửi phiếu"})).toBeDisabled()
  await page.reload()
  await expect(page.getByRole("button", {name:"Đã gửi phiếu"})).toBeDisabled()
  expect(calls).toBe(1)
})
