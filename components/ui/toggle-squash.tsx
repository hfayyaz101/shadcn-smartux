"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

type SwitchProps = React.ComponentProps<typeof Switch>;

export type ToggleSquashProps = SwitchProps & {
  stretch?: number;
  children?: React.ReactNode;
};

const SETTLE_MS = 220;
const CLICK_SLOP = 4;
const TRACK_PAD = 3;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function ToggleSquash({
  className,
  stretch = 0.38,
  checked,
  defaultChecked = false,
  disabled,
  onCheckedChange,
  children,
  id,
  ...props
}: ToggleSquashProps) {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;
  const isControlled = checked !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState(defaultChecked);
  const isChecked = isControlled ? checked : uncontrolled;

  const trackRef = React.useRef<HTMLSpanElement | null>(null);
  const knobRef = React.useRef<HTMLSpanElement | null>(null);
  const frameRef = React.useRef(0);
  const progressRef = React.useRef(isChecked ? 1 : 0);
  const draggingRef = React.useRef(false);
  const movedRef = React.useRef(false);
  const suppressClickRef = React.useRef(false);
  const startXRef = React.useRef(0);
  const startProgressRef = React.useRef(0);
  const checkedRef = React.useRef(isChecked);

  const stopLoop = React.useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  const travel = React.useCallback(() => {
    const track = trackRef.current;
    const knob = knobRef.current;
    if (!track || !knob) return 20;
    return Math.max(1, track.clientWidth - knob.offsetWidth - TRACK_PAD * 2);
  }, []);

  const paint = React.useCallback(
    (progress: number, amount: number) => {
      const knob = knobRef.current;
      if (!knob) return;
      const x = progress * travel();
      const scaleX = 1 + amount;
      const scaleY = 1 - amount * 0.45;
      knob.style.transform = `translateX(${x}px) scale(${scaleX}, ${scaleY})`;
    },
    [travel]
  );

  const settle = React.useCallback(
    (target: 0 | 1) => {
      stopLoop();
      if (prefersReducedMotion()) {
        progressRef.current = target;
        paint(target, 0);
        return;
      }

      const from = progressRef.current;
      const start = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / SETTLE_MS);
        const eased = 1 - (1 - t) ** 3;
        const progress = from + (target - from) * eased;
        const amount = stretch * Math.sin(Math.PI * t) * 0.7;
        progressRef.current = progress;
        paint(progress, t < 1 ? amount : 0);
        if (t < 1) {
          frameRef.current = requestAnimationFrame(tick);
        } else {
          frameRef.current = 0;
          progressRef.current = target;
          paint(target, 0);
        }
      };

      frameRef.current = requestAnimationFrame(tick);
    },
    [paint, stopLoop, stretch]
  );

  const commit = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onCheckedChange?.(next, {
        reason: "none",
      } as never);
    },
    [isControlled, onCheckedChange]
  );

  React.useEffect(() => {
    checkedRef.current = isChecked;
  }, [isChecked]);

  React.useEffect(() => {
    paint(progressRef.current, 0);
    return stopLoop;
  }, [paint, stopLoop]);

  React.useEffect(() => {
    if (draggingRef.current) return;
    settle(isChecked ? 1 : 0);
  }, [isChecked, settle]);

  const onPointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (disabled || event.button > 0) return;
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = event.clientX;
    startProgressRef.current = progressRef.current;
    stopLoop();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom may not support pointer capture.
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (!draggingRef.current || disabled) return;
    const deltaPx = event.clientX - startXRef.current;
    if (Math.abs(deltaPx) > CLICK_SLOP) movedRef.current = true;
    if (!movedRef.current) return;

    const next = Math.min(
      1,
      Math.max(0, startProgressRef.current + deltaPx / travel())
    );
    const speed = Math.min(1, Math.abs(deltaPx) / travel());
    progressRef.current = next;
    paint(next, stretch * (0.35 + speed * 0.65));
  };

  const endDrag = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    suppressClickRef.current = true;
    event.preventDefault();

    if (!movedRef.current) {
      const next = !checkedRef.current;
      settle(next ? 1 : 0);
      commit(next);
      return;
    }

    const next = progressRef.current >= 0.5;
    settle(next ? 1 : 0);
    if (next !== checkedRef.current) commit(next);
  };

  const control = (
    <span
      ref={trackRef}
      data-slot="toggle-squash"
      className="relative inline-flex touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        if (!suppressClickRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClickRef.current = false;
      }}
    >
      <Switch
        id={switchId}
        checked={isChecked}
        disabled={disabled}
        className={cn(
          "h-8 w-[52px] data-[size=default]:h-8 data-[size=default]:w-[52px] [&_[data-slot=switch-thumb]]:opacity-0",
          className
        )}
        onCheckedChange={(next, details) => {
          if (!isControlled) setUncontrolled(next);
          onCheckedChange?.(next, details);
        }}
        {...props}
      />
      <span
        ref={knobRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] left-[3px] size-[26px] rounded-full bg-background shadow-sm"
      />
    </span>
  );

  if (!children) return control;

  return (
    <label
      htmlFor={switchId}
      className={cn(
        "inline-flex items-center gap-3 text-sm",
        disabled && "cursor-not-allowed opacity-50"
      )}
    >
      {control}
      <span>{children}</span>
    </label>
  );
}

export { ToggleSquash };
