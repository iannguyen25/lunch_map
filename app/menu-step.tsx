import Image from "next/image";
import { Check } from "lucide-react";
import { menus, type MenuChoice } from "../lib/curated";
export function MenuStep({
  place,
  choice,
  select,
  done,
}: {
  place: string;
  choice?: MenuChoice;
  select: (value?: MenuChoice) => void;
  done: () => void;
}) {
  const menu = menus[place];
  function choose(ids: string[]) {
    select({ mode: "combo", ids, preference: choice?.preference || "" });
    done();
  }
  return (
    <div className="menu-page">
      <p>
        {menu.items.length
          ? "Tớ chọn sẵn vài món cho hai đứa. Cậu thấy kiểu nào hợp?"
          : "Tớ chưa có thực đơn của quán này. Mình đến nơi xem rồi chọn nhé."}
      </p>
      {menu.combo && (
        <button
          className="choice place"
          onClick={() => choose(menu.combo!.ids)}
        >
          <Image
            src={menu.items.find((i) => i.id === menu.combo!.ids[0])!.image}
            width={76}
            height={76}
            alt=""
          />
          <span>
            <strong>Ăn nhiều món một chút</strong>
            <span>
              {menu.combo.ids
                .map((id) => menu.items.find((i) => i.id === id)?.name)
                .join(" · ")}
            </span>
          </span>
        </button>
      )}
      {menu.light && (
        <button
          className="choice place"
          onClick={() => choose(menu.light!.ids)}
        >
          <Image
            src={menu.items.find((i) => i.id === menu.light!.ids[0])!.image}
            width={76}
            height={76}
            alt=""
          />
          <span>
            <strong>Ăn nhẹ nhàng thôi</strong>
            <span>
              {menu.light.ids
                .map((id) => menu.items.find((i) => i.id === id)?.name)
                .join(" · ")}
            </span>
          </span>
        </button>
      )}
      <button
        className="choice"
        onClick={() => {
          select({
            mode: "delegate",
            ids: [],
            preference: choice?.preference || "",
          });
          done();
        }}
      >
        Cậu chọn giúp tớ đi
      </button>
      <button
        className="choice"
        onClick={() => {
          select(undefined);
          done();
        }}
      >
        Đến quán rồi chọn cũng được.
      </button>
      <details>
        <summary>Xem món trong thực đơn</summary>
        <small>Ảnh minh họa món ăn · Chạm món để chọn</small>
        {menu.items.map((item) => (
          <button
            className="dish"
            key={item.id}
            aria-pressed={
              choice?.mode === "pick" && choice.ids.includes(item.id)
            }
            onClick={() => {
              const ids = choice?.mode === "pick" ? choice.ids : [];
              const next = ids.includes(item.id)
                ? ids.filter((id) => id !== item.id)
                : [...ids, item.id];
              const pizzas = next.filter(
                (id) =>
                  menu.items.find((i) => i.id === id)?.category === "Vị pizza",
              );
              if (pizzas.length <= 2)
                select({
                  mode: "pick",
                  ids: next,
                  preference: choice?.preference || "",
                });
            }}
          >
            <Image src={item.image} width={64} height={64} alt="" />
            <span>
              <strong>{item.name}</strong>
              {item.original && <small>{item.original}</small>}
              <span>
                {item.description}
                {item.spice ? " · " + item.spice : ""}
              </span>
            </span>
            {choice?.mode === "pick" && choice.ids.includes(item.id) && (
              <Check size={18} />
            )}
          </button>
        ))}
        {place === "Pizza 4P’s" && (
          <p>
            Chọn hai vị pizza nếu cậu thích bánh nửa nọ nửa kia. Tớ sẽ hỏi quán
            khi đến.
          </p>
        )}
        <button className="primary" onClick={done}>
          Xem phiếu trưa
        </button>
      </details>
      <details>
        <summary>Nhắn tớ về khẩu vị</summary>
        <label>
          Cậu thích vị gì?
          <input
            maxLength={160}
            value={choice?.preference || ""}
            onChange={(e) =>
              select({
                mode: choice?.mode || "delegate",
                ids: choice?.ids || [],
                preference: e.target.value,
              })
            }
          />
        </label>
        <button className="primary" onClick={done}>
          Xem phiếu trưa
        </button>
      </details>
    </div>
  );
}
