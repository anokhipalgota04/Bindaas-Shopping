"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, ShieldCheck, ShieldAlert, Sparkles, ShoppingBag, LogIn, LogOut } from "lucide-react";
import { useStorefront } from "@/context/StorefrontContext";

export const TopNav: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { currency, setCurrency, wishlist } = useStorefront();
  const [isAdminCookieSet, setIsAdminCookieSet] = useState(false);

  // Read cookie on mount and path changes
  useEffect(() => {
    const checkCookie = () => {
      const match = document.cookie.match(/(^| )admin_token=([^;]+)/);
      setIsAdminCookieSet(!!match);
    };
    checkCookie();
  }, [pathname]);

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
      });
      if (res.ok) {
        setIsAdminCookieSet(false);
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to logout:", err);
    }
  };

  return (
    <header className="sticky top-0 w-full bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-150 dark:border-zinc-800 z-50 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
          <div className="bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 p-2 rounded-xl">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
            Bindaas Shopping
          </span>
        </Link>

        {/* Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${pathname === "/"
              ? "text-zinc-900 dark:text-white"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
          >
            Storefront
          </Link>
          <Link
            href="/shop"
            className={`text-sm font-medium transition-colors ${pathname.startsWith("/shop")
              ? "text-zinc-900 dark:text-white"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
          >
            Shop All
          </Link>
          <Link
            href="/admin"
            className={`text-sm font-medium transition-colors flex items-center gap-1 ${pathname.startsWith("/admin")
              ? "text-zinc-900 dark:text-white"
              : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
          >
            Admin Panel
          </Link>
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-4">
          {/* Currency Select */}
          <div className="flex items-center gap-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 px-2.5 py-1 rounded-xl">
            <span className="text-[10px] uppercase font-bold text-zinc-400 ">Currency</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as any)}
              className="text-xs font-semibold bg-transparent border-none outline-none text-zinc-500 cursor-pointer"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="INR">INR (₹)</option>
            </select>
          </div>

          {/* Wishlist Link */}
          <Link href="/wishlist" className="relative p-2 text-zinc-650 hover:text-rose-500 dark:text-zinc-400 dark:hover:text-rose-400 transition-colors">
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 text-[9px] font-bold text-white bg-rose-500 rounded-full border border-white dark:border-zinc-950">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Authentication flow buttons */}
          {isAdminCookieSet ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-850 text-xs font-semibold transition-all duration-200"
            >
              <LogOut className="w-4 h-4 text-red-500" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-950 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:border-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 text-xs font-semibold transition-all duration-200 shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
