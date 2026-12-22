"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type TabsProps = React.ComponentProps<typeof Tabs>;
type TabsListProps = React.ComponentProps<typeof TabsList>;
type TabsTriggerProps = React.ComponentProps<typeof TabsTrigger>;
type TabsContentProps = React.ComponentProps<typeof TabsContent>;

export type TabPillGlideProps = TabsProps & {
  duration?: number;
};

type PillBox = {
  left: number;
  width: number;
};

const FRONT_MS = 220;
const BACK_DELAY_MS = 90;

const TabPillGlideContext = React.createContext({ duration: 380 });

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function nonNegative(value: number) {
  return value < 0 ? 0 : value;
}

function TabPillGlide({
  duration = 380,
  className,
  ...props
}: TabPillGlideProps) {
  const safeDuration = nonNegative(duration);
  const contextValue = React.useMemo(
    () => ({ duration: safeDuration }),
    [safeDuration]
  );
  return (
    <TabPillGlideContext.Provider value={contextValue}>
      <Tabs className={className} {...props} />
    </TabPillGlideContext.Provider>
  );
}

function TabPillGlideList({
  className,
  children,
  activateOnFocus = true,
  ...props
}: TabsListProps) {
  const { duration } = React.useContext(TabPillGlideContext);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const pillRef = React.useRef<HTMLSpanElement | null>(null);
  const timeoutRef = React.useRef<number[]>([]);
  const frameRef = React.useRef<number | null>(null);
  const glidingRef = React.useRef(false);
  const activeValueRef = React.useRef<string | null>(null);
  const readyRef = React.useRef(false);

  const clearTimers = React.useCallback(() => {
    timeoutRef.current.forEach((id) => window.clearTimeout(id));
    timeoutRef.current = [];
    if (frameRef.current != null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const paintInk = React.useCallback(() => {
    const list = listRef.current;
    const pill = pillRef.current;
    if (!list || !pill) return;

    const pillRect = pill.getBoundingClientRect();
    const hidden = pill.style.opacity === "0" || pillRect.width === 0;

    list
      .querySelectorAll<HTMLElement>("[data-slot=tab-pill-glide-trigger]")
      .forEach((trigger) => {
        const ink = trigger.querySelector<HTMLElement>(
          "[data-slot=tab-pill-glide-ink]"
        );
        if (!ink) return;
        if (hidden) {
          ink.style.clipPath = "inset(0 100% 0 0)";
          return;
        }

        const rect = trigger.getBoundingClientRect();
        const overlapLeft = Math.max(rect.left, pillRect.left);
        const overlapRight = Math.min(rect.right, pillRect.right);
        const overlapTop = Math.max(rect.top, pillRect.top);
        const overlapBottom = Math.min(rect.bottom, pillRect.bottom);
        if (overlapRight <= overlapLeft || overlapBottom <= overlapTop) {
          ink.style.clipPath = "inset(0 100% 0 0)";
          return;
        }

        ink.style.clipPath = `inset(${overlapTop - rect.top}px ${rect.right - overlapRight}px ${rect.bottom - overlapBottom}px ${overlapLeft - rect.left}px)`;
      });
  }, []);

  const startInkLoop = React.useCallback(() => {
    const tick = () => {
      paintInk();
      if (glidingRef.current) {
        frameRef.current = window.requestAnimationFrame(tick);
      } else {
        frameRef.current = null;
      }
    };
    if (frameRef.current != null) {
      window.cancelAnimationFrame(frameRef.current);
    }
    frameRef.current = window.requestAnimationFrame(tick);
  }, [paintInk]);

  const readTriggerBox = React.useCallback((trigger: HTMLElement): PillBox => {
    const list = listRef.current;
    if (!list) return { left: 0, width: 0 };
    const listRect = list.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    return {
      left: triggerRect.left - listRect.left,
      width: triggerRect.width,
    };
  }, []);

  const readPillBox = React.useCallback((): PillBox => {
    const list = listRef.current;
    const pill = pillRef.current;
    if (!list || !pill) return { left: 0, width: 0 };
    const listRect = list.getBoundingClientRect();
    const pillRect = pill.getBoundingClientRect();
    if (pillRect.width === 0) {
      return {
        left: Number.parseFloat(pill.style.left || "0"),
        width: Number.parseFloat(pill.style.width || "0"),
      };
    }
    return {
      left: pillRect.left - listRect.left,
      width: pillRect.width,
    };
  }, []);

  const snapPill = React.useCallback((box: PillBox | null) => {
    const pill = pillRef.current;
    if (!pill) return;
    pill.style.transition = "none";
    if (!box) {
      pill.style.opacity = "0";
      paintInk();
      return;
    }
    pill.style.opacity = "1";
    pill.style.left = `${box.left}px`;
    pill.style.width = `${box.width}px`;
    paintInk();
  }, [paintInk]);

  const glideTo = React.useCallback(
    (from: PillBox, to: PillBox) => {
      const pill = pillRef.current;
      if (!pill) return;

      const reduced = prefersReducedMotion();
      const scale = reduced ? 0.6 : 1;
      const frontMs = Math.round(FRONT_MS * scale);
      const backMs = Math.round(duration * scale);
      const delayMs = Math.round((reduced ? 40 : BACK_DELAY_MS) * scale);
      const goingRight = to.left >= from.left;

      glidingRef.current = true;
      clearTimers();
      pill.style.opacity = "1";
      startInkLoop();

      if (goingRight) {
        pill.style.transition = `width ${frontMs}ms cubic-bezier(.2,.8,.2,1)`;
        pill.style.left = `${from.left}px`;
        pill.style.width = `${to.left + to.width - from.left}px`;
      } else {
        pill.style.transition = `left ${frontMs}ms cubic-bezier(.2,.8,.2,1), width ${frontMs}ms cubic-bezier(.2,.8,.2,1)`;
        pill.style.left = `${to.left}px`;
        pill.style.width = `${from.left + from.width - to.left}px`;
      }

      const settleId = window.setTimeout(() => {
        pill.style.transition = `left ${backMs}ms cubic-bezier(.2,.8,.2,1), width ${backMs}ms cubic-bezier(.2,.8,.2,1)`;
        pill.style.left = `${to.left}px`;
        pill.style.width = `${to.width}px`;
        const doneId = window.setTimeout(() => {
          glidingRef.current = false;
          snapPill(to);
        }, backMs);
        timeoutRef.current.push(doneId);
      }, delayMs);
      timeoutRef.current.push(settleId);
    },
    [clearTimers, duration, snapPill, startInkLoop]
  );

  const syncPill = React.useCallback(
    (animate: boolean) => {
      const list = listRef.current;
      if (!list) return;
      const active = list.querySelector<HTMLElement>(
        "[data-slot=tab-pill-glide-trigger][data-active]"
      );
      if (!active) {
        activeValueRef.current = null;
        snapPill(null);
        paintInk();
        return;
      }

      const nextValue =
        active.getAttribute("data-value") ??
        active.querySelector("[data-slot=tab-pill-glide-label]")?.textContent ??
        active.textContent;
      const nextBox = readTriggerBox(active);
      if (!readyRef.current || !animate || nextValue === activeValueRef.current) {
        if (!glidingRef.current) snapPill(nextBox);
        activeValueRef.current = nextValue;
        readyRef.current = true;
        return;
      }

      const from = readPillBox();
      activeValueRef.current = nextValue;
      glideTo(from, nextBox);
    },
    [glideTo, paintInk, readPillBox, readTriggerBox, snapPill]
  );

  React.useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    syncPill(false);

    const mutation = new MutationObserver(() => syncPill(true));
    mutation.observe(list, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-active", "aria-selected"],
    });

    const resize =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            if (!glidingRef.current) syncPill(false);
            else paintInk();
          });
    resize?.observe(list);

    return () => {
      mutation.disconnect();
      resize?.disconnect();
      clearTimers();
    };
  }, [clearTimers, paintInk, syncPill]);

  return (
    <TabsList
      {...props}
      ref={listRef}
      activateOnFocus={activateOnFocus}
      data-slot="tab-pill-glide-list"
      className={cn("relative", className)}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        data-slot="tab-pill-glide-pill"
        className="pointer-events-none absolute top-[3px] bottom-[3px] left-0 z-0 rounded-md bg-foreground opacity-0"
      />
      {children}
    </TabsList>
  );
}

function TabPillGlideTrigger({
  className,
  children,
  ...props
}: TabsTriggerProps) {
  return (
    <TabsTrigger
      {...props}
      data-slot="tab-pill-glide-trigger"
      className={cn(
        "relative z-10 text-foreground/60 transition-none hover:text-foreground data-active:bg-transparent data-active:text-foreground/60 data-active:shadow-none dark:text-muted-foreground dark:hover:text-foreground dark:data-active:border-transparent dark:data-active:bg-transparent dark:data-active:text-muted-foreground",
        className
      )}
    >
      <span data-slot="tab-pill-glide-label" className="relative z-10">
        {children}
      </span>
      <span
        aria-hidden="true"
        data-slot="tab-pill-glide-ink"
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-background"
        style={{ clipPath: "inset(0 100% 0 0)" }}
      >
        {children}
      </span>
    </TabsTrigger>
  );
}

function TabPillGlideContent(props: TabsContentProps) {
  return <TabsContent {...props} data-slot="tab-pill-glide-content" />;
}

export {
  TabPillGlide,
  TabPillGlideList,
  TabPillGlideTrigger,
  TabPillGlideContent,
};
