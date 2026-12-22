"use client";

import * as React from "react";
import { SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_SIZE = 32;
const FALLBACK_FIELD_WIDTH = 220;
const VIEWPORT_PAD = 16;

function layoutHost(root: HTMLElement) {
  const width = root.getBoundingClientRect().width;
  let host = root.parentElement?.parentElement ?? null;
  while (host) {
    if (host.getBoundingClientRect().width > width + 1) return host;
    host = host.parentElement;
  }
  return null;
}

function availableWidth(root: HTMLElement, side: "left" | "right") {
  const rect = root.getBoundingClientRect();
  let minLeft = VIEWPORT_PAD;
  let maxRight = window.innerWidth - VIEWPORT_PAD;
  const host = layoutHost(root);
  if (host) {
    const hostRect = host.getBoundingClientRect();
    minLeft = Math.max(minLeft, hostRect.left);
    maxRight = Math.min(maxRight, hostRect.right);
  }
  if (side === "right") {
    return Math.max(ICON_SIZE, rect.right - minLeft);
  }
  return Math.max(ICON_SIZE, maxRight - rect.left);
}

export type SearchExpandProps = Omit<
  React.ComponentProps<"input">,
  "size" | "value" | "defaultValue" | "onChange"
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;
  side?: "left" | "right";
  duration?: number;
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function nonNegative(value: number) {
  return value < 0 ? 0 : value;
}

function SearchExpand({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onOpenChange,
  side = "right",
  duration = 280,
  placeholder = "Search",
  disabled = false,
  className,
  onBlur,
  onKeyDown,
  ...props
}: SearchExpandProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const sizerRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const iconRef = React.useRef<HTMLSpanElement | null>(null);
  const frameRef = React.useRef(0);
  const widthRef = React.useRef(ICON_SIZE);
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const [open, setOpen] = React.useState(false);
  const [closing, setClosing] = React.useState(false);
  const value = valueProp ?? uncontrolled;
  const safeDuration = nonNegative(duration);
  const present = open || closing;

  const stopLoop = React.useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  const setValue = (next: string) => {
    if (valueProp === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const openField = () => {
    if (disabled) return;
    setClosing(false);
    setOpen(true);
    onOpenChange?.(true);
  };

  const closeField = () => {
    setOpen(false);
    onOpenChange?.(false);
    if (prefersReducedMotion() || safeDuration === 0) {
      setClosing(false);
      return;
    }
    setClosing(true);
  };

  React.useLayoutEffect(() => {
    const root = rootRef.current;
    const icon = iconRef.current;
    const input = inputRef.current;
    if (!root) return;

    const reduce = prefersReducedMotion() || safeDuration === 0;
    root.dataset.reducedMotion = reduce ? "true" : "false";

    const measured = sizerRef.current?.getBoundingClientRect();
    const canMeasure = !!measured && measured.width >= ICON_SIZE;
    const naturalWidth = canMeasure ? measured.width : FALLBACK_FIELD_WIDTH;
    const endWidth = Math.min(naturalWidth, availableWidth(root, side));
    const endHeight = canMeasure ? measured.height : ICON_SIZE;

    const apply = (width: number, t: number, opening: boolean) => {
      widthRef.current = width;
      root.style.width = `${width}px`;
      root.style.height = `${endHeight}px`;
      root.style.overflow = "hidden";
      if (icon) {
        const travel = Math.max(0, width - ICON_SIZE);
        icon.style.transform = `translateX(${side === "left" ? travel : 0}px)`;
      }
      if (input) {
        const fade = opening
          ? Math.max(0, (t - 0.5) / 0.5)
          : Math.max(0, 1 - t / 0.5);
        input.style.opacity = String(fade);
      }
    };

    if (!present) {
      apply(ICON_SIZE, 1, false);
      return stopLoop;
    }

    if (reduce || !canMeasure) {
      apply(open ? endWidth : ICON_SIZE, 1, open);
      return stopLoop;
    }

    const from = widthRef.current || ICON_SIZE;
    const to = open ? endWidth : ICON_SIZE;
    const started = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - started) / safeDuration);
      apply(from + (to - from) * t, t, open);
      if (t < 1) {
        frameRef.current = requestAnimationFrame(step);
        return;
      }
      frameRef.current = 0;
      if (!open) setClosing(false);
    };

    apply(from, 0, open);
    frameRef.current = requestAnimationFrame(step);
    return stopLoop;
  }, [open, present, safeDuration, side, stopLoop]);

  const wasPresentRef = React.useRef(false);

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open, present]);

  React.useEffect(() => {
    if (wasPresentRef.current && !present) {
      buttonRef.current?.focus();
    }
    wasPresentRef.current = present;
  }, [present]);

  React.useEffect(() => stopLoop, [stopLoop]);

  return (
    <div
      className={cn(
        "inline-flex",
        side === "right" ? "justify-end" : "justify-start",
        className
      )}
    >
      <div
        ref={rootRef}
        data-slot="search-expand"
        data-side={side}
        className="relative inline-flex h-8 items-center overflow-hidden rounded-lg border border-border bg-background"
      >
        <div
          ref={sizerRef}
          data-slot="search-expand-sizer"
          aria-hidden="true"
          className="pointer-events-none invisible absolute flex h-8 items-center whitespace-nowrap px-2 text-sm"
        >
          <span className="size-4 shrink-0" />
          <span className="px-2">{placeholder}</span>
          <span className="w-24" />
        </div>
        <span
          ref={iconRef}
          className="pointer-events-none absolute top-0 left-0 z-10 flex size-8 items-center justify-center text-muted-foreground"
        >
          <SearchIcon className="size-4" />
        </span>
        {present ? (
          <input
            {...props}
            ref={inputRef}
            type="search"
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              "h-8 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground",
              side === "left" ? "pr-8 pl-2" : "pr-2 pl-8"
            )}
            onChange={(event) => setValue(event.target.value)}
            onBlur={(event) => {
              onBlur?.(event);
              if (!event.currentTarget.value) closeField();
            }}
            onKeyDown={(event) => {
              onKeyDown?.(event);
              if (event.key === "Escape") {
                event.preventDefault();
                closeField();
              }
            }}
          />
        ) : null}
        <button
          ref={buttonRef}
          type="button"
          aria-label="Search"
          disabled={disabled}
          tabIndex={present ? -1 : 0}
          className={cn(
            "absolute inset-0 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
            present && "pointer-events-none"
          )}
          onClick={openField}
        />
      </div>
    </div>
  );
}

export { SearchExpand };
