import type { NavItem } from "../types";

const common = {
  width: 22,
  height: 22,
  viewBox: "0 0 22 22",
  fill: "none",
  stroke: "#1F1A17",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function NavIcon({ icon }: { icon: NavItem["icon"] }) {
  switch (icon) {
    case "list":
      return (
        <svg {...common}>
          <path d="M4 6h14M4 11h14M4 16h14" />
        </svg>
      );
    case "map":
      return (
        <svg {...common}>
          <path d="M11 20s6-5.6 6-10a6 6 0 0 0-12 0c0 4.4 6 10 6 10z" />
          <circle cx="11" cy="10" r="2" />
        </svg>
      );
    case "gacha":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="15" height="15" rx="3.5" />
          <circle cx="8" cy="8" r="1" fill="#1F1A17" />
          <circle cx="14" cy="14" r="1" fill="#1F1A17" />
          <circle cx="11" cy="11" r="1" fill="#1F1A17" />
        </svg>
      );
    case "kitchenCar":
      return (
        <svg {...common}>
          <path d="M2 6h12v9H2zM14 9h3.5l2.5 3.5V15h-6z" />
          <circle cx="6" cy="16" r="1.8" fill="#FFFFFF" />
          <circle cx="16" cy="16" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case "recommend":
      return (
        <svg {...common}>
          <path d="M11 3l2.5 5.2 5.5.8-4 4 1 5.6-5-2.7-5 2.7 1-5.6-4-4 5.5-.8z" />
        </svg>
      );
  }
}
