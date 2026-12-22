import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToggleSquash } from "./toggle-squash";

function mockTrack(element: HTMLElement) {
  element.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 52,
      bottom: 32,
      width: 52,
      height: 32,
      toJSON: () => ({}),
    }) as DOMRect;
  Object.defineProperty(element, "clientWidth", { value: 52 });
}

beforeEach(() => {
  vi.stubGlobal("performance", { now: () => 0 });
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    cb(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ToggleSquash", () => {
  it("toggles on click", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <ToggleSquash aria-label="Airplane mode" onCheckedChange={onCheckedChange} />
    );

    await user.click(screen.getByRole("switch", { name: "Airplane mode" }));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it("toggles when pointer capture retargets the click to the wrapper", () => {
    const onCheckedChange = vi.fn();
    render(
      <ToggleSquash aria-label="Airplane mode" onCheckedChange={onCheckedChange} />
    );
    const track = document.querySelector("[data-slot=toggle-squash]") as HTMLElement;

    fireEvent.pointerDown(track, { button: 0, clientX: 8, pointerId: 1 });
    fireEvent.pointerUp(track, { button: 0, clientX: 8, pointerId: 1 });
    fireEvent.click(track);

    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("turns on when dragged past halfway", () => {
    const onCheckedChange = vi.fn();
    render(
      <ToggleSquash aria-label="Airplane mode" onCheckedChange={onCheckedChange} />
    );
    const track = document.querySelector("[data-slot=toggle-squash]") as HTMLElement;
    mockTrack(track);
    const knob = track.querySelector(
      "[data-slot=toggle-squash] > span[aria-hidden=true], :scope > span[aria-hidden=true]"
    ) as HTMLElement;
    Object.defineProperty(knob, "offsetWidth", { configurable: true, value: 26 });

    fireEvent.pointerDown(track, { button: 0, clientX: 8, pointerId: 1 });
    fireEvent.pointerMove(track, { clientX: 32, pointerId: 1 });
    fireEvent.pointerUp(track, { button: 0, clientX: 32, pointerId: 1 });

    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("returns off when drag ends before halfway", () => {
    const onCheckedChange = vi.fn();
    render(
      <ToggleSquash aria-label="Airplane mode" onCheckedChange={onCheckedChange} />
    );
    const track = document.querySelector("[data-slot=toggle-squash]") as HTMLElement;
    mockTrack(track);
    const knob = track.querySelector(
      ":scope > span[aria-hidden=true]"
    ) as HTMLElement;
    Object.defineProperty(knob, "offsetWidth", { configurable: true, value: 26 });

    fireEvent.pointerDown(track, { button: 0, clientX: 8, pointerId: 1 });
    fireEvent.pointerMove(track, { clientX: 14, pointerId: 1 });
    fireEvent.pointerUp(track, { button: 0, clientX: 14, pointerId: 1 });

    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("ignores click and drag when disabled", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(
      <ToggleSquash
        disabled
        aria-label="Airplane mode"
        onCheckedChange={onCheckedChange}
      />
    );
    const toggle = screen.getByRole("switch", { name: "Airplane mode" });
    const track = document.querySelector("[data-slot=toggle-squash]") as HTMLElement;

    await user.click(toggle);
    fireEvent.pointerDown(track, { button: 0, clientX: 8, pointerId: 1 });
    fireEvent.pointerMove(track, { clientX: 40, pointerId: 1 });
    fireEvent.pointerUp(track, { button: 0, clientX: 40, pointerId: 1 });

    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("toggles with the keyboard", async () => {
    const user = userEvent.setup();
    render(<ToggleSquash aria-label="Airplane mode" />);
    const toggle = screen.getByRole("switch", { name: "Airplane mode" });
    toggle.focus();
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });
});
