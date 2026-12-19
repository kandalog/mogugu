"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Character } from "@/components/Character";
import { cn } from "@/lib/utils";
import type { NavItem } from "../types";
import { NavIcon } from "./NavIcon";

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "一覧", icon: "list" },
  { href: "/map", label: "マップ", icon: "map" },
  { href: "/gacha", label: "もぐぐる", icon: "gacha" },
  { href: "/kitchen-car", label: "キッチンカー", icon: "kitchenCar" },
  { href: "/recommend", label: "おすすめ", icon: "recommend" },
];

/** 画面の下に固定するメニュー（5項目）。真ん中のガチャ（もぐぐる）は、浮かせた丸いボタンにする */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="メニュー"
      className="relative z-20 flex flex-none gap-0.5 border-t border-line bg-white px-2.5 pt-2 pb-[max(12px,env(safe-area-inset-bottom))]"
    >
      {NAV_ITEMS.map((item) => {
        const current = pathname === item.href;
        if (item.icon === "gacha") {
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={current ? "page" : undefined}
              className="flex min-h-[50px] flex-1 flex-col items-center justify-end gap-0.5 text-[11px] font-black whitespace-nowrap text-ink no-underline"
            >
              <span className="-mt-[34px] flex size-[60px] items-center justify-center rounded-full border-4 border-white bg-accent shadow-accent-lg">
                <Character size={38} />
              </span>
              {item.label}
            </Link>
          );
        }
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold whitespace-nowrap no-underline",
              current ? "bg-peach text-ink" : "text-sub",
            )}
          >
            <NavIcon icon={item.icon} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
