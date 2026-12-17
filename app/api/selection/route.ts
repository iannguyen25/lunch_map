import { request as httpsRequest } from "node:https";
import { complete, message, validDraft } from "../../../lib/menu";

function sendTelegram(token: string, chat: string, text: string) {
  const body = JSON.stringify({ chat_id: chat, text });
  return new Promise<boolean>((resolve) => {
    const request = httpsRequest(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        family: 4,
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      (response) => {
        response.resume();
        response.on("end", () =>
          resolve(
            response.statusCode !== undefined &&
              response.statusCode >= 200 &&
              response.statusCode < 300,
          ),
        );
        response.on("error", () => resolve(false));
      },
    );
    request.setTimeout(8000, () => request.destroy());
    request.on("error", () => resolve(false));
    request.end(body);
  });
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const requestHost = req.headers.get("host") || new URL(req.url).host;
      if (new URL(origin).host !== requestHost)
        return new Response(null, { status: 403 });
    } catch {
      return new Response(null, { status: 403 });
    }
  }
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
    if (await sendTelegram(token, chat, message(d)))
      return Response.json({ status: "sent" });
  } catch {
    /* Delivery is uncertain after a timeout. Offer manual copy. */
  }
  return Response.json({ status: "copy" }, { status: 502 });
}
