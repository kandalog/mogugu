"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "../types";
import { NavIcon } from "./NavIcon";

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "一覧", icon: "list" },
  { href: "/map", label: "マップ", icon: "map" },
  { href: "/gacha", label: "ガチャ", icon: "gacha" },
  { href: "/kitchen-car", label: "キッチンカー", icon: "kitchenCar" },
  { href: "/recommend", label: "おすすめ", icon: "recommend" },
];

/** 画面の下に固定するメニュー（5項目） */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="メニュー"
      className="flex flex-none gap-0.5 border-t-2 border-ink bg-white px-2 pt-2 pb-[max(10px,env(safe-area-inset-bottom))]"
    >
      {NAV_ITEMS.map((item) => {
        const current = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-bold whitespace-nowrap no-underline",
              current && "bg-yellow",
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
