import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ButtonToProgress } from "./button-to-progress";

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

function button() {
  return screen.getByRole("button");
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
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ButtonToProgress", () => {
  it("starts on click and ignores a second click while running", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <ButtonToProgress duration={400} successDuration={100} onClick={onClick}>
        Save
      </ButtonToProgress>
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button()).toHaveAttribute("aria-busy", "true");
    expect(button()).toHaveAttribute("data-phase", "running");

    await user.click(button());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("fills over duration, shows success, then returns to idle", async () => {
    const user = userEvent.setup();
    render(
      <ButtonToProgress duration={400} successDuration={120} successLabel="Saved">
        Save
      </ButtonToProgress>
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    flush(200);
    expect(button()).toHaveAttribute("data-phase", "running");
    expect(button()).toHaveAttribute("aria-valuenow");

    flush(200);
    expect(button()).toHaveAttribute("data-phase", "success");
    expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument();

    flush(120);
    flush(300);
    expect(button()).toHaveAttribute("data-phase", "idle");
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(button()).toHaveAttribute("aria-busy", "false");
  });

  it("follows live progress and finishes at 100", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ButtonToProgress progress={0} successDuration={80} successLabel="Uploaded">
        Upload
      </ButtonToProgress>
    );

    await user.click(screen.getByRole("button", { name: "Upload" }));
    rerender(
      <ButtonToProgress progress={40} successDuration={80} successLabel="Uploaded">
        Upload
      </ButtonToProgress>
    );
    flush(16);
    expect(button()).toHaveAttribute("aria-valuenow", "40");
    expect(button()).toHaveAttribute("data-phase", "running");

    rerender(
      <ButtonToProgress progress={100} successDuration={80} successLabel="Uploaded">
        Upload
      </ButtonToProgress>
    );
    flush(16);
    expect(button()).toHaveAttribute("data-phase", "success");
    expect(screen.getByRole("button", { name: "Uploaded" })).toBeInTheDocument();
  });

  it("prefers progressLabel over the percent", async () => {
    const user = userEvent.setup();
    render(
      <ButtonToProgress progress={25} progressLabel="Uploading">
        Upload
      </ButtonToProgress>
    );

    await user.click(screen.getByRole("button", { name: "Upload" }));
    expect(screen.getByRole("button", { name: "Uploading" })).toBeInTheDocument();
    expect(screen.queryByText("25%")).toBeNull();
  });

  it("holds on error until error is false and progress is undefined", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ButtonToProgress progress={55} error={false}>
        Upload
      </ButtonToProgress>
    );

    await user.click(screen.getByRole("button", { name: "Upload" }));
    rerender(
      <ButtonToProgress progress={55} error>
        Upload
      </ButtonToProgress>
    );
    expect(button()).toHaveAttribute("data-phase", "error");
    expect(button()).toHaveAttribute("aria-busy", "true");

    rerender(
      <ButtonToProgress progress={70} error>
        Upload
      </ButtonToProgress>
    );
    expect(button()).toHaveAttribute("aria-valuenow", "55");

    rerender(
      <ButtonToProgress progress={70} error={false}>
        Upload
      </ButtonToProgress>
    );
    expect(button()).toHaveAttribute("data-phase", "running");

    rerender(
      <ButtonToProgress progress={70} error>
        Upload
      </ButtonToProgress>
    );
    rerender(
      <ButtonToProgress error={false}>
        Upload
      </ButtonToProgress>
    );
    flush(300);
    expect(button()).toHaveAttribute("data-phase", "idle");
    expect(screen.getByRole("button", { name: "Upload" })).toBeInTheDocument();
  });

  it("applies each morph value", async () => {
    const user = userEvent.setup();
    const morphs = ["fill", "stretch", "collapse", "ring"] as const;

    for (const morph of morphs) {
      const { unmount } = render(
        <ButtonToProgress morph={morph} duration={200}>
          Save
        </ButtonToProgress>
      );
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(button()).toHaveAttribute("data-morph", morph);
      unmount();
    }
  });

  it("skips the shape tween when reduced motion is preferred", async () => {
    reducedMotion = true;
    const user = userEvent.setup();
    render(
      <ButtonToProgress duration={200} successDuration={80} successLabel="Saved">
        Save
      </ButtonToProgress>
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(button()).toHaveAttribute("data-reduced-motion", "true");
    flush(200);
    expect(screen.getByRole("button", { name: "Saved" })).toBeInTheDocument();
    flush(80);
    expect(button()).toHaveAttribute("data-phase", "idle");
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("does not start when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <ButtonToProgress disabled onClick={onClick}>
        Save
      </ButtonToProgress>
    );

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
    expect(button()).toHaveAttribute("data-phase", "idle");
    expect(button()).not.toHaveAttribute("aria-busy", "true");
  });
});
