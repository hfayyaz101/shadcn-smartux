import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { SkeletonHandoff } from "./skeleton-handoff";

let now = 0;
let frameId = 0;
let frames = new Map<number, FrameRequestCallback>();
let reducedMotion = false;
let resizeCallback: ResizeObserverCallback | null = null;

function flush(ms = 16) {
  now += ms;
  const pending = [...frames.values()];
  frames = new Map();
  act(() => {
    pending.forEach((cb) => cb(now));
  });
}

function mockLayout(width = 240) {
  const wrap = document.querySelector(
    "[data-slot=skeleton-handoff]"
  ) as HTMLElement;
  const avatar = screen.getByTestId("avatar");
  const name = screen.getByText("Amina Rahman");
  const role = screen.getByText("Product designer");

  wrap.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: width,
      bottom: 88,
      width,
      height: 88,
      toJSON: () => ({}),
    }) as DOMRect;

  avatar.getBoundingClientRect = () =>
    ({
      x: 16,
      y: 16,
      left: 16,
      top: 16,
      right: 64,
      bottom: 64,
      width: 48,
      height: 48,
      toJSON: () => ({}),
    }) as DOMRect;

  name.getBoundingClientRect = () =>
    ({
      x: 76,
      y: 18,
      left: 76,
      top: 18,
      right: 180,
      bottom: 38,
      width: 104,
      height: 20,
      toJSON: () => ({}),
    }) as DOMRect;

  role.getBoundingClientRect = () =>
    ({
      x: 76,
      y: 42,
      left: 76,
      top: 42,
      right: 196,
      bottom: 60,
      width: 120,
      height: 18,
      toJSON: () => ({}),
    }) as DOMRect;

  return { wrap };
}

function Card() {
  return (
    <div>
      <div data-testid="avatar" className="size-12 rounded-full" />
      <p>Amina Rahman</p>
      <p>Product designer</p>
    </div>
  );
}

beforeEach(() => {
  now = 0;
  frameId = 0;
  frames = new Map();
  reducedMotion = false;
  resizeCallback = null;
  vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    frameId += 1;
    frames.set(frameId, cb);
    return frameId;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    frames.delete(id);
  });
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation(() => ({
      matches: reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(cb: ResizeObserverCallback) {
        resizeCallback = cb;
      }
      observe() {}
      disconnect() {}
    }
  );
  vi.stubGlobal("getComputedStyle", (element: Element) => {
    const style = {
      borderRadius: element.getAttribute("data-testid") === "avatar" ? "999px" : "0px",
      display: "block",
      visibility: "visible",
    };
    return style as CSSStyleDeclaration;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("SkeletonHandoff", () => {
  it("shows bones and hides content from assistive tech while loading", () => {
    render(
      <SkeletonHandoff loading>
        <Card />
      </SkeletonHandoff>
    );
    mockLayout();
    flush();
    expect(document.querySelector("[data-slot=skeleton-handoff]")).toHaveAttribute(
      "aria-busy",
      "true"
    );
    expect(document.querySelector("[data-slot=skeleton-handoff-bone]")).toBeTruthy();
    expect(screen.getByText("Amina Rahman").closest("[aria-hidden=true]")).toBeTruthy();
  });

  it("reveals content after the shimmer pass finishes", () => {
    const { rerender } = render(
      <SkeletonHandoff loading>
        <Card />
      </SkeletonHandoff>
    );
    mockLayout();
    flush();
    rerender(
      <SkeletonHandoff loading={false}>
        <Card />
      </SkeletonHandoff>
    );
    expect(document.querySelector("[data-slot=skeleton-handoff-overlay]")).toBeTruthy();
    flush(1400);
    flush(16);
    expect(document.querySelector("[data-slot=skeleton-handoff-overlay]")).toBeNull();
    expect(document.querySelector("[data-slot=skeleton-handoff]")).toHaveAttribute(
      "aria-busy",
      "false"
    );
    expect(screen.getByText("Amina Rahman")).toBeVisible();
  });

  it("does not swap to content before the shimmer pass finishes", () => {
    const { rerender } = render(
      <SkeletonHandoff loading>
        <Card />
      </SkeletonHandoff>
    );
    mockLayout();
    flush();
    rerender(
      <SkeletonHandoff loading={false}>
        <Card />
      </SkeletonHandoff>
    );
    flush(200);
    expect(document.querySelector("[data-slot=skeleton-handoff-overlay]")).toBeTruthy();
    expect(screen.getByText("Amina Rahman").closest("[aria-hidden=true]")).toBeTruthy();
  });

  it("shows content immediately when reduced motion is preferred", () => {
    reducedMotion = true;
    const { rerender } = render(
      <SkeletonHandoff loading>
        <Card />
      </SkeletonHandoff>
    );
    mockLayout();
    rerender(
      <SkeletonHandoff loading={false}>
        <Card />
      </SkeletonHandoff>
    );
    expect(document.querySelector("[data-slot=skeleton-handoff-overlay]")).toBeNull();
    expect(screen.getByText("Amina Rahman")).toBeVisible();
  });

  it("restores bones when loading becomes true again", () => {
    const { rerender } = render(
      <SkeletonHandoff loading={false}>
        <Card />
      </SkeletonHandoff>
    );
    mockLayout();
    rerender(
      <SkeletonHandoff loading>
        <Card />
      </SkeletonHandoff>
    );
    flush();
    expect(document.querySelector("[data-slot=skeleton-handoff-bone]")).toBeTruthy();
    expect(document.querySelector("[data-slot=skeleton-handoff]")).toHaveAttribute(
      "aria-busy",
      "true"
    );
  });

  it("remeasures bones when the wrapper resizes", () => {
    render(
      <SkeletonHandoff loading>
        <Card />
      </SkeletonHandoff>
    );
    mockLayout(240);
    flush();
    const first = document.querySelector(
      "[data-slot=skeleton-handoff-bone]"
    ) as HTMLElement;
    const firstWidth = first.style.width;
    mockLayout(320);
    const name = screen.getByText("Amina Rahman");
    name.getBoundingClientRect = () =>
      ({
        x: 76,
        y: 18,
        left: 76,
        top: 18,
        right: 260,
        bottom: 38,
        width: 184,
        height: 20,
        toJSON: () => ({}),
      }) as DOMRect;
    act(() => {
      resizeCallback?.([], {} as ResizeObserver);
    });
    const bones = [
      ...document.querySelectorAll("[data-slot=skeleton-handoff-bone]"),
    ] as HTMLElement[];
    expect(bones.some((bone) => bone.style.width === "184px")).toBe(true);
    expect(firstWidth).not.toBe("184px");
  });
});
