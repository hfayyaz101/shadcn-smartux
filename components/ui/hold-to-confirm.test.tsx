import * as React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HoldToConfirm } from "./hold-to-confirm";

let now = 0;
let frames: FrameRequestCallback[] = [];

function flush(ms: number) {
  now += ms;
  const pending = frames;
  frames = [];
  pending.forEach((cb) => cb(now));
}

beforeEach(() => {
  now = 0;
  frames = [];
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
    vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("HoldToConfirm", () => {
  it("does not confirm on click or early release", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<HoldToConfirm onConfirm={onConfirm}>Hold to delete</HoldToConfirm>);
    const button = screen.getByRole("button", { name: "Hold to delete" });

    await user.click(button);
    flush(200);

    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirms after a full pointer hold and returns to idle", async () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirm onConfirm={onConfirm}>Hold to delete</HoldToConfirm>);
    const button = screen.getByRole("button", { name: "Hold to delete" });

    button.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0 })
    );
    flush(1500);
    button.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    flush(0);
    flush(1050);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(button.dataset.holdPhase).toBe("idle");
  });

  it("ignores hold when disabled", () => {
    const onConfirm = vi.fn();
    render(
      <HoldToConfirm disabled onConfirm={onConfirm}>
        Hold to delete
      </HoldToConfirm>
    );
    const button = screen.getByRole("button", { name: "Hold to delete" });

    button.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0 })
    );
    flush(1500);

    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirms on keyboard hold", () => {
    const onConfirm = vi.fn();
    render(<HoldToConfirm onConfirm={onConfirm}>Hold to delete</HoldToConfirm>);
    const button = screen.getByRole("button", { name: "Hold to delete" });
    button.focus();

    button.dispatchEvent(
      new KeyboardEvent("keydown", { key: " ", bubbles: true })
    );
    flush(1500);
    button.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    flush(0);
    flush(1050);

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
