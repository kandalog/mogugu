import type { Metadata } from "next";
import { BrandHeader } from "@/features/layout/components/BrandHeader";
import { NotFoundView } from "@/features/status/components/NotFoundView";

export const metadata: Metadata = { title: "ページが見つかりません" };

export default function NotFound() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <BrandHeader variant="standalone" />
      <NotFoundView />
    </div>
  );
}
