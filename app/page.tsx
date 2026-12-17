"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  Soup,
  ArrowRight,
  ArrowLeft,
  Building2,
  Footprints,
  ShoppingBag,
  Bike,
  Check,
  Copy,
  MapPin,
  Utensils,
} from "lucide-react";
import {
  methods,
  extras,
  places,
  titles,
  empty,
  delegate,
  other,
  complete,
  validDraft,
  details,
  message,
  type Lunch,
} from "../lib/menu";

const key = "bua-trua-181226-v1";
const icons = [Building2, Footprints, ShoppingBag, Bike];
export default function Home() {
  const [step, S] = useState(0),
    [d, D] = useState<Lunch>(empty),
    [ready, R] = useState(false);
  const [sent, T] = useState(false),
    [busy, B] = useState(false),
    [notice, N] = useState(""),
    [manual, M] = useState(false);
  const lock = useRef(false),
    heading = useRef<HTMLHeadingElement>(null),
    reduced = useReducedMotion();
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || "null");
        if (saved && validDraft(saved.d)) {
          D(saved.d);
          S(
            Math.min(
              Number.isInteger(saved.step) ? Math.max(0, saved.step) : 0,
              complete(saved.d) ? 4 : saved.d.method ? 2 : 1,
            ),
          );
          T(saved.sent === true);
        }
      } catch {
        /* Storage may be unavailable in private browsing. */
      }
      R(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(key, JSON.stringify({ step, d, sent }));
      } catch {
        /* Keep the current session usable. */
      }
  }, [ready, step, d, sent]);
  useEffect(() => {
    if (step) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [step]);
  function edit(p: Partial<Lunch>) {
    D({ ...d, ...p });
    T(false);
    N("");
    M(false);
  }
  function go(n: number) {
    N("");
    M(false);
    S(n);
  }
  async function send() {
    if (lock.current || sent) return;
    lock.current = true;
    B(true);
    try {
      const res = await fetch("/api/selection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(d),
      });
      if (res.ok && (await res.json()).status === "sent") {
        T(true);
        N("Tớ nhận được phiếu rồi!");
      } else N("Cậu sao chép phiếu rồi nhắn cho tớ nhé.");
    } catch {
      N("Chưa rõ phiếu đã tới chưa. Cậu sao chép rồi nhắn tớ nhé.");
    } finally {
      lock.current = false;
      B(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(message(d));
      N("Đã sao chép. Cậu dán vào tin nhắn cho tớ nhé!");
    } catch {
      M(true);
      N("Cậu giữ và sao chép nội dung bên dưới nhé.");
    }
  }
  const verified = places.filter((p) => p.sources[d.method]),
    ideas = places.filter((p) => !p.sources[d.method]);
  const placeButton = (p: (typeof places)[number]) => (
    <button
      key={p.name}
      className="choice place"
      aria-pressed={d.place === p.name}
      onClick={() => edit({ place: p.name, custom: "" })}
    >
      <Image src={"/" + p.photo + ".webp"} width={90} height={76} alt="" />
      <span>
        <small>{p.tags}</small>
        <strong>{p.name}</strong>
        <span>{p.description}</span>
      </span>
      <i>{d.place === p.name && <Check size={14} />}</i>
    </button>
  );
  return (
    <MotionConfig reducedMotion="user">
      <main className="shell mx-auto">
        <header>
          <span className="brand">
            <Soup size={29} /> Bếp trưa
          </span>
          <span className="location">
            <MapPin size={15} /> Mỹ Đình, Hà Nội
          </span>
        </header>
        <motion.section
          key={step}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className={step === 0 ? "hero" : "sheet"}
        >
          {step === 0 ? (
            <>
              <div className="intro">
                <small className="date">
                  <b /> FRIDAY, 18 DECEMBER 2026
                </small>
                <h1>
                  Trưa mai
                  <br />
                  <em>ăn gì nhỉ?</em>
                </h1>
                <p>
                  Để thanh toán khoản nợ in tài liệu 50k.
                  <br />
                  Cậu chọn, tớ mời :))
                </p>
                <button
                  disabled={!ready}
                  className="primary"
                  onClick={() => go(1)}
                >
                  Chọn bữa trưa <ArrowRight />
                </button>
              </div>
              <figure>
                <div className="tape" />
                <Image
                  src="/hero.webp"
                  width={900}
                  height={920}
                  sizes="(max-width: 700px) 90vw, 43vw"
                  priority
                  alt="Một tô rau củ nhiều màu cho bữa trưa"
                />
                <figcaption>
                  <span>Bữa trưa ngày mai</span>
                  <small>18 / 12 / 26</small>
                </figcaption>
                <div className="seal" aria-hidden="true">
                  <small>PHIẾU ĂN</small>
                  <Utensils size={24} />
                  <small>BẾP TRƯA</small>
                </div>
              </figure>
            </>
          ) : (
            <>
              <button
                className="back"
                disabled={busy}
                onClick={() => go(step - 1)}
              >
                <ArrowLeft size={16} /> Quay lại
              </button>
              <h1 ref={heading} tabIndex={-1}>
                {titles[step]}
              </h1>
              {step === 1 && (
                <div className="grid gap-3">
                  {methods.map(([id, label, sub], i) => {
                    const Icon = icons[i];
                    return (
                      <button
                        className="choice"
                        key={id}
                        aria-pressed={d.method === id}
                        onClick={() => {
                          if (d.method !== id)
                            edit({ method: id, place: "", custom: "" });
                          go(2);
                        }}
                      >
                        <Icon />
                        <span>
                          <strong>{label}</strong>
                          {sub}
                        </span>
                        <ArrowRight size={18} />
                      </button>
                    );
                  })}
                </div>
              )}
              {step === 2 && (
                <>
                  <p>{methods.find((m) => m[0] === d.method)?.[1]}</p>
                  {verified.map(placeButton)}
                  <details
                    open={
                      !verified.length || ideas.some((p) => p.name === d.place)
                    }
                  >
                    <summary>Gợi ý để tớ hỏi lại quán ({ideas.length})</summary>
                    {ideas.map(placeButton)}
                  </details>
                  {[other, delegate].map((x) => (
                    <button
                      key={x}
                      className="choice"
                      aria-pressed={d.place === x}
                      onClick={() => edit({ place: x, custom: "" })}
                    >
                      {x}
                    </button>
                  ))}
                  {d.place === other && (
                    <label>
                      Cậu thèm món gì?
                      <input
                        maxLength={120}
                        value={d.custom}
                        onChange={(e) => edit({ custom: e.target.value })}
                      />
                    </label>
                  )}
                  <button
                    className="primary"
                    disabled={!complete(d)}
                    onClick={() => go(3)}
                  >
                    Tiếp tục <ArrowRight />
                  </button>
                </>
              )}
              {step === 3 && (
                <>
                  {extras.map((e, i) => (
                    <button
                      key={e}
                      className="choice"
                      aria-pressed={d.extras.includes(e)}
                      onClick={() =>
                        edit({
                          extras: d.extras.includes(e)
                            ? d.extras.filter((x) => x !== e)
                            : i === 3
                              ? [e]
                              : [...d.extras.filter((x) => x !== extras[3]), e],
                        })
                      }
                    >
                      {e}
                      <i>{d.extras.includes(e) && <Check size={14} />}</i>
                    </button>
                  ))}
                  <label>
                    Có món gì cậu không ăn được hoặc muốn nhắn tớ không?
                    <textarea
                      maxLength={400}
                      value={d.note}
                      onChange={(e) => edit({ note: e.target.value })}
                    />
                  </label>
                  <button className="primary" onClick={() => go(4)}>
                    Xem phiếu trưa <ArrowRight />
                  </button>
                  <button
                    className="back"
                    onClick={() => {
                      edit({ extras: [], note: "" });
                      go(4);
                    }}
                  >
                    Bỏ qua
                  </button>
                </>
              )}
              {step === 4 && (
                <>
                  <article className="receipt">
                    <small>
                      LUNCH RECEIPT <span>18.12.2026</span>
                    </small>
                    <dl>
                      {[
                        ["Khoản nợ in tài liệu", "50.000đ"],
                        ["Thanh toán bằng", "Một bữa trưa"],
                        ...details(d),
                      ].map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <b className="stamp">
                      {sent ? "Đã chốt kèo ✓" : "Chờ cậu xác nhận"}
                    </b>
                  </article>
                  <p>
                    Phần còn lại để tớ lo.
                    <br />
                    Hẹn cậu trưa mai nhé :))
                  </p>
                  <button
                    className="primary"
                    onClick={send}
                    disabled={busy || sent}
                  >
                    {sent
                      ? "Đã gửi phiếu"
                      : busy
                        ? "Đang gửi…"
                        : "Chốt và gửi cho tớ"}{" "}
                    <Check />
                  </button>
                  <div className="actions">
                    <button onClick={copy}>
                      <Copy size={16} /> Sao chép phiếu
                    </button>
                    <button disabled={busy} onClick={() => go(1)}>
                      Đổi lựa chọn
                    </button>
                  </div>
                  <p role="status">{notice}</p>
                  {manual && (
                    <textarea
                      aria-label="Nội dung phiếu"
                      readOnly
                      value={message(d)}
                      onFocus={(e) => e.target.select()}
                    />
                  )}
                </>
              )}
            </>
          )}
        </motion.section>
        <footer>
          <span>
            PHIẾU TRƯA <b>№ 018</b>
          </span>
          <div aria-label={"Bước " + (step + 1) + " trên 5"}>
            {titles.map((t, i) => (
              <i key={t} className={i <= step ? "active" : ""} />
            ))}{" "}
            <span>0{step + 1} / 05</span>
          </div>
        </footer>
      </main>
    </MotionConfig>
  );
}
