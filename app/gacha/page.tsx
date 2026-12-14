import type { Metadata } from "next";
import { GachaPage } from "@/features/gacha/components/GachaPage";

export const metadata: Metadata = { title: "今日のごはんガチャ" };

export default function Page() {
  return <GachaPage />;
}
