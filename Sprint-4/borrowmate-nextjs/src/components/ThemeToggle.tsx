"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useToast } from "./ToastProvider";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const toast = useToast();

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const nextDark = !dark;
    setDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("borrowmate-theme", nextDark ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
    toast.info(nextDark ? "Mode gelap diaktifkan." : "Mode terang diaktifkan.");
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={dark ? "Mode terang" : "Mode gelap"}
      className="relative flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 text-xs font-semibold text-white transition-all duration-200 hover:bg-white/20"
    >
      {dark ? (
        <>
          <Sun className="h-4 w-4 text-sand" aria-hidden="true" />
          <span className="hidden sm:inline">Terang</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-sage" aria-hidden="true" />
          <span className="hidden sm:inline">Gelap</span>
        </>
      )}
    </button>
  );
}
