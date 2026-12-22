import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  OriginAwareMenu,
  OriginAwareMenuContent,
  OriginAwareMenuItem,
  OriginAwareMenuTrigger,
} from "./origin-aware-menu";

const TRIGGER = { width: 88, height: 32, top: 24, left: 16 };
const MENU = { width: 168, height: 120 };
const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;

let now = 0;
let frameId = 0;
let frames = new Map<number, FrameRequestCallback>();
let reducedMotion = false;
let triggerTop = TRIGGER.top;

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
    if (slot === "origin-aware-menu-trigger") {
      return rect(TRIGGER.left, triggerTop, TRIGGER.width, TRIGGER.height);
    }
    if (slot === "origin-aware-menu-content") {
      const width = Number.parseFloat(this.style.width || "") || MENU.width;
      const height = Number.parseFloat(this.style.height || "") || MENU.height;
      const side = this.getAttribute("data-side") || "bottom";
      const top =
        side === "top"
          ? triggerTop - height - 4
          : triggerTop + TRIGGER.height + 4;
      return rect(TRIGGER.left, top, width, height);
    }
    return originalGetBoundingClientRect.call(this);
  };
}

function panel() {
  return document.querySelector(
    "[data-slot=origin-aware-menu-content]"
  ) as HTMLElement | null;
}

function renderMenu({
  disabledItem = false,
  duration = 280,
}: {
  disabledItem?: boolean;
  duration?: number;
} = {}) {
  return render(
    <OriginAwareMenu duration={duration}>
      <OriginAwareMenuTrigger>Actions</OriginAwareMenuTrigger>
      <OriginAwareMenuContent>
        <OriginAwareMenuItem>Edit</OriginAwareMenuItem>
        <OriginAwareMenuItem disabled={disabledItem}>Duplicate</OriginAwareMenuItem>
        <OriginAwareMenuItem>Archive</OriginAwareMenuItem>
      </OriginAwareMenuContent>
    </OriginAwareMenu>
  );
}

beforeEach(() => {
  now = 0;
  frameId = 0;
  frames = new Map();
  reducedMotion = false;
  triggerTop = TRIGGER.top;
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
  vi.stubGlobal("innerHeight", 800);
  mockLayout();
});

afterEach(() => {
  HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  vi.unstubAllGlobals();
});

describe("OriginAwareMenu", () => {
  it("opens from the trigger and closes from an item or Escape", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole("button", { name: "Actions" }));
    flush(16);
    expect(await screen.findByRole("menuitem", { name: "Edit" })).toBeInTheDocument();

    await user.click(screen.getByRole("menuitem", { name: "Edit" }));
    flush(280);
    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: "Edit" })).toBeNull();
    });

    await user.click(screen.getByRole("button", { name: "Actions" }));
    flush(16);
    expect(await screen.findByRole("menuitem", { name: "Archive" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    flush(280);
    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: "Archive" })).toBeNull();
    });
  });

  it("starts at the trigger size and grows to the menu size", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole("button", { name: "Actions" }));
    flush(16);
    const content = await screen.findByRole("menu");
    const startWidth = Number.parseFloat(content.style.width);
    expect(startWidth).toBeCloseTo(TRIGGER.width);
    expect(Number.parseFloat(content.style.height)).toBeCloseTo(TRIGGER.height);

    flush(280);
    expect(Number.parseFloat(content.style.width)).toBeCloseTo(MENU.width);
    expect(Number.parseFloat(content.style.height)).toBeCloseTo(MENU.height);
  });

  it("shrinks back toward the trigger before unmounting", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole("button", { name: "Actions" }));
    flush(16);
    flush(280);
    await user.keyboard("{Escape}");

    const content = panel();
    expect(content).toBeTruthy();
    flush(140);
    expect(panel()).toBeTruthy();
    const midWidth = Number.parseFloat(panel()!.style.width);
    expect(midWidth).toBeLessThan(MENU.width);
    expect(midWidth).toBeGreaterThan(TRIGGER.width);

    flush(140);
    await waitFor(() => {
      expect(panel()).toBeNull();
    });
  });

  it("opens with the keyboard and moves with arrow keys", async () => {
    const user = userEvent.setup();
    renderMenu();
    const trigger = screen.getByRole("button", { name: "Actions" });
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("menuitem", { name: "Edit" })).toBeInTheDocument();
    flush(16);

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveAttribute(
      "data-highlighted"
    );
  });

  it("does not choose a disabled item", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <OriginAwareMenu>
        <OriginAwareMenuTrigger>Actions</OriginAwareMenuTrigger>
        <OriginAwareMenuContent>
          <OriginAwareMenuItem>Edit</OriginAwareMenuItem>
          <OriginAwareMenuItem disabled onClick={onSelect}>
            Duplicate
          </OriginAwareMenuItem>
        </OriginAwareMenuContent>
      </OriginAwareMenu>
    );

    await user.click(screen.getByRole("button", { name: "Actions" }));
    flush(16);
    await user.click(await screen.findByRole("menuitem", { name: "Duplicate" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toBeInTheDocument();
  });

  it("opens above the trigger when there is no room below", async () => {
    triggerTop = 760;
    vi.stubGlobal("innerHeight", 800);
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole("button", { name: "Actions" }));
    flush(16);
    const content = await screen.findByRole("menu");
    expect(content.getAttribute("data-side")).toBe("top");
  });

  it("skips the morph when reduced motion is preferred", async () => {
    reducedMotion = true;
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole("button", { name: "Actions" }));
    flush(16);
    const content = await screen.findByRole("menu");
    expect(content).toHaveAttribute("data-reduced-motion", "true");
    expect(Number.parseFloat(content.style.width) || MENU.width).toBeCloseTo(
      MENU.width
    );

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
  });
});
