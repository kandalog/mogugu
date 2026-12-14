import type { Metadata } from "next";
import { KitchenCarPage } from "@/features/kitchen-cars/components/KitchenCarPage";

export const metadata: Metadata = { title: "キッチンカー" };

export default function Page() {
  return <KitchenCarPage />;
}
