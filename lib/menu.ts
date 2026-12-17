export const methods = [
  ["landmark", "Sang Landmark", "Gần thôi, đỡ phải đi xa."],
  ["around", "Quanh quanh Mỹ Đình", "Ra ngoài đổi gió một chút."],
  ["pickup", "Order & Pick Up", "Đặt trước, tớ qua lấy."],
  ["delivery", "Delivery", "Trời lạnh, ngồi yên đợi đồ ăn tới."],
] as const;
export const extras = [
  "Trà sữa / Trà trái cây",
  "Cà phê",
  "Một chút đồ ngọt",
  "Ăn trưa thôi là đủ rồi",
];
export const titles = [
  "Trưa mai ăn gì nhỉ?",
  "Mai mình ăn ở đâu?",
  "Cậu muốn ăn món gì?",
  "Có cần thêm gì không?",
  "Chốt kèo!",
];
type Place = {
  name: string;
  photo: string;
  description: string;
  tags: string;
  sources: Record<string, string>;
};
export const places: Place[] = [
  {
    name: "Pizza 4P’s",
    photo: "pizza",
    description: "Pizza nửa nọ nửa kia, mì Ý hoặc chút salad ăn kèm.",
    tags: "Pizza · Mì Ý",
    sources: {
      landmark: "https://pizza4ps.com/vn/location/928/",
      delivery: "https://shopeefood.vn/ha-noi/pizza-4p-s-landmark-72",
    },
  },
  {
    name: "Big Mama",
    photo: "chicken",
    description: "Bánh gạo cay, gà rán và cơm cuộn cho một bữa trưa kiểu Hàn.",
    tags: "Món Hàn · Gà rán",
    sources: { landmark: "https://rakurakuvietnam.com/blog/view/401" },
  },
  {
    name: "Mara House",
    photo: "soup",
    description: "Malatang nóng hổi hoặc mala trộn cay, tự chọn đồ ăn kèm.",
    tags: "Món Hoa · Cay",
    sources: {},
  },
  {
    name: "Nangnambueok",
    photo: "rice",
    description: "Một căn bếp Hàn để hai đứa khám phá món mới.",
    tags: "Món Hàn · Đổi vị",
    sources: {},
  },
  {
    name: "Hoolala",
    photo: "chicken",
    description: "Một phần gà kiểu Hàn để chia nhau.",
    tags: "Gà · Ăn chung",
    sources: {},
  },
  {
    name: "Gardenia",
    photo: "korean",
    description: "Cơm cuộn, bánh gạo hay gà rán đều dễ chia phần.",
    tags: "Món Hàn · Ăn chung",
    sources: {},
  },
];
export const other = "Tớ muốn ăn món khác",
  delegate = "Cậu chọn đi";
export type Lunch = {
  method: string;
  place: string;
  custom: string;
  extras: string[];
  note: string;
};
export const empty: Lunch = {
  method: "",
  place: "",
  custom: "",
  extras: [],
  note: "",
};
export function validDraft(x: unknown): x is Lunch {
  if (!x || typeof x !== "object") return false;
  const d = x as Lunch;
  return (
    (d.method === "" || methods.some((m) => m[0] === d.method)) &&
    ["", other, delegate, ...places.map((p) => p.name)].includes(d.place) &&
    typeof d.custom === "string" &&
    d.custom.length <= 120 &&
    typeof d.note === "string" &&
    d.note.length <= 400 &&
    Array.isArray(d.extras) &&
    d.extras.every((e) => extras.includes(e)) &&
    new Set(d.extras).size === d.extras.length &&
    !(d.extras.includes(extras[3]) && d.extras.length > 1)
  );
}
export function complete(d: Lunch) {
  return !!(d.method && d.place && (d.place !== other || d.custom.trim()));
}
export function details(d: Lunch) {
  return [
    ["Cách ăn", methods.find((m) => m[0] === d.method)?.[1]],
    ["Quán / món", d.place === other ? d.custom : d.place],
    ["Thêm chút", d.extras.join(", ")],
    ["Lời nhắn", d.note],
  ].filter((row) => row[1]);
}
export function message(d: Lunch) {
  return [
    "Tớ chốt bữa trưa 18.12.2026 nhé :))",
    ...details(d).map(([k, v]) => k + ": " + v),
    "Khoản nợ in tài liệu 50k, thanh toán bằng một bữa trưa!",
  ].join("\n");
}
