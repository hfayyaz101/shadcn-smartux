import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MagneticButton } from "./magnetic-button";

function parseTranslate(transform: string) {
  const pair = transform.match(
    /translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px\s*\)/
  );
  if (pair) return { x: Number(pair[1]), y: Number(pair[2]) };
  const single = transform.match(/translate\(\s*(-?[\d.]+)px\s*\)/);
  if (single) return { x: Number(single[1]), y: 0 };
  return { x: 0, y: 0 };
}

let now = 0;
let frames: FrameRequestCallback[] = [];
let reducedMotion = false;

function flush(ms = 16) {
  now += ms;
  const pending = frames;
  frames = [];
  pending.forEach((cb) => cb(now));
}

function mockField(radius = 96) {
  const field = document.querySelector(
    "[data-slot=magnetic-button]"
  ) as HTMLElement;
  const width = 120 + radius * 2;
  const height = 32 + radius * 2;
  field.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: width,
      bottom: height,
      width,
      height,
      toJSON: () => ({}),
    }) as DOMRect;
  const button = screen.getByRole("button");
  const label = document.querySelector(
    "[data-slot=magnetic-button-label]"
  ) as HTMLElement;
  Object.defineProperty(button, "clientWidth", { configurable: true, value: 120 });
  Object.defineProperty(button, "clientHeight", { configurable: true, value: 32 });
  Object.defineProperty(label, "offsetWidth", { configurable: true, value: 80 });
  Object.defineProperty(label, "offsetHeight", { configurable: true, value: 16 });
  return {
    field,
    centerX: width / 2,
    centerY: height / 2,
    maxLabelX: 20,
    maxLabelY: 8,
  };
}

function magnetState() {
  const button = screen.getByRole("button");
  const label = document.querySelector(
    "[data-slot=magnetic-button-label]"
  ) as HTMLElement;
  return {
    button: parseTranslate(button.style.transform),
    label: parseTranslate(label.style.transform),
  };
}

beforeEach(() => {
  now = 0;
  frames = [];
  reducedMotion = false;
  vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    frames.push(cb);
    return frames.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {
    frames = [];
  });
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation(() => ({
      matches: reducedMotion,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("MagneticButton", () => {
  it("renders as a button with its label", () => {
    render(<MagneticButton>Get started</MagneticButton>);
    expect(
      screen.getByRole("button", { name: "Get started" })
    ).toBeInTheDocument();
  });

  it("fires onClick", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<MagneticButton onClick={onClick}>Get started</MagneticButton>);
    await user.click(screen.getByRole("button", { name: "Get started" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("leans toward the pointer and moves the label farther", () => {
    render(<MagneticButton>Get started</MagneticButton>);
    const { centerX, centerY } = mockField();

    fireEvent.pointerMove(window, {
      clientX: centerX + 36,
      clientY: centerY,
      pointerType: "mouse",
    });
    for (let i = 0; i < 12; i += 1) flush();

    const state = magnetState();
    expect(state.button.x).toBeGreaterThan(1);
    expect(state.label.x).toBeGreaterThan(0);
    expect(state.button.x + state.label.x).toBeGreaterThan(state.button.x);
  });

  it("keeps the label inside the button box", () => {
    render(<MagneticButton>Get started</MagneticButton>);
    const { centerX, centerY, maxLabelX } = mockField();

    fireEvent.pointerMove(window, {
      clientX: centerX + 80,
      clientY: centerY,
      pointerType: "mouse",
    });
    for (let i = 0; i < 16; i += 1) flush();

    const state = magnetState();
    expect(state.label.x).toBeGreaterThan(0);
    expect(Math.abs(state.label.x)).toBeLessThanOrEqual(maxLabelX);
  });

  it("returns to rest after the pointer leaves", () => {
    render(<MagneticButton>Get started</MagneticButton>);
    const { centerX, centerY } = mockField();

    fireEvent.pointerMove(window, {
      clientX: centerX + 36,
      clientY: centerY,
      pointerType: "mouse",
    });
    for (let i = 0; i < 12; i += 1) flush();
    expect(magnetState().button.x).toBeGreaterThan(1);

    fireEvent.pointerMove(window, {
      clientX: -40,
      clientY: -40,
      pointerType: "mouse",
    });
    for (let i = 0; i < 24; i += 1) flush(16);

    const state = magnetState();
    expect(state.button.x).toBeCloseTo(0, 1);
    expect(state.label.x).toBeCloseTo(0, 1);
  });

  it("ignores pointer lean and click when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <MagneticButton disabled onClick={onClick}>
        Get started
      </MagneticButton>
    );
    const { centerX, centerY } = mockField();

    fireEvent.pointerMove(window, {
      clientX: centerX + 36,
      clientY: centerY,
      pointerType: "mouse",
    });
    for (let i = 0; i < 12; i += 1) flush();

    expect(magnetState().button.x).toBe(0);
    await user.click(screen.getByRole("button", { name: "Get started" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("can turn idle drift on", () => {
    render(<MagneticButton idleDrift>Get started</MagneticButton>);
    mockField();
    for (let i = 0; i < 20; i += 1) flush(32);
    const state = magnetState();
    expect(Math.hypot(state.button.x, state.button.y)).toBeGreaterThan(0.2);
  });

  it("uses a smaller lean and no drift when reduced motion is preferred", () => {
    const { rerender } = render(<MagneticButton>Get started</MagneticButton>);
    let field = mockField();
    fireEvent.pointerMove(window, {
      clientX: field.centerX + 36,
      clientY: field.centerY,
      pointerType: "mouse",
    });
    for (let i = 0; i < 12; i += 1) flush();
    const full = magnetState().button.x;

    reducedMotion = true;
    rerender(
      <MagneticButton idleDrift>Get started</MagneticButton>
    );
    field = mockField();
    fireEvent.pointerMove(window, {
      clientX: field.centerX + 36,
      clientY: field.centerY,
      pointerType: "mouse",
    });
    for (let i = 0; i < 12; i += 1) flush();
    const reduced = magnetState().button.x;
    expect(reduced).toBeGreaterThan(0);
    expect(reduced).toBeLessThan(full);

    fireEvent.pointerMove(window, {
      clientX: -40,
      clientY: -40,
      pointerType: "mouse",
    });
    for (let i = 0; i < 24; i += 1) flush(16);
    for (let i = 0; i < 20; i += 1) flush(32);
    expect(Math.hypot(magnetState().button.x, magnetState().button.y)).toBeLessThan(
      0.2
    );
  });

  it("activates with the keyboard", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<MagneticButton onClick={onClick}>Get started</MagneticButton>);
    const button = screen.getByRole("button", { name: "Get started" });
    button.focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
