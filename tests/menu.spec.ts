import { test, expect } from "@playwright/test";
import { restaurants, validDraft, message } from "../lib/menu";
import { menus } from "../lib/curated";
test("Chỉ các chi nhánh trong khu và combo tương thích", async ({ page }) => {
  expect(restaurants.map((r) => r.name)).toEqual([
    "Pizza 4P’s",
    "Big Mama",
    "Manna Bean",
    "Yeun Kyung",
    "Mara House",
    "Hoolala Landmark",
  ]);
  for (const restaurant of restaurants) {
    const menu = menus[restaurant.name];
    if (menu?.combo)
      expect(
        validDraft({
          place: restaurant.name,
          custom: "",
          menu: { mode: "combo", ids: menu.combo.ids, preference: "" },
        }),
      ).toBe(true);
  }
  expect(validDraft({ place: "Hoolala", custom: "" })).toBe(false);
  expect(validDraft({ place: "I Love Ramen", custom: "" })).toBe(false);
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
  await page.getByRole("button", { name: /Hoolala Landmark/ }).click();
  await page.getByRole("button", { name: /Ăn nhiều món một chút/ }).click();
  await expect(page.locator(".receipt")).toContainText("Gà phủ phô mai");
  expect(
    message({
      place: "Hoolala Landmark",
      custom: "",
      menu: { mode: "delegate", ids: [], preference: "" },
    }),
  ).toContain("Để tớ chọn món");
});

test("Chọn hai vị pizza, ghi lên phiếu và gửi đúng món", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
  await page.getByRole("button", { name: /Pizza 4P/ }).click();
  await page.getByText("Xem món trong thực đơn").click();
  await page.locator(".dish").filter({ hasText: "Pizza ba phô mai" }).click();
  await page.locator(".dish").filter({ hasText: "Pizza bốn loại nấm" }).click();
  await page.getByRole("button", { name: "Xem phiếu trưa" }).click();
  await expect(page.locator(".receipt")).toContainText("Pizza ba phô mai");
  await expect(page.locator(".receipt")).toContainText("Pizza bốn loại nấm");
  const req = page.waitForRequest((r) => r.url().endsWith("/api/selection"));
  await page.getByRole("button", { name: "Chốt và gửi cho tớ" }).click();
  expect((await req).postDataJSON().menu.ids).toEqual(["cheese", "mushroom"]);
});

test("Mara House có ba món đọc từ bảng quầy", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
  await page.getByRole("button", { name: /Mara House/ }).click();
  await page.getByText("Xem món trong thực đơn").click();
  await expect(page.locator(".dish")).toHaveCount(3);
  await expect(
    page.locator(".dish").filter({ hasText: "Lẩu cay tê có nước" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Ăn nhiều món một chút/ }).click();
  await expect(page.locator(".receipt")).toContainText(
    "Heo chiên giòn sốt chua ngọt",
  );
});

test("Yeun Kyung gợi ý hai món chính vừa đủ", async ({ page }) => {
  expect(menus["Yeun Kyung"].combo?.ids).toEqual([
    "black-noodles",
    "seafood-noodles",
  ]);
  expect(menus["Yeun Kyung"].light?.ids).toEqual([
    "black-noodles",
    "yeun-kimchi-rice",
  ]);
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
  await page.getByRole("button", { name: /Yeun Kyung/ }).click();
  await page.getByRole("button", { name: /Ăn nhiều món một chút/ }).click();
  await expect(page.locator(".receipt")).toContainText("Mì sốt đậu đen");
  await expect(page.locator(".receipt")).toContainText("Mì hải sản cay");
  await expect(page.locator(".receipt")).not.toContainText("Heo chiên sốt chua ngọt");
});

test("Big Mama ưu tiên set bánh gạo cho hai", async ({ page }) => {
  expect(menus["Big Mama"].combo?.ids).toEqual(["tok-double"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Chọn bữa trưa" }).click();
  await page.getByRole("button", { name: /Big Mama/ }).click();
  await expect(
    page.getByRole("button", { name: /Ăn nhiều món một chút/ }).locator("img"),
  ).toHaveAttribute("src", /tok\.webp/);
  await page.getByRole("button", { name: /Ăn nhiều món một chút/ }).click();
  await expect(page.locator(".receipt")).toContainText("Set bánh gạo cho hai");
});
