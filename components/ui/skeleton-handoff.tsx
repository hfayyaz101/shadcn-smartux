"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type SkeletonHandoffProps = {
  loading?: boolean;
  className?: string;
  children: React.ReactNode;
};

type Bone = {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
  radius: string;
};

const SHIMMER_MS = 1400;
const LEAF_TAGS = new Set([
  "IMG",
  "SVG",
  "CANVAS",
  "VIDEO",
  "PICTURE",
  "BUTTON",
  "INPUT",
  "TEXTAREA",
  "SELECT",
]);

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function isElement(node: Element): node is HTMLElement {
  return node instanceof HTMLElement;
}

function isLeaf(element: HTMLElement) {
  if (LEAF_TAGS.has(element.tagName)) return true;
  return ![...element.children].some(isElement);
}

function collectLeaves(root: HTMLElement) {
  const leaves: HTMLElement[] = [];

  const walk = (element: HTMLElement) => {
    if (isLeaf(element)) {
      leaves.push(element);
      return;
    }
    [...element.children].filter(isElement).forEach(walk);
  };

  [...root.children].filter(isElement).forEach(walk);
  return leaves;
}

function readRadius(element: HTMLElement, width: number, height: number) {
  const radius = window.getComputedStyle(element).borderRadius;
  if (!radius || radius === "0px") {
    return Math.min(width, height) >= 32 && Math.abs(width - height) < 2
      ? "999px"
      : "6px";
  }
  return radius;
}

function measureBones(wrapper: HTMLElement, content: HTMLElement): Bone[] {
  const wrapRect = wrapper.getBoundingClientRect();
  const leaves = collectLeaves(content);
  const bones = leaves.flatMap((element, index) => {
    const rect = element.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return [];
    return [
      {
        key: `${element.tagName}-${index}`,
        left: rect.left - wrapRect.left,
        top: rect.top - wrapRect.top,
        width: rect.width,
        height: rect.height,
        radius: readRadius(element, rect.width, rect.height),
      },
    ];
  });

  if (bones.length > 0) return bones;
  if (wrapRect.width < 1 || wrapRect.height < 1) return [];
  return [
    {
      key: "fallback",
      left: 0,
      top: 0,
      width: wrapRect.width,
      height: wrapRect.height,
      radius: "8px",
    },
  ];
}

function SkeletonHandoff({
  loading = true,
  className,
  children,
}: SkeletonHandoffProps) {
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const shimmerRef = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef<number | null>(null);
  const shimmerStartRef = React.useRef(0);
  const revealEndRef = React.useRef<number | null>(null);
  const [bones, setBones] = React.useState<Bone[]>([]);
  const [revealing, setRevealing] = React.useState(false);
  const [ready, setReady] = React.useState(!loading);
  const [failed, setFailed] = React.useState(false);
  const [prevLoading, setPrevLoading] = React.useState(loading);

  if (loading !== prevLoading) {
    setPrevLoading(loading);
    if (loading) {
      setReady(false);
      setRevealing(false);
    } else if (prefersReducedMotion()) {
      setReady(true);
      setRevealing(false);
    } else {
      setReady(false);
      setRevealing(true);
    }
  }

  const busy = !failed && (loading || revealing);
  const showContent = failed || ready || revealing;
  const showOverlay = !failed && !ready;

  const remeasure = React.useCallback(() => {
    const wrapper = wrapperRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;
    try {
      const next = measureBones(wrapper, content);
      setBones((current) =>
        current.length === next.length &&
        current.every(
          (bone, index) =>
            bone.left === next[index].left &&
            bone.top === next[index].top &&
            bone.width === next[index].width &&
            bone.height === next[index].height &&
            bone.radius === next[index].radius
        )
          ? current
          : next
      );
      setFailed(false);
    } catch {
      setFailed(true);
      setReady(true);
      setRevealing(false);
    }
  }, []);

  const stopFrames = React.useCallback(() => {
    if (frameRef.current != null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const paintWave = React.useCallback((progress: number, reveal: boolean) => {
    const shimmer = shimmerRef.current;
    const overlay = overlayRef.current;
    if (shimmer) {
      shimmer.style.transform = `translateX(${progress * 220 - 120}%)`;
    }
    if (overlay) {
      overlay.style.clipPath = reveal
        ? `inset(0 0 0 ${progress * 100}%)`
        : "none";
    }
  }, []);

  React.useLayoutEffect(() => {
    remeasure();
  }, [children, remeasure]);

  React.useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => remeasure());
    observer.observe(wrapper);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [remeasure]);

  React.useEffect(() => {
    if (!showOverlay) {
      stopFrames();
      shimmerStartRef.current = 0;
      return;
    }

    if (shimmerStartRef.current === 0) {
      shimmerStartRef.current = performance.now();
    }

    if (revealing) {
      const now = performance.now();
      const elapsed = (now - shimmerStartRef.current) % SHIMMER_MS;
      revealEndRef.current = now + (SHIMMER_MS - elapsed || SHIMMER_MS);
    } else {
      revealEndRef.current = null;
    }

    const tick = (now: number) => {
      remeasure();
      const elapsed = now - shimmerStartRef.current;
      const progress = (elapsed % SHIMMER_MS) / SHIMMER_MS;
      paintWave(progress, revealing);

      if (revealing && revealEndRef.current != null && now >= revealEndRef.current) {
        setRevealing(false);
        setReady(true);
        revealEndRef.current = null;
        return;
      }

      frameRef.current = window.requestAnimationFrame(tick);
    };

    frameRef.current = window.requestAnimationFrame(tick);
    return stopFrames;
  }, [paintWave, remeasure, revealing, showOverlay, stopFrames]);

  return (
    <div
      ref={wrapperRef}
      data-slot="skeleton-handoff"
      aria-busy={busy}
      className={cn("relative", className)}
    >
      <div
        ref={contentRef}
        data-slot="skeleton-handoff-content"
        aria-hidden={busy}
        className={cn(!showContent && "invisible", busy && "pointer-events-none")}
      >
        {children}
      </div>
      {showOverlay ? (
        <div
          ref={overlayRef}
          aria-hidden="true"
          data-slot="skeleton-handoff-overlay"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {bones.map((bone) => (
            <span
              key={bone.key}
              data-slot="skeleton-handoff-bone"
              className="absolute bg-muted"
              style={{
                left: bone.left,
                top: bone.top,
                width: bone.width,
                height: bone.height,
                borderRadius: bone.radius,
              }}
            />
          ))}
          <span
            ref={shimmerRef}
            data-slot="skeleton-handoff-shimmer"
            className="absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-background/70 to-transparent"
          />
        </div>
      ) : null}
    </div>
  );
}

export { SkeletonHandoff };
