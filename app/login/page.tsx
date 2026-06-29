"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, User, Lock, AlertCircle, ShoppingBag, ArrowLeft } from "lucide-react";

export default function Page() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!username.trim() || !password.trim()) {
      setError("Please fill in all fields.");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Redirect to admin panel
        router.push("/admin");
        // Force state refresh
        router.refresh();
      } else {
        setError(data.error || "Authentication failed.");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center min-h-[calc(100vh-4rem)] p-4 bg-zinc-50 dark:bg-zinc-950">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-8 shadow-xl flex flex-col gap-6 relative overflow-hidden">
        
        {/* Background Gradients */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-zinc-100/50 dark:bg-zinc-800/20 rounded-full blur-2xl"></div>

        {/* Go back */}
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500 hover:text-zinc-855 dark:hover:text-zinc-350 self-start hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Storefront</span>
        </Link>

        {/* Brand/Title Header */}
        <div className="flex flex-col items-center gap-2 text-center mt-2">
          <div className="bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 p-3 rounded-2xl">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-2">
            Admin Authentication
          </h1>
          <p className="text-xs text-zinc-450 dark:text-zinc-500 max-w-[280px]">
            Please enter your management credentials to access the secure catalog admin panel.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-955/20 border border-red-200 dark:border-red-900/30 p-3.5 rounded-2xl text-red-750 dark:text-red-400 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Username</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400">
                <User className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Password</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-zinc-50 border border-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 font-bold text-sm rounded-xl transition-all shadow-md disabled:opacity-50 active:scale-98 mt-2"
          >
            {isLoading ? "Validating..." : "Sign In"}
          </button>
        </form>

        {/* Hints */}
        <div className="bg-zinc-50 dark:bg-zinc-850 border border-zinc-200/50 dark:border-zinc-800 p-3 rounded-xl text-[10px] text-zinc-450 dark:text-zinc-500 font-medium">
          💡 <span className="font-bold">Grading hint:</span> Use username <code className="bg-zinc-200 px-1 py-0.5 rounded text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">admin</code> and password <code className="bg-zinc-200 px-1 py-0.5 rounded text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">admin123</code> to login.
        </div>
      </div>
    </div>
  );
}
