"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type ButtonProps = React.ComponentProps<typeof Button>;

export type ButtonToProgressMorph = "fill" | "stretch" | "collapse" | "ring";

export type ButtonToProgressProps = ButtonProps & {
  morph?: ButtonToProgressMorph;
  progress?: number;
  duration?: number;
  progressLabel?: React.ReactNode;
  successLabel?: React.ReactNode;
  successDuration?: number;
  error?: boolean;
};

type Phase = "idle" | "running" | "success" | "error" | "returning";

const MORPH_MS = 280;
const RING_SIZE = 40;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function clampProgress(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function idleName(children: React.ReactNode) {
  return typeof children === "string" || typeof children === "number"
    ? String(children)
    : undefined;
}

function ButtonToProgress({
  className,
  morph = "stretch",
  progress,
  duration = 1800,
  progressLabel,
  successLabel = "Done",
  successDuration = 800,
  error = false,
  disabled,
  children,
  onClick,
  style,
  ...props
}: ButtonToProgressProps) {
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const fillRef = React.useRef<HTMLSpanElement | null>(null);
  const ringRef = React.useRef<SVGCircleElement | null>(null);
  const frameRef = React.useRef(0);
  const phaseRef = React.useRef<Phase>("idle");
  const progressRef = React.useRef(0);
  const frozenRef = React.useRef(0);
  const errorFrozenRef = React.useRef(false);
  const liveRef = React.useRef(progress !== undefined);
  const errorRef = React.useRef(error);
  const durationRef = React.useRef(duration);
  const successDurationRef = React.useRef(successDuration);
  const startRef = React.useRef(0);
  const successAtRef = React.useRef(0);
  const returnAtRef = React.useRef(0);
  const idleSizeRef = React.useRef({ width: 0, height: 0 });
  const reducedRef = React.useRef(false);

  const [phase, setPhase] = React.useState<Phase>("idle");
  const [shownProgress, setShownProgress] = React.useState(0);
  const [prevError, setPrevError] = React.useState(error);
  const [prevProgress, setPrevProgress] = React.useState(progress);

  const live = progress !== undefined;
  const reduced = prefersReducedMotion();
  const busy = phase !== "idle";
  const value = Math.round(shownProgress);
  const hideLabel = busy && (morph === "collapse" || morph === "ring");
  const runningLabel =
    progressLabel != null ? progressLabel : `${value}%`;
  const visibleLabel =
    phase === "success"
      ? successLabel
      : phase === "running" || phase === "error" || phase === "returning"
        ? runningLabel
        : children;

  const syncPhase = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  if (error !== prevError || progress !== prevProgress) {
    setPrevError(error);
    setPrevProgress(progress);
    if (phase !== "idle" && phase !== "returning") {
      if (error) {
        if (phase !== "error") setPhase("error");
      } else if (prevError && !error) {
        if (progress === undefined) {
          setPhase(prefersReducedMotion() ? "idle" : "returning");
        } else if (clampProgress(progress) >= 100) {
          setPhase("success");
        } else {
          setPhase("running");
        }
      } else if (
        !error &&
        progress !== undefined &&
        clampProgress(progress) >= 100 &&
        phase === "running"
      ) {
        setPhase("success");
      }
    }
  }

  const stopLoop = React.useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  const paintFill = React.useCallback((next: number) => {
    const pct = clampProgress(next);
    if (fillRef.current) {
      fillRef.current.style.width = `${pct}%`;
    }
    if (ringRef.current) {
      const length = 2 * Math.PI * 16;
      ringRef.current.style.strokeDasharray = `${length}`;
      ringRef.current.style.strokeDashoffset = `${length * (1 - pct / 100)}`;
    }
  }, []);

  const applyShape = React.useCallback(
    (nextPhase: Phase) => {
      const button = buttonRef.current;
      if (!button) return;
      const idle = idleSizeRef.current;
      const morphing =
        nextPhase === "running" ||
        nextPhase === "success" ||
        nextPhase === "error";
      const instant = reducedRef.current;
      button.style.transition = instant
        ? "none"
        : `width ${MORPH_MS}ms ease, height ${MORPH_MS}ms ease, border-radius ${MORPH_MS}ms ease`;

      if (!morphing || instant || morph === "fill") {
        if (idle.width > 0) button.style.width = `${idle.width}px`;
        if (idle.height > 0) button.style.height = `${idle.height}px`;
        button.style.borderRadius = "";
        if (!morphing) {
          button.style.width = "";
          button.style.height = "";
          button.style.transition = "";
        }
        return;
      }

      if (morph === "stretch") {
        button.style.width = `${Math.max(idle.width, 220)}px`;
        button.style.height = `${Math.max(24, idle.height ? idle.height - 4 : 28)}px`;
        button.style.borderRadius = "999px";
        return;
      }

      if (morph === "collapse") {
        button.style.width = `${Math.max(idle.width, 200)}px`;
        button.style.height = "8px";
        button.style.borderRadius = "999px";
        return;
      }

      button.style.width = `${RING_SIZE}px`;
      button.style.height = `${RING_SIZE}px`;
      button.style.borderRadius = "999px";
    },
    [morph]
  );

  const finishIdle = React.useCallback(() => {
    stopLoop();
    progressRef.current = 0;
    setShownProgress(0);
    paintFill(0);
    applyShape("idle");
    syncPhase("idle");
  }, [applyShape, paintFill, stopLoop]);

  const runLoop = React.useCallback(() => {
    stopLoop();
    const step = (now: number) => {
      const current = phaseRef.current;
      if (current === "idle") {
        frameRef.current = 0;
        return;
      }

      let nextValue = progressRef.current;
      if (current === "error") {
        nextValue = frozenRef.current;
      } else if (current === "running") {
        if (liveRef.current) {
          nextValue = clampProgress(progressRef.current);
        } else {
          const elapsed = now - startRef.current;
          nextValue = clampProgress(
            (elapsed / Math.max(1, durationRef.current)) * 100
          );
        }
        progressRef.current = nextValue;
        if (!errorRef.current && nextValue >= 100) {
          successAtRef.current = now;
          phaseRef.current = "success";
          setPhase("success");
          setShownProgress(100);
          paintFill(100);
          applyShape("success");
        } else {
          setShownProgress((prev) =>
            Math.round(prev) === Math.round(nextValue) ? prev : nextValue
          );
          paintFill(nextValue);
        }
      } else if (current === "success") {
        paintFill(100);
        if (now - successAtRef.current >= successDurationRef.current) {
          if (reducedRef.current) {
            finishIdle();
            return;
          }
          returnAtRef.current = now;
          phaseRef.current = "returning";
          setPhase("returning");
          applyShape("returning");
        }
      } else if (current === "returning") {
        paintFill(progressRef.current);
        if (
          reducedRef.current ||
          now - returnAtRef.current >= MORPH_MS
        ) {
          finishIdle();
          return;
        }
      } else if (current === "error") {
        paintFill(frozenRef.current);
      }

      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, [applyShape, finishIdle, paintFill, stopLoop]);

  React.useEffect(() => {
    phaseRef.current = phase;
    errorRef.current = error;
    liveRef.current = live;
    durationRef.current = duration;
    successDurationRef.current = successDuration;
    reducedRef.current = reduced;
    if (live && phase !== "error") {
      progressRef.current = clampProgress(progress ?? 0);
    }
    applyShape(phase);
    if (phase === "idle") {
      stopLoop();
      return;
    }
    if (phase === "success" && successAtRef.current === 0) {
      successAtRef.current = performance.now();
    }
    if (phase === "returning" && returnAtRef.current === 0) {
      returnAtRef.current = performance.now();
    }
    if (phase === "error") {
      if (!errorFrozenRef.current) {
        frozenRef.current = progressRef.current;
        errorFrozenRef.current = true;
      }
      paintFill(frozenRef.current);
    } else {
      errorFrozenRef.current = false;
    }
    runLoop();
    return stopLoop;
  }, [
    applyShape,
    duration,
    error,
    live,
    paintFill,
    phase,
    progress,
    reduced,
    runLoop,
    stopLoop,
    successDuration,
  ]);

  const start = () => {
    const button = buttonRef.current;
    const rect = button?.getBoundingClientRect();
    idleSizeRef.current = {
      width: rect?.width ?? 0,
      height: rect?.height ?? 0,
    };
    reducedRef.current = prefersReducedMotion();
    liveRef.current = progress !== undefined;
    errorRef.current = error;
    durationRef.current = duration;
    successDurationRef.current = successDuration;
    startRef.current = performance.now();
    successAtRef.current = 0;
    returnAtRef.current = 0;
    const initial = live ? clampProgress(progress ?? 0) : 0;
    progressRef.current = initial;
    frozenRef.current = initial;
    errorFrozenRef.current = error;
    if (error) frozenRef.current = initial;
    setShownProgress(initial);
    paintFill(initial);
    if (error) {
      syncPhase("error");
    } else if (live && initial >= 100) {
      successAtRef.current = performance.now();
      syncPhase("success");
    } else {
      syncPhase("running");
    }
    applyShape(error ? "error" : "running");
    runLoop();
  };

  return (
    <Button
      ref={buttonRef}
      disabled={disabled}
      data-slot="button-to-progress"
      data-phase={phase}
      data-morph={morph}
      data-reduced-motion={reduced ? "true" : "false"}
      aria-busy={busy}
      aria-valuemin={busy ? 0 : undefined}
      aria-valuemax={busy ? 100 : undefined}
      aria-valuenow={busy ? value : undefined}
      aria-label={hideLabel ? idleName(children) : undefined}
      className={cn("relative overflow-hidden", className)}
      style={style}
      {...props}
      onClick={(event) => {
        if (disabled) return;
        if (phaseRef.current !== "idle") {
          event.preventDefault();
          return;
        }
        try {
          onClick?.(event);
        } finally {
          if (!event.defaultPrevented) start();
        }
      }}
    >
      {morph === "ring" && busy ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className="pointer-events-none absolute inset-0 size-full"
        >
          <circle
            cx="20"
            cy="20"
            r="16"
            fill="none"
            className="stroke-primary-foreground/25"
            strokeWidth="3"
          />
          <circle
            ref={ringRef}
            cx="20"
            cy="20"
            r="16"
            fill="none"
            className="stroke-primary-foreground"
            strokeWidth="3"
            strokeLinecap="round"
            transform="rotate(-90 20 20)"
          />
        </svg>
      ) : (
        <span
          ref={fillRef}
          aria-hidden="true"
          data-slot="button-to-progress-fill"
          className="pointer-events-none absolute inset-y-0 left-0 bg-primary-foreground/20"
          style={{ width: "0%" }}
        />
      )}
      <span
        className={cn(
          "relative z-10 inline-flex items-center justify-center gap-1.5",
          hideLabel && "opacity-0"
        )}
      >
        {hideLabel ? children : visibleLabel}
      </span>
    </Button>
  );
}

export { ButtonToProgress };
