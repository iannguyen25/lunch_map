export type Evidence = "verified" | "historical" | "unverified";
type Category =
  "Vị pizza" | "Món chính" | "Món chia nhau" | "Món ăn kèm" | "Tráng miệng";
type Item = {
  id: string;
  name: string;
  original: string;
  description: string;
  category: Category;
  priceVnd?: number;
  image: string;
  source?: string;
  evidence?: Evidence;
  spice?: string;
  sharing: "gợi ý chia nhau" | "chưa rõ";
};
type Menu = {
  id: string;
  source: string;
  checked: string;
  status: Evidence;
  items: Item[];
  light?: { name: string; ids: string[] };
  combo?: { name: string; ids: string[] };
};
const checked = "2026-12-17";
const capichi = "https://www.order.capichiapp.com/";
const yeunMaps =
  "https://www.google.com/maps/search/?api=1&query=Yeun+Kyung+Keangnam+Landmark+72";
function dish(
  id: string,
  name: string,
  original: string,
  description: string,
  category: Category,
  priceVnd?: number,
  spice?: string,
): Item {
  return {
    id,
    name,
    image: "/dishes/" + id + ".webp",
    original,
    description,
    category,
    priceVnd,
    spice,
    sharing:
      category === "Món chia nhau" || category === "Vị pizza"
        ? "gợi ý chia nhau"
        : "chưa rõ",
  };
}
function yeunPhoto(item: Item): Item {
  return { ...item, source: yeunMaps, evidence: "historical" };
}
export const menus: Record<string, Menu> = {
  "Pizza 4P’s": {
    id: "4ps-landmark",
    checked,
    status: "verified",
    source: "https://pizza4ps.com/vn/menu/",
    items: [
      dish(
        "margherita",
        "Pizza cà chua phô mai",
        "Margherita Pizza",
        "Cầm một miếng bánh nóng, cắn qua phô mai mềm và sốt cà chua chua dịu.",
        "Vị pizza",
      ),
      dish(
        "cheese",
        "Pizza ba phô mai",
        "3 Cheese Pizza",
        "Ba loại phô mai tan trên đế bánh; bẻ một miếng ăn khi còn nóng cho rõ vị béo.",
        "Vị pizza",
      ),
      dish(
        "mushroom",
        "Pizza bốn loại nấm",
        "4 Mushroom",
        "Nấm mềm, thơm trên đế bánh nướng. Hai đứa có thể chia từng miếng.",
        "Vị pizza",
      ),
      dish(
        "clam",
        "Mì Ý nghêu",
        "Clam Spaghetti",
        "Cuốn sợi mì dài bằng nĩa, ăn cùng thịt nghêu mềm có vị ngọt nhẹ.",
        "Món chính",
      ),
      dish(
        "greens",
        "Salad rau xanh",
        "Green Salad with Honey Mustard dressing",
        "Rau giòn trộn sốt mù tạt mật ong, ngọt nhẹ và hơi nồng, hợp ăn xen giữa các miếng pizza.",
        "Món ăn kèm",
      ),
      dish(
        "burrata-parma",
        "Pizza phô mai burrata và thịt nguội",
        "Burrata Parma Ham Pizza",
        "Phô mai mềm béo với thịt nguội mặn nhẹ trên đế bánh nóng.",
        "Vị pizza",
        298000,
      ),
      dish(
        "soy-beef",
        "Pizza bò sốt tỏi đậu nành",
        "Soy Garlic Beef Pizza",
        "Thịt bò trên bánh nóng, sốt tỏi đậu nành đậm vị.",
        "Vị pizza",
        284000,
      ),
      dish(
        "crab-pasta",
        "Mì Ý cua sốt cà chua kem",
        "Crab Tomato Cream Spaghetti with Ricotta Cheese",
        "Mì Ý với cua, cà chua chua dịu và sốt kem béo.",
        "Món chính",
        258000,
      ),
      dish(
        "lasagna",
        "Mì Ý đút lò phô mai",
        "Baked Lasagna with House-made Mozzarella",
        "Lớp mì mềm nướng cùng sốt và phô mai tan chảy.",
        "Món chính",
        198000,
      ),
      dish(
        "tiramisu",
        "Bánh tiramisu",
        "4P's Creamy Tiramisu with House-made Mascarpone",
        "Bánh mềm mịn vị cà phê và kem phô mai, dùng sau bữa trưa.",
        "Tráng miệng",
        99000,
      ),
    ],
    // Các món thêm từ thực đơn chính thức. Ảnh chỉ minh họa món cùng loại.
    light: { name: "Ăn nhẹ nhàng thôi", ids: ["clam", "greens"] },
    combo: { name: "Một bánh, một đĩa rau", ids: ["margherita", "greens"] },
  },
  "Hoolala Landmark": {
    id: "hoolala-landmark",
    checked,
    status: "verified",
    source: "https://yh0616.tistory.com/86",
    items: [
      dish(
        "cheese-chicken",
        "Gà phủ phô mai",
        "폭설치즈바베큐",
        "Gà rút xương ăn nóng với phô mai tan, rau và vị cay rõ.",
        "Món chia nhau",
        undefined,
        "Cay",
      ),
      {
        ...dish(
          "crab-spaghetti",
          "Mì cua sốt kem",
          "Mì cua sốt kem",
          "Cuốn mì Ý với thịt cua và sốt kem béo, ăn khi còn nóng.",
          "Món chính",
          200000,
        ),
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=951927209964268",
      },
      dish(
        "fried-chicken",
        "Gà rán không xương",
        "Gà rán không xương",
        "Miếng gà chiên có vỏ giòn, tiện gắp chung.",
        "Món chia nhau",
      ),
      dish(
        "dakgalbi",
        "Gà xào bắp cải",
        "Dakgalbi",
        "Gà xào nóng với bắp cải; vị sốt hỏi quán trước khi gọi.",
        "Món chia nhau",
      ),
      {
        ...dish(
          "mango-salad",
          "Salad xoài",
          "Salad xoài",
          "Xoài và rau giòn, vị chua ngọt để ăn xen món gà.",
          "Món ăn kèm",
          160000,
        ),
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=951927189964270",
      },
      {
        ...dish(
          "sweet-potato-pizza",
          "Pizza khoai lang",
          "고구마 피자",
          "Bánh đế mỏng có khoai lang ngọt bùi và phô mai béo, cắt miếng để chia.",
          "Món chia nhau",
          270000,
        ),
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=951927149964274",
      },
      {
        ...dish(
          "shanghai-crab",
          "Mì cua Thượng Hải cay nhẹ",
          "상하이 게살 파스타",
          "Mì Ý với cua và sốt đỏ cay nhẹ, ăn nóng bằng nĩa.",
          "Món chính",
          230000,
          "Cay nhẹ",
        ),
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=951927209964268",
      },
      {
        ...dish(
          "crab-risotto",
          "Cơm cua sốt kem",
          "게살 크림 리조또",
          "Cơm nấu mềm với cua và sốt kem béo, xúc từng thìa ăn nóng.",
          "Món chính",
          200000,
        ),
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=951927189964270",
      },
      {
        ...dish(
          "rose-shrimp",
          "Mì tôm sốt hồng",
          "로제 왕새우 파스타",
          "Mì Ý với tôm và sốt hồng béo nhẹ, cuốn từng nĩa.",
          "Món chính",
          220000,
        ),
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=951927209964268",
      },
      dish(
        "mozzarella-pasta",
        "Mì Ý phô mai",
        "모짜렐라 파스타",
        "Cuốn sợi mì với sốt cà chua, rau và phô mai mềm.",
        "Món chính",
      ),
    ],
    combo: { name: "Gà phủ phô mai để chia", ids: ["cheese-chicken"] },
    light: {
      name: "Mì cua và salad xoài",
      ids: ["crab-spaghetti", "mango-salad"],
    },
  },
  "Big Mama": {
    id: "big-mama-palace",
    checked,
    status: "verified",
    source: "https://yh0616.tistory.com/84",
    items: [
      dish(
        "udon",
        "Mì sợi to chả cá",
        "어묵우동",
        "Mì sợi to mềm dai, ăn nóng với nước dùng và lát chả cá.",
        "Món chính",
      ),
      dish(
        "kimchi",
        "Cơm rang kim chi",
        "김치볶음밥",
        "Cơm rang với cải muối kiểu Hàn, hơi chua cay. Xúc từng thìa khi còn nóng.",
        "Món chính",
      ),
      dish(
        "omelet",
        "Cơm trứng cuộn",
        "오므라이스",
        "Lớp trứng mềm phủ lên cơm nóng. Xắn một thìa để ăn cả cơm lẫn trứng.",
        "Món chính",
      ),
      {
        ...dish(
          "big-fried-chicken",
          "Gà rán truyền thống",
          "후라이드 치킨",
          "Gà chiên vỏ giòn, ăn nóng và gắp chung.",
          "Món chia nhau",
        ),
        source:
          "https://www.foody.vn/ha-noi/hanoi-big-mama-landmark-palace/album-mon-an",
      },
      {
        ...dish(
          "big-kimbap",
          "Cơm cuộn",
          "김밥",
          "Cơm và nhân cuộn rong biển, cắt khoanh vừa ăn.",
          "Món chia nhau",
        ),
        source:
          "https://www.foody.vn/ha-noi/hanoi-big-mama-landmark-palace/album-mon-an",
      },
      {
        ...dish(
          "big-cutlet",
          "Heo chiên xù",
          "돈까스 정식",
          "Thịt heo bọc bột xù, ngoài giòn trong mềm, ăn cùng cơm.",
          "Món chính",
        ),
        source:
          "https://www.foody.vn/ha-noi/hanoi-big-mama-landmark-palace/album-mon-an",
      },
      dish(
        "tok",
        "Bánh gạo cay",
        "떡볶이",
        "Miếng bánh gạo mềm dai, áo sốt đỏ cay ngọt. Gắp từng miếng để chia nhau.",
        "Món chia nhau",
      ),
      {
        ...dish(
          "tok-double",
          "Set bánh gạo cho hai",
          "Tteokbokki Double Set",
          "Bánh gạo sốt cay ngọt, đồ chiên giòn, chả cá và cơm cuộn nhỏ để hai người gắp chung.",
          "Món chia nhau",
          300000,
          "Cay",
        ),
        image: "/dishes/tok.webp",
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=122197474892434294",
      },
      {
        ...dish(
          "big-honey-chicken",
          "Gà rán tỏi mật ong",
          "Honey Garlic Chicken",
          "Gà chiên giòn áo sốt tỏi mật ong ngọt mặn, đặt giữa bàn để gắp chung.",
          "Món chia nhau",
        ),
        image: "/dishes/honey.webp",
        evidence: "historical",
        source: "https://www.facebook.com/photo.php?fbid=122197474934434294",
      },
    ],
    light: { name: "Ăn nhẹ nhàng thôi", ids: ["udon", "omelet"] },
    combo: { name: "Set bánh gạo cho hai", ids: ["tok-double"] },
  },
  "Manna Bean": {
    id: "manna-landmark",
    checked,
    status: "historical",
    source:
      "https://www.foody.vn/ha-noi/tofu-hotpot-mana-bean-keangnam-landmark/album-mon-an",
    items: [
      dish(
        "tofu-hotpot",
        "Lẩu đậu phụ cay",
        "순두부 전골",
        "Đậu phụ non, tôm và trứng trong nồi nước nóng hơi cay; ăn cùng cơm.",
        "Món chia nhau",
      ),
      dish(
        "manna-rice",
        "Cơm trộn",
        "비빔밥",
        "Cơm nóng trộn rau và sốt; vị cụ thể hỏi quán.",
        "Món chính",
      ),
      dish(
        "manna-beef",
        "Lẩu bò nấm",
        "버섯 소고기 전골",
        "Bò và nấm mềm trong nước lẩu nóng; hai người cùng gắp.",
        "Món chia nhau",
      ),
    ],
    combo: { name: "Nồi lẩu đậu phụ cho hai người", ids: ["tofu-hotpot"] },
    light: { name: "Hai bát cơm trộn", ids: ["manna-rice"] },
  },
  "Yeun Kyung": {
    id: "yeun-kyung-landmark",
    checked,
    status: "verified",
    source:
      "https://vietnamnews.vn/sunday/restaurant-review/1688445/a-blend-of-chinese-and-korean-flavours.html",
    items: [
      yeunPhoto(dish(
        "black-noodles",
        "Mì sốt đậu đen",
        "Jajangmyeon",
        "Mì dai trộn sốt đậu đen sánh, vị đậm và hơi ngọt.",
        "Món chính",
        150000,
      )),
      yeunPhoto(dish(
        "seafood-noodles",
        "Mì hải sản cay",
        "Jjamppong",
        "Mì nóng trong nước dùng hải sản cay, có vị ngọt của tôm mực.",
        "Món chính",
        180000,
        "Cay",
      )),
      yeunPhoto({ ...dish(
        "yeun-kimchi-rice",
        "Cơm rang kim chi",
        "Kimchi fried rice",
        "Cơm rang nóng với kim chi chua cay nhẹ, ăn cùng trứng; dễ chia để đổi vị.",
        "Món chính",
        170000,
      ), image: "/dishes/kimchi.webp" }),
      dish(
        "oyster-noodles",
        "Mì hải sản và hàu",
        "Guljjamppong",
        "Mì nước nóng với hải sản và hàu mềm; hỏi quán mức cay.",
        "Món chính",
      ),
      dish(
        "sweet-sour-pork",
        "Heo chiên sốt chua ngọt",
        "Tangsuyuk",
        "Miếng heo chiên giòn ăn cùng sốt chua ngọt, đặt giữa bàn để gắp chung.",
        "Món chia nhau",
      ),
      dish(
        "ginseng-chicken",
        "Gà hầm nhân sâm",
        "Samgyetang",
        "Gà mềm trong nồi canh nóng với gạo nếp và nhân sâm, vị thanh.",
        "Món chính",
      ),
      dish(
        "mandu",
        "Bánh xếp Hàn Quốc",
        "Mandu",
        "Bánh bột mỏng bọc nhân mặn, gắp từng chiếc để chia nhau.",
        "Món ăn kèm",
      ),
      dish(
        "bone-soup",
        "Canh xương hầm",
        "Backbone soup",
        "Nước canh đậm vị với thịt mềm trên xương, ăn nóng.",
        "Món chính",
      ),
    ],
    combo: {
      name: "Hai tô mì đặc trưng",
      ids: ["black-noodles", "seafood-noodles"],
    },
    light: { name: "Mì đậu đen và cơm rang kim chi", ids: ["black-noodles", "yeun-kimchi-rice"] },
  },
  "Mara House": {
    id: "mara-keangnam",
    checked,
    status: "verified",
    source: "https://www.threads.com/@_hoaithanh__/post/DZEezoTEoRW/media",
    items: [
      dish(
        "mara-soup",
        "Lẩu cay tê có nước",
        "마라탕",
        "Tô nước nóng với thịt, rau, nấm và mì; vị cay tê của ớt và hoa tiêu.",
        "Món chính",
        undefined,
        "Có thể cay",
      ),
      dish(
        "mara-dry",
        "Đồ xào cay tê",
        "마라샹궈",
        "Thịt, rau, nấm và mì xào khô cùng sốt cay tê; gắp chung giữa bàn.",
        "Món chia nhau",
        undefined,
        "Có thể cay",
      ),
      dish(
        "guobaorou",
        "Heo chiên giòn sốt chua ngọt",
        "꿔바로우",
        "Thịt heo chiên vàng, vỏ giòn áo sốt chua ngọt; ăn kèm món cay.",
        "Món chia nhau",
      ),
    ],
    combo: { name: "Lẩu cay tê và heo chiên", ids: ["mara-soup", "guobaorou"] },
    light: { name: "Một tô lẩu nóng để chia", ids: ["mara-soup"] },
  },
};
export type MenuChoice = {
  mode: "pick" | "combo" | "delegate";
  ids: string[];
  preference: string;
};
export const fresh: MenuChoice = { mode: "pick", ids: [], preference: "" };
export function validChoice(place: string, value: unknown): boolean {
  if (value === undefined) return true;
  const menu = menus[place];
  if (!menu || !value || typeof value !== "object") return false;
  const { mode, ids, preference } = value as MenuChoice;
  if (
    typeof preference !== "string" ||
    preference.length > 160 ||
    !Array.isArray(ids) ||
    new Set(ids).size !== ids.length
  )
    return false;
  if (!ids.every((id) => menu.items.some((i) => i.id === id))) return false;
  if (mode === "delegate") return ids.length === 0;
  if (mode === "combo")
    return [menu.combo, menu.light].some(
      (option) =>
        option &&
        ids.length === option.ids.length &&
        option.ids.every((id) => ids.includes(id)),
    );
  return (
    mode === "pick" &&
    menu.items.filter((i) => ids.includes(i.id) && i.category === "Vị pizza")
      .length <= 2
  );
}
export function menuLines(place: string, c?: MenuChoice) {
  if (!c) return [];
  const m = menus[place],
    chosen = m.items.filter((i) => c.ids.includes(i.id));
  const flavors = chosen.filter((i) => i.category === "Vị pizza");
  return [
    ["Chọn món", c.mode === "delegate" ? "Cậu chọn giúp tớ đi" : ""],
    [
      "Combo gợi ý",
      c.mode === "combo"
        ? [m.light, m.combo].find(
            (o) =>
              o &&
              o.ids.length === c.ids.length &&
              o.ids.every((id) => c.ids.includes(id)),
          )?.name
        : "",
    ],
    [
      "Pizza nửa nọ nửa kia",
      flavors.length === 2 ? flavors.map((i) => i.name).join(" + ") : "",
    ],
    [
      "Món đã chọn",
      chosen
        .filter((i) => flavors.length !== 2 || i.category !== "Vị pizza")
        .map((i) => i.name)
        .join(", "),
    ],
    ["Khẩu vị", c.preference],
  ];
}
