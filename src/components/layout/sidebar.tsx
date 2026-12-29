"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { MAIN_NAV_ITEMS, MANAGEMENT_NAV_ITEMS } from "./nav-config";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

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
    <aside
      aria-label="Desktop sidebar"
      className={cn(
        "hidden md:flex shrink-0 h-screen overflow-y-auto bg-light-card-surface dark:bg-dark-card-surface border-r border-light-border dark:border-dark-border flex-col justify-between p-4 transition-all duration-150",
        collapsed ? "w-20" : "w-60"
      )}
    >
      <div className="flex flex-col gap-6">
        {/* Brand */}
        <div className="flex items-center justify-between gap-2">
          <Link href="/admin/dashboard" className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 shrink-0 rounded-[8px] bg-light-primary dark:bg-dark-primary flex items-center justify-center text-light-on-primary dark:text-dark-on-primary"
              aria-hidden="true"
            >
              <span className="text-[15px] font-semibold">BLJ</span>
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-[15px] font-semibold leading-5 text-light-on-surface dark:text-dark-on-surface truncate">
                  BLJ Manager
                </p>
                <p className="text-[12px] leading-4 text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  Admin Control
                </p>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="w-7 h-7 shrink-0 rounded-[6px] bg-light-surface dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center hover:text-light-primary dark:hover:text-dark-primary transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Main navigation" className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-3 text-[11px] font-semibold tracking-[0.4px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                Main Menu
              </span>
            )}
            {MAIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.matchPrefix);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-[8px] text-[13px] font-semibold transition-colors duration-150",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  )}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-1">
            {!collapsed && (
              <span className="px-3 text-[11px] font-semibold tracking-[0.4px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                Management
              </span>
            )}
            {MANAGEMENT_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(item.matchPrefix);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-[8px] text-[13px] font-semibold transition-colors duration-150",
                    collapsed && "justify-center px-0",
                    active
                      ? "bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface dark:hover:bg-dark-surface-container hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  )}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Bottom User Profile */}
      <div className="pt-3 border-t border-light-border dark:border-dark-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center text-[13px] font-semibold">
            RK
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[13px] font-semibold truncate text-light-on-surface dark:text-dark-on-surface">
                Rajesh Kumar
              </p>
              <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                Store Manager
              </p>
            </div>
          )}
        </div>
        {!collapsed && (
          <Link
            href="/settings"
            aria-label="Account settings"
            className="w-8 h-8 rounded-[6px] flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface dark:hover:bg-dark-surface-container transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Link>
        )}
      </div>
    </aside>
  );
}
