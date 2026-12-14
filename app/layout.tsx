import type { Metadata, Viewport } from "next";
import { Zen_Maru_Gothic } from "next/font/google";
import { Providers } from "@/components/Providers";
import { BottomNav } from "@/features/layout/components/BottomNav";
import { APP_NAME } from "@/lib/constants";
import "./globals.css";

const zenMaru = Zen_Maru_Gothic({
  variable: "--font-zen-maru",
  weight: ["500", "700", "900"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s｜${APP_NAME}` },
  description: "原宿オフィスまわりの、みんなのごはん帳",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFD84A",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={zenMaru.variable}>
      <body className="antialiased">
        <Providers>
          <div className="mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-hidden bg-paper min-[482px]:border-x-2 min-[482px]:border-ink">
            <div className="flex min-h-0 flex-1 flex-col">{children}</div>
            <BottomNav />
          </div>
        </Providers>
      </body>
    </html>
  );
}
