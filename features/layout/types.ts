export type NavItem = {
  href: string;
  label: string;
  icon: "list" | "map" | "gacha" | "kitchenCar" | "recommend";
};

export type PageHeaderProps = {
  title: React.ReactNode;
  description: string;
};

export type NavIconProps = { icon: NavItem["icon"] };

export type BrandHeaderProps = {
  /**
   * list：下に絞り込みが続く一覧／map：マップ（下にジャンルが続く）／
   * standalone：エラーや404など、ヘッダーの下がすぐ本文
   */
  variant?: "list" | "map" | "standalone";
};
