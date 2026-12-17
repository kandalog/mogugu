import type { Metadata } from "next";
import { Suspense } from "react";
import { MapPage } from "@/features/map/components/MapPage";

export const metadata: Metadata = { title: "マップ" };

export default function Page() {
  // MapPage は URL の ?store= / ?spot= を読むため、Suspense で囲む
  return (
    <Suspense>
      <MapPage />
    </Suspense>
  );
}
