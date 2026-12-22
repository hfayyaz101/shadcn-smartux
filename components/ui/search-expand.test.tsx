import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchExpand } from "./search-expand";

const ICON = { width: 32, height: 32 };
const FIELD = { width: 220, height: 32 };
const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;

let now = 0;
let frameId = 0;
let frames = new Map<number, FrameRequestCallback>();
let reducedMotion = false;

function flush(ms = 16) {
  now += ms;
  const pending = [...frames.values()];
  frames = new Map();
  act(() => {
    pending.forEach((cb) => cb(now));
  });
}

function rect(left: number, top: number, width: number, height: number) {
  return {
    x: left,
    y: top,
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
    toJSON: () => ({}),
  } as DOMRect;
}

function mockLayout() {
  HTMLElement.prototype.getBoundingClientRect = function () {
    const slot = this.getAttribute("data-slot");
    if (slot === "search-expand") {
      const width = Number.parseFloat(this.style.width || "") || ICON.width;
      const height = Number.parseFloat(this.style.height || "") || ICON.height;
      const side = this.getAttribute("data-side") || "right";
      const left = side === "right" ? 240 - width : 16;
      return rect(left, 16, width, height);
    }
    if (slot === "search-expand-sizer") {
      return rect(16, 16, FIELD.width, FIELD.height);
    }
    return originalGetBoundingClientRect.call(this);
  };
}

function control() {
  return document.querySelector("[data-slot=search-expand]") as HTMLElement;
}

beforeEach(() => {
  now = 0;
  frameId = 0;
  frames = new Map();
  reducedMotion = false;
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
  mockLayout();
});

afterEach(() => {
  HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  vi.unstubAllGlobals();
});

