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
