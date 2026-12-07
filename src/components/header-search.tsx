"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

export function HeaderSearch() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const query = params.get("q") || "";

  useEffect(() => {
    if (inputRef.current && inputRef.current.value !== query) {
      inputRef.current.value = query;
    }
  }, [query]);

  function syncQuery(raw: string, navigateIfAway: boolean) {
    const next = new URLSearchParams(pathname === "/" ? params.toString() : "");
    next.delete("limit");
    if (raw.trim()) next.set("q", navigateIfAway ? raw.trim() : raw);
    else next.delete("q");
    const target = next.size ? `/?${next}` : "/";

    if (pathname === "/") {
      window.history.replaceState(null, "", target);
      if (raw.trim() && window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
    } else if (navigateIfAway) {
      router.push(target);
    }
  }

  return (
    <form
      className="header-search"
      action="/"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        syncQuery(inputRef.current?.value || "", true);
      }}
    >
      <Search size={18} aria-hidden="true" />
      <input
        ref={inputRef}
        name="q"
        type="search"
        defaultValue={query}
        onChange={(e) => syncQuery(e.target.value, false)}
        placeholder="Cari produk atau brand…"
        aria-label="Cari produk atau brand"
        maxLength={100}
      />
      <button type="submit" aria-label="Cari">Cari</button>
    </form>
  );
}
