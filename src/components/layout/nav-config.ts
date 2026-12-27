import {
  LayoutDashboard,
  Calendar,
  ReceiptText,
  ClipboardCheck,
  Store,
  Users,
  BarChart3,
  Settings,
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
    href: "/dashboard",
    matchPrefix: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Daily Records",
    mobileLabel: "Records",
    href: "/daily-records",
    matchPrefix: "/daily-records",
    icon: Calendar,
  },
  {
    label: "Transactions",
    mobileLabel: "Ledger",
    href: "/transactions",
    matchPrefix: "/transactions",
    icon: ReceiptText,
  },
  {
    label: "Reconciliation",
    mobileLabel: "Reconcile",
    href: "/reconciliation",
    matchPrefix: "/reconciliation",
    icon: ClipboardCheck,
  },
  {
    label: "Operations",
    mobileLabel: "Ops",
    href: "/operations",
    matchPrefix: "/operations",
    icon: Store,
  },
];

export const MANAGEMENT_NAV_ITEMS: NavItem[] = [
  {
    label: "Staff",
    href: "/staff",
    matchPrefix: "/staff",
    icon: Users,
  },
  {
    label: "Reports",
    href: "/reports",
    matchPrefix: "/reports",
    icon: BarChart3,
  },
  {
    label: "Settings",
    href: "/settings",
    matchPrefix: "/settings",
    icon: Settings,
  },
];

export function resolvePageTitle(pathname: string): string {
  if (pathname === "/" || pathname.startsWith("/dashboard")) return "Dashboard";
  if (pathname.startsWith("/daily-records")) return "Daily Records";
  if (pathname.startsWith("/transactions")) return "Transactions";
  if (pathname.startsWith("/reconciliation")) return "Reconciliation";
  if (pathname.startsWith("/operations")) return "Operations";
  if (pathname.startsWith("/staff")) return "Staff";
  if (pathname.startsWith("/reports")) return "Reports";
  if (pathname.startsWith("/settings")) return "Settings";
  return "Dashboard";
}
