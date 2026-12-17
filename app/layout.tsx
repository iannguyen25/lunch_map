import type { Metadata } from "next";
import "./globals.css";
const title = "Mai sang Landmark ăn gì nhỉ?",
  description = "Một chiếc website nhỏ để thanh toán khoản nợ in tài liệu 50k.";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
        : "http://localhost:3000"),
  ),
  title,
  description,
  openGraph: {
    title,
    description,
    locale: "vi_VN",
    type: "website",
    images: [{ url: "/preview.png", width: 1200, height: 630 }],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
