"use client";

import Link from "next/link";
import { useAtomValue } from "jotai";
import { BrandHeader } from "@/features/layout/components/BrandHeader";
import { LoadError } from "@/features/status/components/LoadError";
import { storeFilterAtom } from "../atoms";
import { useStores } from "../hooks/useStores";
import { filterStores } from "../lib/filterStores";
import { QuickLinks } from "./QuickLinks";
import { StoreCard } from "./StoreCard";
import { StoreFilters } from "./StoreFilters";
import { StoreListSkeleton } from "./StoreListSkeleton";

/** 一覧：承認済みの店を新着順にカードで並べ、絞り込める */
export function StoreListPage() {
  const { data, error, isLoading, isValidating, mutate } = useStores();
  const filter = useAtomValue(storeFilterAtom);

  let content: React.ReactNode;
  if (isLoading) {
    content = <StoreListSkeleton />;
  } else if (error || !data) {
    content = (
      <LoadError onRetry={() => void mutate()} retrying={isValidating} />
    );
  } else {
    const stores = filterStores(data.stores, filter);
    content = (
      <>
        <StoreFilters />
        <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-4 pb-6">
          <QuickLinks />
          <p role="status" className="m-0 text-[13px] text-sub">
            {stores.length}件のお店（新着順）
          </p>
          {stores.map((store) => (
            <StoreCard key={store.id} store={store} />
          ))}
          {stores.length === 0 && (
            <div className="flex flex-col items-center gap-1.5 rounded-[20px] border border-dashed border-line-strong px-4 py-7 text-center">
              <p className="m-0 text-base font-black">
                この条件のお店はまだありません
              </p>
              <p className="m-0 text-[13px] text-sub">
                知っているお店があれば「店を教える」から送ってください
              </p>
              <Link
                href="/submit"
                className="mt-2 flex min-h-11 items-center rounded-full border border-line bg-white px-5 text-sm font-bold no-underline shadow-button"
              >
                店を教える
              </Link>
            </div>
          )}
        </main>
      </>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <BrandHeader
        variant={isLoading ? "loading" : error || !data ? "standalone" : "list"}
      />
      {content}
    </div>
  );
}