describe("SearchExpand", () => {
  it("opens from the icon and closes with Escape", async () => {
    const user = userEvent.setup();
    render(<SearchExpand />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByRole("searchbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    flush(280);
    await waitFor(() => {
      expect(screen.queryByRole("searchbox")).toBeNull();
    });
    expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
  });

  it("starts at the icon size and grows to the field size", async () => {
    const user = userEvent.setup();
    render(<SearchExpand />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    const box = control();
    expect(Number.parseFloat(box.style.width)).toBeCloseTo(ICON.width);

    flush(280);
    expect(Number.parseFloat(box.style.width)).toBeCloseTo(FIELD.width);
  });

  it("shrinks back toward the icon before the field hides", async () => {
    const user = userEvent.setup();
    render(<SearchExpand />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);
    await user.keyboard("{Escape}");

    expect(control()).toBeTruthy();
    flush(140);
    const midWidth = Number.parseFloat(control().style.width);
    expect(midWidth).toBeLessThan(FIELD.width);
    expect(midWidth).toBeGreaterThan(ICON.width);

    flush(140);
    await waitFor(() => {
      expect(screen.queryByRole("searchbox")).toBeNull();
    });
  });

  it("closes on empty blur and stays open when the field has text", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <SearchExpand />
        <button type="button">Outside</button>
      </div>
    );

    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);
    await user.click(screen.getByRole("button", { name: "Outside" }));
    flush(280);
    await waitFor(() => {
      expect(screen.queryByRole("searchbox")).toBeNull();
    });

    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);
    await user.type(screen.getByRole("searchbox"), "menu");
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.getByRole("searchbox")).toHaveValue("menu");
  });

  it("grows left from a right-side icon and right from a left-side icon", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<SearchExpand key="right" side="right" />);

    const closedRight = control().getBoundingClientRect();
    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);
    const openRight = control().getBoundingClientRect();
    expect(openRight.right).toBeCloseTo(closedRight.right);
    expect(openRight.left).toBeLessThan(closedRight.left);

    await user.keyboard("{Escape}");
    flush(280);

    rerender(<SearchExpand key="left" side="left" />);
    const closedLeft = control().getBoundingClientRect();
    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);
    const openLeft = control().getBoundingClientRect();
    expect(openLeft.left).toBeCloseTo(closedLeft.left);
    expect(openLeft.right).toBeGreaterThan(closedLeft.right);
  });

  it("opens with the keyboard", async () => {
    const user = userEvent.setup();
    render(<SearchExpand />);

    screen.getByRole("button", { name: "Search" }).focus();
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("searchbox")).toHaveFocus();
  });

  it("clamps a right-side field so it stays inside the viewport", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("innerWidth", 200);
    HTMLElement.prototype.getBoundingClientRect = function () {
      const slot = this.getAttribute("data-slot");
      if (slot === "search-expand") {
        const width = Number.parseFloat(this.style.width || "") || ICON.width;
        const height = Number.parseFloat(this.style.height || "") || ICON.height;
        return rect(180 - width, 16, width, height);
      }
      if (slot === "search-expand-sizer") {
        return rect(16, 16, FIELD.width, FIELD.height);
      }
      return originalGetBoundingClientRect.call(this);
    };

    render(<SearchExpand side="right" />);
    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);

    const box = control().getBoundingClientRect();
    expect(box.width).toBeLessThan(FIELD.width);
    expect(box.left).toBeGreaterThanOrEqual(16);
    expect(box.right).toBeCloseTo(180);
  });

  it("clamps a right-side field to its parent so earlier content stays visible", async () => {
    const user = userEvent.setup();
    render(
      <div data-testid="host">
        <span>Brand</span>
        <SearchExpand side="right" />
      </div>
    );

    HTMLElement.prototype.getBoundingClientRect = function () {
      if (this.getAttribute("data-testid") === "host") {
        return rect(80, 0, 120, 32);
      }
      const slot = this.getAttribute("data-slot");
      if (slot === "search-expand") {
        const width = Number.parseFloat(this.style.width || "") || ICON.width;
        const height = Number.parseFloat(this.style.height || "") || ICON.height;
        return rect(180 - width, 16, width, height);
      }
      if (slot === "search-expand-sizer") {
        return rect(16, 16, FIELD.width, FIELD.height);
      }
      return originalGetBoundingClientRect.call(this);
    };

    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);

    const box = control().getBoundingClientRect();
    expect(box.width).toBeLessThan(FIELD.width);
    expect(box.left).toBeGreaterThanOrEqual(80);
    expect(box.right).toBeCloseTo(180);
  });

  it("still grows when wrapped in a shrink-wrapped relative parent", async () => {
    const user = userEvent.setup();
    render(
      <div data-testid="shrink">
        <SearchExpand side="right" />
      </div>
    );

    HTMLElement.prototype.getBoundingClientRect = function () {
      if (this.getAttribute("data-testid") === "shrink") {
        const field = this.querySelector("[data-slot=search-expand]") as HTMLElement | null;
        const width = Number.parseFloat(field?.style.width || "") || ICON.width;
        return rect(240 - width, 16, width, ICON.height);
      }
      const slot = this.getAttribute("data-slot");
      if (slot === "search-expand") {
        const width = Number.parseFloat(this.style.width || "") || ICON.width;
        const height = Number.parseFloat(this.style.height || "") || ICON.height;
        return rect(240 - width, 16, width, height);
      }
      if (slot === "search-expand-sizer") {
        return rect(16, 16, FIELD.width, FIELD.height);
      }
      return originalGetBoundingClientRect.call(this);
    };

    await user.click(screen.getByRole("button", { name: "Search" }));
    flush(280);

    expect(Number.parseFloat(control().style.width)).toBeCloseTo(FIELD.width);
  });

  it("reports open and close through onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<SearchExpand onOpenChange={onOpenChange} />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("skips the morph when reduced motion is preferred", async () => {
    reducedMotion = true;
    const user = userEvent.setup();
    render(<SearchExpand />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    const box = control();
    expect(box).toHaveAttribute("data-reduced-motion", "true");
    expect(Number.parseFloat(box.style.width) || FIELD.width).toBeCloseTo(
      FIELD.width
    );

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("searchbox")).toBeNull();
    });
  });
});
