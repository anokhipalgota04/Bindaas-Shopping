"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ShoppingCart, PlusCircle, ArrowLeft, Shield } from "lucide-react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/store";
import { setAdminMode } from "@/store/catalogSlice";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(setAdminMode(true));
    return () => {
      dispatch(setAdminMode(false));
    };
  }, [dispatch]);

  const menuItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      active: pathname === "/admin",
    },
    {
      name: "Products Manager",
      href: "/admin/products",
      icon: ShoppingCart,
      active: pathname === "/admin/products" || pathname.includes("/edit"),
    },
    {
      name: "Create Product",
      href: "/admin/create",
      icon: PlusCircle,
      active: pathname === "/admin/create",
    },
  ];

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white dark:bg-zinc-900 border-r border-zinc-150 dark:border-zinc-800 flex flex-col shrink-0">
        {/* Sidebar Header */}
        <div className="h-16 px-6 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
          <Shield className="w-5 h-5 text-zinc-900 dark:text-white" />
          <span className="font-bold text-sm text-zinc-900 dark:text-white uppercase tracking-wider">
            Admin Console
          </span>
        </div>

        {/* Sidebar Navigation Menu */}
        <nav className="flex-1 p-4 flex flex-col gap-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200
                  ${
                    item.active
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm"
                      : "text-zinc-500 hover:text-black hover:bg-black dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-850"
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Return to Storefront Option */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800">
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 text-zinc-650 dark:text-zinc-400 transition-all"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Storefront Home</span>
          </Link>
        </div>
      </aside>

      {/* Main Panel Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header bar */}
        <header className="h-16 px-8 border-b border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between shrink-0">
          <span className="font-bold text-zinc-850 dark:text-zinc-100">
            Control Center
          </span>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-350 text-xs font-semibold rounded-lg">
            🛡️ Secure Session
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
