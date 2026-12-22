"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDownIcon } from "lucide-react";
import {
  OriginAwareMenu,
  OriginAwareMenuContent,
  OriginAwareMenuItem,
  OriginAwareMenuTrigger,
} from "@/components/ui/origin-aware-menu";
import { SearchExpand } from "@/components/ui/search-expand";

const COMPONENTS = [
  { href: "/docs/hold-to-confirm", label: "Hold to confirm" },
  { href: "/docs/toggle-squash", label: "Toggle squash" },
  { href: "/docs/magnetic-button", label: "Magnetic button" },
  { href: "/docs/tab-pill-glide", label: "Tab pill glide" },
  { href: "/docs/skeleton-handoff", label: "Skeleton handoff" },
  { href: "/docs/button-to-progress", label: "Button to progress" },
  { href: "/docs/origin-aware-menu", label: "Origin aware menu" },
  { href: "/docs/search-expand", label: "Search expand" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const current = COMPONENTS.find((item) => item.href === pathname);
  const [query, setQuery] = React.useState("");
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchKey, setSearchKey] = React.useState(0);
  const needle = query.trim().toLowerCase();
  const matches = COMPONENTS.filter((item) =>
    item.label.toLowerCase().includes(needle)
  );

  const closeSearch = () => {
    setQuery("");
    setSearchOpen(false);
    setSearchKey((key) => key + 1);
  };

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4">
        <Link href="/" className="shrink-0 font-medium">
          SmartUX
        </Link>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
          <div className="relative inline-flex items-center">
            <SearchExpand
              key={searchKey}
              side="right"
              placeholder="Search components"
              value={query}
              onValueChange={setQuery}
              onOpenChange={setSearchOpen}
            />
            {searchOpen ? (
              <div className="absolute top-full right-0 z-50 mt-1 w-max min-w-full max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-background p-1 shadow-sm">
                {matches.length ? (
                  <ul className="flex flex-col">
                    {matches.map((item) => {
                      const active = item.href === pathname;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={
                              active
                                ? "block rounded-md bg-muted px-2 py-1.5 text-sm font-medium"
                                : "block rounded-md px-2 py-1.5 text-sm hover:bg-muted"
                            }
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={closeSearch}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="px-2 py-1.5 text-sm text-muted-foreground">
                    No components
                  </p>
                )}
              </div>
            ) : null}
          </div>
          <nav aria-label="Components">
            <OriginAwareMenu>
              <OriginAwareMenuTrigger className="max-w-[min(100%,12.5rem)] gap-1.5 sm:max-w-none">
                <span className="truncate">{current?.label ?? "Components"}</span>
                <ChevronDownIcon className="size-3.5 opacity-60" />
              </OriginAwareMenuTrigger>
              <OriginAwareMenuContent align="end">
                {COMPONENTS.map((item) => {
                  const active = item.href === pathname;
                  return (
                    <OriginAwareMenuItem
                      key={item.href}
                      render={<Link href={item.href} />}
                      aria-current={active ? "page" : undefined}
                      className={active ? "bg-muted font-medium" : undefined}
                    >
                      {item.label}
                    </OriginAwareMenuItem>
                  );
                })}
              </OriginAwareMenuContent>
            </OriginAwareMenu>
          </nav>
        </div>
      </div>
    </header>
  );
}
