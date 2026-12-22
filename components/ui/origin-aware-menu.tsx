"use client";

import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type MenuRootProps = React.ComponentProps<typeof DropdownMenu>;
type MenuTriggerProps = React.ComponentProps<typeof DropdownMenuTrigger>;
type MenuItemProps = React.ComponentProps<typeof DropdownMenuItem>;
type MenuSeparatorProps = React.ComponentProps<typeof DropdownMenuSeparator>;
type MenuContentProps = MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >;

export type OriginAwareMenuProps = MenuRootProps & {
  duration?: number;
};

type OriginAwareMenuContextValue = {
  duration: number;
  triggerRef: React.RefObject<HTMLElement | null>;
  actionsRef: React.RefObject<MenuPrimitive.Root.Actions | null>;
  open: boolean;
};

type Box = {
  width: number;
  height: number;
  radius: string;
};

const OriginAwareMenuContext =
  React.createContext<OriginAwareMenuContextValue | null>(null);

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function nonNegative(value: number) {
  return value < 0 ? 0 : value;
}

function useOriginAwareMenu() {
  const context = React.useContext(OriginAwareMenuContext);
  if (!context) {
    throw new Error("OriginAwareMenu components must be used within OriginAwareMenu.");
  }
  return context;
}

function OriginAwareMenu({
  duration = 280,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  actionsRef: actionsRefProp,
  ...props
}: OriginAwareMenuProps) {
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const innerActionsRef = React.useRef<MenuPrimitive.Root.Actions | null>(null);
  const actionsRef = actionsRefProp ?? innerActionsRef;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const safeDuration = nonNegative(duration);

  const contextValue = React.useMemo(
    () => ({
      duration: safeDuration,
      triggerRef,
      actionsRef,
      open,
    }),
    [actionsRef, open, safeDuration]
  );

  return (
    <OriginAwareMenuContext.Provider value={contextValue}>
      <DropdownMenu
        actionsRef={actionsRef}
        open={openProp}
        defaultOpen={defaultOpen}
        onOpenChange={(next, details) => {
          if (openProp === undefined) setUncontrolledOpen(next);
          if (!next && !prefersReducedMotion() && safeDuration > 0) {
            details.preventUnmountOnClose();
          }
          onOpenChange?.(next, details);
        }}
        {...props}
      />
    </OriginAwareMenuContext.Provider>
  );
}

