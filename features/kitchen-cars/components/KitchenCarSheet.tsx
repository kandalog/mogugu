"use client";

import Link from "next/link";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { StorePhoto } from "@/features/stores/components/StorePhoto";
import { cn } from "@/lib/utils";
import { formatDayName } from "../lib/format";
import { SPOT_TONE } from "../lib/spotTone";
import type { KitchenCarSheetProps } from "../types";

/** キッチンカーの詳細。画面の下から重ねて出す（マップには移動しない） */
export function KitchenCarSheet({
  selected,
  onClose,
  onCloseFocus,
}: KitchenCarSheetProps) {
  return (
    <Sheet open={selected !== null} onOpenChange={(open) => !open && onClose()}>
      {selected && (
        <SheetContent
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            onCloseFocus();
          }}
          className="gap-2.5 px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={cn(
                "flex size-10 flex-none items-center justify-center rounded-xl border border-line text-xl font-black",
                SPOT_TONE[selected.spot.id],
              )}
            >
              {selected.spot.id}
            </span>
            <SheetDescription className="m-0 min-w-0 flex-1 text-[13px] leading-normal text-sub">
              スポット{selected.spot.id}・{selected.spot.name}・
              {formatDayName(selected.day, selected.isNextWeek)}
            </SheetDescription>
            <SheetClose className="min-h-11 min-w-16 flex-none rounded-full border border-line bg-white px-3 text-[13px] font-bold text-ink">
              閉じる
            </SheetClose>
          </div>
          <SheetTitle className="m-0 text-2xl leading-[1.3] font-black break-words">
            {selected.entry.menu}
          </SheetTitle>
          <p className="m-0 text-sm leading-normal font-bold">
            {selected.entry.carName}
          </p>
          <StorePhoto
            src={selected.entry.photoUrl}
            alt={`${selected.entry.menu}の写真`}
            className="aspect-video h-auto rounded-xl"
            emptyClassName="border border-dashed border-line-strong"
          />
          <p className="m-0 text-sm leading-[1.7] font-bold">
            値段：{selected.entry.price ?? "未定"}　時間：
            {selected.entry.hours ?? "未定"}
          </p>
          <Link
            href={`/map?spot=${selected.spot.id}`}
            onClick={onClose}
            className="flex min-h-12 items-center justify-center rounded-full bg-ink text-sm font-bold text-white no-underline"
          >
            場所をマップで見る
          </Link>
        </SheetContent>
      )}
    </Sheet>
  );
}
