import type { Metadata } from "next";
import { RecommendPage } from "@/features/recommend/components/RecommendPage";

export const metadata: Metadata = { title: "おすすめ" };

export default function Page() {
  return <RecommendPage />;
}