function OriginAwareMenuTrigger({
  className,
  ...props
}: MenuTriggerProps) {
  const { triggerRef } = useOriginAwareMenu();
  return (
    <DropdownMenuTrigger
      ref={triggerRef as React.Ref<HTMLButtonElement>}
      data-slot="origin-aware-menu-trigger"
      className={cn(
        "inline-flex h-8 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

function readRadius(element: HTMLElement) {
  const radius = window.getComputedStyle(element).borderRadius;
  return radius && radius !== "0px" ? radius : "8px";
}

function readBox(element: HTMLElement, fallbackRadius: string): Box {
  const rect = element.getBoundingClientRect();
  return {
    width: Number.parseFloat(element.style.width) || rect.width,
    height: Number.parseFloat(element.style.height) || rect.height,
    radius: element.style.borderRadius || fallbackRadius,
  };
}

function OriginAwareMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  children,
  style,
  ...props
}: MenuContentProps) {
  const { duration, triggerRef, actionsRef, open } = useOriginAwareMenu();
  const popupRef = React.useRef<HTMLDivElement | null>(null);
  const itemsRef = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef(0);
  const [popupReady, setPopupReady] = React.useState(0);
  const reduced = prefersReducedMotion();
  const [resolvedSide, setResolvedSide] = React.useState<"bottom" | "top">(
    side === "top" ? "top" : "bottom"
  );

  const stopLoop = React.useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  const setPopupNode = React.useCallback((node: HTMLDivElement | null) => {
    popupRef.current = node;
    setPopupReady((current) => current + 1);
  }, []);

  React.useLayoutEffect(() => {
    const popup = popupRef.current;
    if (!popup) return;

    const reduce = prefersReducedMotion() || duration === 0;
    popup.dataset.reducedMotion = reduce ? "true" : "false";

    const trigger = triggerRef.current;
    const triggerBox = trigger?.getBoundingClientRect();
    const canMeasure =
      !!triggerBox && triggerBox.width >= 1 && triggerBox.height >= 1;
    const current = readBox(popup, "8px");
    const hadInlineBox = popup.style.width !== "";

    popup.style.width = "max-content";
    popup.style.height = "auto";
    popup.style.minWidth = "0px";
    const natural = popup.getBoundingClientRect();
    const end = {
      width: natural.width || popup.scrollWidth,
      height: natural.height || popup.scrollHeight,
    };

    let nextSide: "bottom" | "top" = side === "top" ? "top" : "bottom";
    if (canMeasure && side !== "top") {
      const offset = typeof sideOffset === "number" ? sideOffset : 4;
      const spaceBelow = window.innerHeight - (triggerBox.bottom + offset);
      if (spaceBelow < end.height && triggerBox.top > end.height) {
        nextSide = "top";
      }
    }
    if (nextSide !== resolvedSide) {
      setResolvedSide(nextSide);
    }
    popup.dataset.side = nextSide;

    const start: Box = canMeasure
      ? {
          width: triggerBox.width,
          height: triggerBox.height,
          radius: readRadius(trigger!),
        }
      : { width: end.width, height: end.height, radius: "8px" };

    const apply = (
      width: number,
      height: number,
      radius: string,
      itemOpacity: number
    ) => {
      popup.style.width = `${width}px`;
      popup.style.height = `${height}px`;
      popup.style.minWidth = "0px";
      popup.style.borderRadius = radius;
      popup.style.overflow = "hidden";
      if (itemsRef.current) {
        itemsRef.current.style.opacity = String(itemOpacity);
      }
    };

    if (reduce || !canMeasure) {
      apply(end.width, end.height, "8px", 1);
      if (!open) actionsRef.current?.unmount();
      return stopLoop;
    }

    const from: Box = open
      ? hadInlineBox
        ? current
        : start
      : current.width >= 1
        ? current
        : { width: end.width, height: end.height, radius: "8px" };
    const to: Box = open
      ? { width: end.width, height: end.height, radius: "8px" }
      : start;

    if (open) {
      apply(from.width, from.height, from.radius, hadInlineBox ? 1 : 0);
    }

    const started = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const width = from.width + (to.width - from.width) * t;
      const height = from.height + (to.height - from.height) * t;
      const radius = t < 1 ? from.radius : to.radius;
      const itemOpacity = open
        ? Math.max(0, (t - 0.5) / 0.5)
        : Math.max(0, 1 - t / 0.5);
      apply(width, height, radius, itemOpacity);
      if (t < 1) {
        frameRef.current = requestAnimationFrame(step);
        return;
      }
      frameRef.current = 0;
      if (!open) actionsRef.current?.unmount();
    };
    frameRef.current = requestAnimationFrame(step);
    return stopLoop;
  }, [
    actionsRef,
    duration,
    open,
    popupReady,
    resolvedSide,
    side,
    sideOffset,
    stopLoop,
    triggerRef,
  ]);

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={resolvedSide}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          {...props}
          ref={setPopupNode}
          data-slot="origin-aware-menu-content"
          data-side={resolvedSide}
          data-reduced-motion={reduced ? "true" : "false"}
          className={cn(
            "z-50 min-w-0 overflow-hidden rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none",
            className
          )}
          style={style}
        >
          <div ref={itemsRef} data-slot="origin-aware-menu-items">
            {children}
          </div>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function OriginAwareMenuItem({ className, ...props }: MenuItemProps) {
  return (
    <DropdownMenuItem
      data-slot="origin-aware-menu-item"
      className={className}
      {...props}
    />
  );
}

function OriginAwareMenuSeparator({ className, ...props }: MenuSeparatorProps) {
  return (
    <DropdownMenuSeparator
      data-slot="origin-aware-menu-separator"
      className={className}
      {...props}
    />
  );
}

export {
  OriginAwareMenu,
  OriginAwareMenuTrigger,
  OriginAwareMenuContent,
  OriginAwareMenuItem,
  OriginAwareMenuSeparator,
};
