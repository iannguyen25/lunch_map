import { complete, message, validDraft } from "../../../lib/menu";
export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(req.url).host !== new URL(origin).host)
    return new Response(null, { status: 403 });
  const raw = await req.text();
  if (raw.length > 4096) return new Response(null, { status: 413 });
  const d = await Promise.resolve()
    .then(() => JSON.parse(raw))
    .catch(() => null);
  if (!validDraft(d) || !complete(d))
    return Response.json({ error: "Lựa chọn chưa đủ." }, { status: 400 });
  const token = process.env.TELEGRAM_BOT_TOKEN,
    chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return Response.json({ status: "copy" });
  try {
    const response = await fetch(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text: message(d) }),
        signal: AbortSignal.timeout(8000),
      },
    );
    if (response.ok) return Response.json({ status: "sent" });
  } catch {
    /* Delivery is uncertain after a timeout. Offer manual copy. */
  }
  return Response.json({ status: "copy" }, { status: 502 });
}
