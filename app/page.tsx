"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Copy, Soup } from "lucide-react";
import {
  restaurants,
  other,
  delegate,
  empty,
  validDraft,
  complete,
  details,
  message,
  type Lunch,
} from "../lib/menu";
import { menus } from "../lib/curated";
import { MenuStep } from "./menu-step";
const storage = "bua-trua-landmark-v1";
export default function Home() {
  const [step, setStep] = useState(0),
    [draft, setDraft] = useState<Lunch>(empty),
    [ready, setReady] = useState(false),
    [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(""),
    [manual, setManual] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(storage) || "null");
        const fromMap = new URLSearchParams(window.location.search).get("place");
        if (fromMap && restaurants.some((restaurant) => restaurant.name === fromMap)) {
          setDraft({ place: fromMap, custom: "", menu: undefined });
          setStep(2);
          setSent(false);
          const url = new URL(window.location.href);
          url.searchParams.delete("place");
          window.history.replaceState(null, "", url.pathname + url.search + url.hash);
        } else if (saved && validDraft(saved.d)) {
          setDraft(saved.d);
          setStep(
            Math.min(Math.max(saved.step || 0, 0), complete(saved.d) ? 3 : 1),
          );
          setSent(saved.sent === true);
        }
      } catch {}
      setReady(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(storage, JSON.stringify({ step, d: draft, sent }));
      } catch {}
  }, [ready, step, draft, sent]);
  function update(p: Partial<Lunch>) {
    setDraft((d) => ({ ...d, ...p }));
    setSent(false);
    setNotice("");
  }
  function go(n: number) {
    setStep(n);
    setNotice("");
    window.scrollTo(0, 0);
  }
  function choose(place: string) {
    update({ place, custom: "", menu: undefined });
    go(place === other ? 1 : menus[place] ? 2 : 3);
  }
  async function submit() {
    if (busy || sent) return;
    setBusy(true);
    try {
      const res = await fetch("/api/selection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (res.ok && (await res.json()).status === "sent") {
        setSent(true);
        setNotice("Tớ nhận được phiếu rồi!");
      } else setNotice("Cậu sao chép phiếu rồi nhắn cho tớ nhé.");
    } catch {
      setNotice("Chưa rõ phiếu đã tới chưa. Cậu sao chép rồi nhắn tớ nhé.");
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(message(draft));
      setNotice("Đã sao chép. Cậu dán vào tin nhắn cho tớ nhé!");
    } catch {
      setManual(true);
      setNotice("Cậu giữ và sao chép nội dung bên dưới nhé.");
    }
  }
  return (
    <main className="shell mx-auto">
      <header>
        <span className="brand">
          <Soup size={29} /> Bếp trưa
        </span>
        <span className="location">Keangnam Landmark 72</span>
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
                Mai sang Landmark
                <br />
                <em>ăn gì nhỉ?</em>
              </h1>
              <p>
                Tớ tìm được mấy quán hay ho bên Landmark.
                <br />
                Cậu xem thích món nào nhé :))
              </p>
              <button
                disabled={!ready}
                className="primary"
                onClick={() => go(1)}
              >
                Chọn bữa trưa <ArrowRight />
              </button>
              <button
                disabled={!ready}
                className="back"
                onClick={() => choose(delegate)}
              >
                Chọn giúp tớ đi :))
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
            </figure>
          </>
        ) : (
          <>
            <button
              className="back"
              disabled={busy}
              onClick={() =>
                go(
                  step === 3
                    ? draft.place === other || draft.place === delegate
                      ? 1
                      : 2
                    : step - 1,
                )
              }
            >
              <ArrowLeft size={16} /> Quay lại
            </button>
            <h1>
              {step === 1
                ? "Cậu thích quán nào?"
                : step === 2
                  ? "Cậu thích món nào?"
                  : "Chốt kèo!"}
            </h1>
            {step === 1 && (
              <>
                <small>Ảnh minh họa món ăn</small>
                <a className="map-directory-link" href="/ban-do">
                  Xem bản đồ quán ăn quanh công ty <ArrowRight size={16} />
                </a>
                {restaurants.map((r) => (
                  <button
                    className="choice place"
                    key={r.name}
                    onClick={() => choose(r.name)}
                  >
                    <Image
                      src={"/dishes/" + r.photo + ".webp"}
                      width={76}
                      height={76}
                      alt=""
                    />
                    <span>
                      <strong>{r.name}</strong>
                      <span>{r.description}</span>
                      <small>{r.location}</small>
                    </span>
                    <ArrowRight size={18} />
                  </button>
                ))}
                <button className="choice" onClick={() => choose(delegate)}>
                  {delegate}
                </button>
                <button className="choice" onClick={() => choose(other)}>
                  {other}
                </button>
                {draft.place === other && (
                  <label>
                    Cậu thèm món gì?
                    <input
                      autoFocus
                      maxLength={120}
                      value={draft.custom}
                      onChange={(e) => update({ custom: e.target.value })}
                    />
                  </label>
                )}
                {draft.place === other && (
                  <button
                    className="primary"
                    disabled={!complete(draft)}
                    onClick={() => go(3)}
                  >
                    Xem phiếu trưa <ArrowRight />
                  </button>
                )}
              </>
            )}
            {step === 2 && (
              <MenuStep
                place={draft.place}
                choice={draft.menu}
                select={(menu) => update({ menu })}
                done={() => go(3)}
              />
            )}
            {step === 3 && (
              <>
                <article className="receipt">
                  <small>
                    LUNCH RECEIPT <span>18.12.2026</span>
                  </small>
                  <dl>
                    {[
                      ["Khoản nợ in tài liệu", "50.000đ"],
                      ["Thanh toán bằng", "Một bữa trưa"],
                      ...details(draft),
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
                  disabled={busy || sent}
                  onClick={submit}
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
                  <button onClick={() => go(1)}>Đổi lựa chọn</button>
                </div>
                <p role="status">{notice}</p>
                {manual && (
                  <textarea
                    readOnly
                    aria-label="Nội dung phiếu"
                    value={message(draft)}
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
        <div aria-label={"Bước " + (step + 1) + " trên 4"}>
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={i <= step ? "active" : ""} />
          ))}{" "}
          <span>0{step + 1} / 04</span>
        </div>
      </footer>
    </main>
  );
}
