"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type ButtonProps = React.ComponentProps<typeof Button>;

export type MagneticButtonProps = ButtonProps & {
  strength?: number;
  labelStrength?: number;
  radius?: number;
  idleDrift?: boolean;
};

const RETURN_MS = 280;
const REDUCED_SCALE = 0.45;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function nonNegative(value: number) {
  return value < 0 ? 0 : value;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function labelTravelLimit(
  button: HTMLButtonElement | null,
  label: HTMLSpanElement | null
) {
  if (!button || !label) return { x: 0, y: 0 };
  return {
    x: Math.max(0, (button.clientWidth - label.offsetWidth) / 2),
    y: Math.max(0, (button.clientHeight - label.offsetHeight) / 2),
  };
}

function MagneticButton({
  className,
  strength = 0.35,
  labelStrength = 0.55,
  radius = 96,
  idleDrift = false,
  disabled,
  children,
  ...props
}: MagneticButtonProps) {
  const fieldRef = React.useRef<HTMLSpanElement | null>(null);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const labelRef = React.useRef<HTMLSpanElement | null>(null);
  const frameRef = React.useRef(0);
  const pointerRef = React.useRef<{ x: number; y: number } | null>(null);
  const currentRef = React.useRef({ x: 0, y: 0, lx: 0, ly: 0 });
  const returnRef = React.useRef<{
    start: number;
    from: { x: number; y: number; lx: number; ly: number };
  } | null>(null);

  const safeStrength = nonNegative(strength);
  const safeLabelStrength = nonNegative(labelStrength);
  const safeRadius = nonNegative(radius);

  const stopLoop = React.useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  const paint = React.useCallback(() => {
    const button = buttonRef.current;
    const label = labelRef.current;
    const current = currentRef.current;
    if (button) {
      button.style.transform = `translate(${current.x}px, ${current.y}px)`;
    }
    if (label) {
      label.style.transform = `translate(${current.lx}px, ${current.ly}px)`;
    }
  }, []);

  const startLoop = React.useCallback(() => {
    if (frameRef.current) return;

    const tick = (now: number) => {
      const field = fieldRef.current;
      const reduced = prefersReducedMotion();
      const motionScale = reduced ? REDUCED_SCALE : 1;
      const driftOn = idleDrift && !reduced && !disabled;
      let target = { x: 0, y: 0, lx: 0, ly: 0 };
      let tracking = false;

      if (field && !disabled && pointerRef.current) {
        const rect = field.getBoundingClientRect();
        const { x, y } = pointerRef.current;
        const inside =
          x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

        if (inside) {
          tracking = true;
          returnRef.current = null;
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.hypot(dx, dy);
          const maxDist = Math.max(1, Math.hypot(rect.width / 2, rect.height / 2));
          const reach = clamp(1 - dist / maxDist, 0, 1);
          const pull = safeStrength * motionScale * reach;
          const labelPull = safeLabelStrength * motionScale * reach;
          target = {
            x: clamp(dx * pull, -safeRadius, safeRadius),
            y: clamp(dy * pull, -safeRadius, safeRadius),
            lx: clamp(dx * labelPull, -safeRadius, safeRadius),
            ly: clamp(dy * labelPull, -safeRadius, safeRadius),
          };
        }
      }

      if (!tracking && driftOn) {
        tracking = true;
        returnRef.current = null;
        const wave = now / 1000;
        target = {
          x: Math.sin(wave * 1.4) * 4,
          y: Math.cos(wave * 1.1) * 3,
          lx: Math.sin(wave * 1.4 + 0.4) * 3,
          ly: Math.cos(wave * 1.1 + 0.4) * 2,
        };
      }

      const current = currentRef.current;
      const labelLimit = labelTravelLimit(buttonRef.current, labelRef.current);
      target.lx = clamp(target.lx, -labelLimit.x, labelLimit.x);
      target.ly = clamp(target.ly, -labelLimit.y, labelLimit.y);

      if (tracking) {
        current.x += (target.x - current.x) * 0.28;
        current.y += (target.y - current.y) * 0.28;
        current.lx += (target.lx - current.lx) * 0.28;
        current.ly += (target.ly - current.ly) * 0.28;
        current.lx = clamp(current.lx, -labelLimit.x, labelLimit.x);
        current.ly = clamp(current.ly, -labelLimit.y, labelLimit.y);
      } else {
        if (!returnRef.current) {
          returnRef.current = { start: now, from: { ...current } };
        }
        const t = Math.min(1, (now - returnRef.current.start) / RETURN_MS);
        const eased = 1 - (1 - t) ** 3;
        current.x = returnRef.current.from.x * (1 - eased);
        current.y = returnRef.current.from.y * (1 - eased);
        current.lx = returnRef.current.from.lx * (1 - eased);
        current.ly = returnRef.current.from.ly * (1 - eased);
        if (t >= 1) {
          current.x = 0;
          current.y = 0;
          current.lx = 0;
          current.ly = 0;
          returnRef.current = null;
          paint();
          frameRef.current = 0;
          return;
        }
      }

      paint();
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
  }, [disabled, idleDrift, paint, safeLabelStrength, safeRadius, safeStrength]);

  React.useEffect(() => {
    paint();
    if (idleDrift && !disabled && !prefersReducedMotion()) startLoop();

    const onPointerMove = (event: PointerEvent) => {
      if (disabled || event.pointerType === "touch") return;
      pointerRef.current = { x: event.clientX, y: event.clientY };
      startLoop();
    };

    const onPointerLeaveWindow = () => {
      pointerRef.current = null;
      startLoop();
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("blur", onPointerLeaveWindow);
    document.addEventListener("pointerleave", onPointerLeaveWindow);

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", onPointerLeaveWindow);
      document.removeEventListener("pointerleave", onPointerLeaveWindow);
    };
  }, [disabled, idleDrift, paint, startLoop, stopLoop]);

  return (
    <span
      ref={fieldRef}
      data-slot="magnetic-button"
      className="relative inline-flex"
      style={{ padding: safeRadius, margin: -safeRadius }}
    >
      <Button
        ref={buttonRef}
        disabled={disabled}
        className={cn("will-change-transform", className)}
        {...props}
      >
        <span
          ref={labelRef}
          data-slot="magnetic-button-label"
          className="inline-flex items-center gap-1.5 will-change-transform"
        >
          {children}
        </span>
      </Button>
    </span>
  );
}

export { MagneticButton };
