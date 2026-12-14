export type NavItem = {
  href: string;
  label: string;
  icon: "list" | "map" | "gacha" | "kitchenCar" | "recommend";
};

export type PageHeaderProps = {
  title: React.ReactNode;
  description: string;
  /** ヘッダーの背景色（Tailwind のクラス） */
  tone: "bg-yellow" | "bg-pink" | "bg-sky" | "bg-mint";
};

export type NavIconProps = { icon: NavItem["icon"] };
