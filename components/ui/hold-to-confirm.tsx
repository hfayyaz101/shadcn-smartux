"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { HoldController } from "@/lib/hold-controller";

type ButtonProps = React.ComponentProps<typeof Button>;

export type HoldToConfirmProps = ButtonProps & {
  duration?: number;
  drainDuration?: number;
  resetDelay?: number;
  fill?: "default";
  holdLabel?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  onConfirm?: () => void;
  onHoldStart?: () => void;
  onHoldEnd?: () => void;
  onCancel?: () => void;
};

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function HoldToConfirm({
  className,
  variant = "destructive",
  duration = 1500,
  drainDuration,
  resetDelay = 0,
  fill = "default",
  holdLabel,
  confirmLabel,
  onConfirm,
  onHoldStart,
  onHoldEnd,
  onCancel,
  disabled,
  children,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
  onKeyDown,
  onKeyUp,
  onClick,
  onBlur,
  ...props
}: HoldToConfirmProps) {
  const resolvedDrain = drainDuration ?? Math.round(duration * 0.7);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const fillRef = React.useRef<HTMLSpanElement | null>(null);
  const fillLabelRef = React.useRef<HTMLSpanElement | null>(null);
  const frameRef = React.useRef<number>(0);
  const controllerRef = React.useRef<HoldController | null>(null);
  const [labelState, setLabelState] = React.useState<
    "idle" | "holding" | "confirmed"
  >("idle");

  const callbacks = React.useRef({
    onConfirm,
    onHoldStart,
    onHoldEnd,
    onCancel,
  });
  React.useEffect(() => {
    callbacks.current = { onConfirm, onHoldStart, onHoldEnd, onCancel };
  }, [onConfirm, onHoldStart, onHoldEnd, onCancel]);

  const paint = React.useCallback(
    (progress: number, phase: HoldController["phase"]) => {
      const button = buttonRef.current;
      const fillEl = fillRef.current;
      if (fillEl) {
        fillEl.style.width = `${progress * 100}%`;
      }
      if (!button) return;

      button.dataset.holdPhase = phase;
      if (phase === "holding" || phase === "confirmed") {
        button.setAttribute("aria-valuemin", "0");
        button.setAttribute("aria-valuemax", "100");
        button.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      } else {
        button.removeAttribute("aria-valuemin");
        button.removeAttribute("aria-valuemax");
        button.removeAttribute("aria-valuenow");
      }

      if (fillLabelRef.current) {
        fillLabelRef.current.style.clipPath = `inset(0 ${(1 - progress) * 100}% 0 0)`;
      }

      setLabelState((current) => {
        const next =
          phase === "holding"
            ? "holding"
            : phase === "confirmed"
              ? "confirmed"
              : phase === "draining" && current === "confirmed"
                ? "confirmed"
                : "idle";
        return current === next ? current : next;
      });
    },
    []
  );

  const stopLoop = React.useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  const runLoop = React.useCallback(() => {
    stopLoop();
    const step = (now: number) => {
      const controller = controllerRef.current;
      if (!controller) return;
      const active = controller.tick(now);
      paint(controller.progress, controller.phase);
      if (active) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        frameRef.current = 0;
      }
    };
    frameRef.current = requestAnimationFrame(step);
  }, [paint, stopLoop]);

  React.useEffect(() => {
    const controller = new HoldController({
      duration,
      drainDuration: resolvedDrain,
      resetDelay,
      instantDrain: prefersReducedMotion(),
      onConfirm: () => callbacks.current.onConfirm?.(),
      onHoldStart: () => callbacks.current.onHoldStart?.(),
      onHoldEnd: () => callbacks.current.onHoldEnd?.(),
      onCancel: () => callbacks.current.onCancel?.(),
    });
    controllerRef.current = controller;
    return () => {
      stopLoop();
      controllerRef.current = null;
    };
  }, [duration, resolvedDrain, resetDelay, stopLoop]);

  React.useEffect(() => {
    controllerRef.current?.setOptions({
      duration,
      drainDuration: resolvedDrain,
      resetDelay,
      instantDrain: prefersReducedMotion(),
      onConfirm: () => callbacks.current.onConfirm?.(),
      onHoldStart: () => callbacks.current.onHoldStart?.(),
      onHoldEnd: () => callbacks.current.onHoldEnd?.(),
      onCancel: () => callbacks.current.onCancel?.(),
    });
  }, [duration, resolvedDrain, resetDelay]);

  const startHold = (now: number) => {
    if (disabled) return;
    if (!controllerRef.current) {
      controllerRef.current = new HoldController({
        duration,
        drainDuration: resolvedDrain,
        resetDelay,
        instantDrain: prefersReducedMotion(),
        onConfirm: () => callbacks.current.onConfirm?.(),
        onHoldStart: () => callbacks.current.onHoldStart?.(),
        onHoldEnd: () => callbacks.current.onHoldEnd?.(),
        onCancel: () => callbacks.current.onCancel?.(),
      });
    }
    const controller = controllerRef.current;
    controller.setOptions({
      duration,
      drainDuration: resolvedDrain,
      resetDelay,
      instantDrain: prefersReducedMotion(),
      onConfirm: () => callbacks.current.onConfirm?.(),
      onHoldStart: () => callbacks.current.onHoldStart?.(),
      onHoldEnd: () => callbacks.current.onHoldEnd?.(),
      onCancel: () => callbacks.current.onCancel?.(),
    });
    controller.press(now);
    paint(controller.progress, controller.phase);
    runLoop();
  };

  const endHold = (now: number) => {
    const controller = controllerRef.current;
    if (!controller) return;
    controller.release(now);
    paint(controller.progress, controller.phase);
    if (controller.phase !== "idle") runLoop();
  };

  const label =
    labelState === "holding" && holdLabel != null
      ? holdLabel
      : labelState === "confirmed" && confirmLabel != null
        ? confirmLabel
        : children;

  return (
    <Button
      ref={buttonRef}
      variant={variant}
      disabled={disabled}
      data-slot="hold-to-confirm"
      data-duration={duration}
      data-fill={fill}
      className={cn("relative overflow-hidden", className)}
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (event.defaultPrevented || disabled) return;
        if (event.button !== 0) return;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // jsdom and some browsers may not support pointer capture.
        }
        startHold(performance.now());
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        endHold(performance.now());
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        endHold(performance.now());
      }}
      onLostPointerCapture={(event) => {
        onLostPointerCapture?.(event);
        endHold(performance.now());
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled) return;
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        if (event.repeat) return;
        startHold(performance.now());
      }}
      onKeyUp={(event) => {
        onKeyUp?.(event);
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        endHold(performance.now());
      }}
      onClick={(event) => {
        event.preventDefault();
        onClick?.(event);
      }}
      onBlur={(event) => {
        onBlur?.(event);
        endHold(performance.now());
      }}
    >
      <span
        ref={fillRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 z-0",
          variant === "outline" ? "bg-destructive" : "bg-destructive/55"
        )}
        style={{ width: "0%" }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {label}
      </span>
      {variant === "outline" ? (
        <span
          ref={fillLabelRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 inline-flex items-center justify-center gap-1.5 text-white"
          style={{ clipPath: "inset(0 100% 0 0)" }}
        >
          {label}
        </span>
      ) : null}
    </Button>
  );
}

export { HoldToConfirm };
