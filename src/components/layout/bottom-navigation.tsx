"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV_ITEMS } from "./nav-config";
import { cn } from "@/lib/utils";

export function BottomNavigation() {
  const pathname = usePathname();

  const isRouteActive = (matchPrefix: string) => {
    if (
      matchPrefix === "/admin/dashboard" &&
      (pathname === "/" || pathname === "/admin")
    ) {
      return true;
    }
    return pathname.startsWith(matchPrefix);
  };

  return (
    <nav
      aria-label="Bottom navigation"
      className="grid md:hidden fixed bottom-0 inset-x-0 z-30 bg-light-card-surface dark:bg-dark-card-surface border-t border-light-border dark:border-dark-border px-1.5 pt-1.5 pb-2 grid-cols-4 gap-1"
    >
      {MAIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isRouteActive(item.matchPrefix);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-col items-center gap-0.5 py-1 transition-colors",
              active
                ? "text-light-primary dark:text-dark-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
            )}
          >
            <span
              className={cn(
                "px-3 py-0.5 rounded-full flex items-center justify-center transition-colors",
                active &&
                  "bg-light-primary-container dark:bg-dark-primary-container"
              )}
            >
              <Icon className="w-[18px] h-[18px]" />
            </span>
            <span className="text-[11px] font-semibold leading-[14px]">
              {item.mobileLabel ?? item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
