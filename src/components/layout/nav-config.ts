import {
  FileSpreadsheet,
  Landmark,
  LayoutDashboard,
  QrCode,
  Settings,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  mobileLabel?: string;
  href: string;
  matchPrefix: string;
  icon: LucideIcon;
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    mobileLabel: "Dashboard",
    href: "/admin/dashboard",
    matchPrefix: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Digital Payment Reco",
    mobileLabel: "Digital",
    href: "/admin/digital-payment-reco",
    matchPrefix: "/admin/digital-payment-reco",
    icon: QrCode,
  },
  {
    label: "Cash Dep Reco",
    mobileLabel: "Cash Dep",
    href: "/admin/cash-deposit-reco",
    matchPrefix: "/admin/cash-deposit-reco",
    icon: Landmark,
  },
  {
    label: "Data Export in Busy Format",
    mobileLabel: "Busy Export",
    href: "/admin/busy-export",
    matchPrefix: "/admin/busy-export",
    icon: FileSpreadsheet,
  },
];

export const MANAGEMENT_NAV_ITEMS: NavItem[] = [
  {
    label: "Store Register",
    href: "/daily-records",
    matchPrefix: "/daily-records",
    icon: Store,
  },
  {
    label: "Staff",
    href: "/staff",
    matchPrefix: "/staff",
    icon: Users,
  },
  {
    label: "Settings",
    href: "/settings",
    matchPrefix: "/settings",
    icon: Settings,
  },
];

export function resolvePageTitle(pathname: string): string {
  if (pathname === "/" || pathname === "/admin") return "Dashboard";
  const all = [...MAIN_NAV_ITEMS, ...MANAGEMENT_NAV_ITEMS];
  const exact = all.find(
    (item) => pathname === item.href || pathname.startsWith(item.matchPrefix)
  );
  if (exact) return exact.label;
  if (pathname.startsWith("/dashboard")) return "Store Overview";
  if (pathname.startsWith("/transactions")) return "Transactions";
  if (pathname.startsWith("/reconciliation")) return "Store Reconciliation";
  if (pathname.startsWith("/operations")) return "Store Operations";
  if (pathname.startsWith("/reports")) return "Reports";
  return "Dashboard";
}
