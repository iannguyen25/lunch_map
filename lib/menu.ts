import { menus, type MenuChoice, validChoice } from "./curated";

const locationVerifiedAt = "2026-12-17";
const landmarkLocation = {
  latitude: 21.0172931,
  longitude: 105.7839693,
  building: "Landmark 72",
  locationSource: "https://www.openstreetmap.org/way/1327061631",
  locationVerifiedAt,
};
const palaceLocation = {
  latitude: 21.017833,
  longitude: 105.7836461,
  building: "Landmark Palace",
  locationSource: "https://www.openstreetmap.org/node/12277048849",
  locationVerifiedAt,
};

export const restaurants = [
  {
    name: "Pizza 4P’s",
    photo: "margherita",
    location: "Tầng 1, Landmark 72",
    ...landmarkLocation,
    latitude: 21.017037,
    longitude: 105.7839985,
    floor: "Tầng 1",
    locationSource: "https://www.openstreetmap.org/node/12277048845",
    description:
      "Pizza nóng với phô mai mềm và sốt cà chua chua dịu. Có mì Ý và salad.",
    source: "https://pizza4ps.com/vn/location/928/",
  },
  {
    name: "Big Mama",
    photo: "tok",
    location: "Landmark Palace",
    ...palaceLocation,
    floor: "",
    description:
      "Bánh gạo cay ngọt, cơm phủ trứng mềm và gà rán giòn để gắp chung.",
    source:
      "https://www.foody.vn/ha-noi/hanoi-big-mama-landmark-palace/album-mon-an",
  },
  {
    name: "Manna Bean",
    photo: "tofu-hotpot",
    location: "Tầng 2, Landmark 72",
    ...landmarkLocation,
    floor: "Tầng 2",
    description:
      "Nồi đậu phụ nóng, mềm với tôm và trứng; hoặc cơm trộn rau kiểu Hàn.",
    source: "https://mannabean.com/",
  },
  {
    name: "Yeun Kyung",
    photo: "black-noodles",
    location: "Tầng 2, Landmark 72",
    ...landmarkLocation,
    floor: "Tầng 2",
    description:
      "Mì sốt đậu đen đậm vị, mì hải sản cay và heo chiên sốt chua ngọt.",
    source:
      "https://landmark72.com/retail/retail-tenants?cat=food-and-beverage",
  },
  {
    name: "Mara House",
    photo: "mara-soup",
    location: "B103, tháp B",
    ...palaceLocation,
    floor: "",
    description:
      "Tô lẩu cay tê với thịt, rau, nấm và mì; có thêm heo chiên giòn sốt chua ngọt.",
    source: "https://infocom.vn/cong-ty-tnhh-mara-house-0111174643.html",
  },
  {
    name: "Hoolala Landmark",
    photo: "cheese-chicken",
    location: "Tầng 2, Landmark 72",
    ...landmarkLocation,
    floor: "Tầng 2",
    description:
      "Gà nóng phủ phô mai, hơi cay, hoặc mì Ý sốt cà chua và phô mai mềm.",
    source: "https://yh0616.tistory.com/86",
  },
] as const;
export const other = "Tớ muốn ăn món khác";
export const delegate = "Cậu chọn giúp tớ đi";
export type Lunch = { place: string; custom: string; menu?: MenuChoice };
export const empty: Lunch = { place: "", custom: "" };
export function validDraft(value: unknown): value is Lunch {
  if (!value || typeof value !== "object") return false;
  const d = value as Lunch;
  return (
    ["", other, delegate, ...restaurants.map((r) => r.name)].includes(
      d.place,
    ) &&
    typeof d.custom === "string" &&
    d.custom.length <= 120 &&
    (d.place === other || d.place === delegate
      ? d.menu === undefined
      : validChoice(d.place, d.menu))
  );
}
export function complete(d: Lunch) {
  return !!d.place && (d.place !== other || !!d.custom.trim());
}
export function details(d: Lunch) {
  const restaurant = d.place === other ? d.custom : d.place;
  const menu = menus[d.place];
  let selection = "";
  if (d.place === delegate) selection = "Để tớ chọn quán và món";
  else if (d.menu?.mode === "delegate") selection = "Để tớ chọn món";
  else if (d.menu?.mode === "combo")
    selection = d.menu.ids
      .map((id) => menu?.items.find((i) => i.id === id)?.name)
      .filter(Boolean)
      .join(" + ");
  if (d.menu?.mode === "combo") {
    const combo = [menu?.combo, menu?.light].find(
      (option) =>
        option &&
        option.ids.length === d.menu?.ids.length &&
        option.ids.every((id) => d.menu?.ids.includes(id)),
    );
    if (combo) selection = combo.name + " — " + selection;
  }
  if (d.menu?.mode === "pick")
    selection = d.menu.ids
      .map((id) => menu?.items.find((i) => i.id === id)?.name)
      .filter(Boolean)
      .join(", ");
  return [
    ["Quán / món", restaurant],
    ["Món gợi ý", selection],
    ["Khẩu vị", d.menu?.preference],
  ].filter((row): row is [string, string] => !!row[1]);
}
export function message(d: Lunch) {
  return [
    "Tớ chốt bữa trưa ở Landmark 72 ngày 18.12.2026 nhé :))",
    ...details(d).map(([k, v]) => k + ": " + v),
    "Khoản nợ in tài liệu 50k, thanh toán bằng một bữa trưa!",
  ].join("\n");
}
