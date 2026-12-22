import { describe, expect, it, vi } from "vitest";
import { HoldController } from "./hold-controller";

function createController(
  overrides: Partial<ConstructorParameters<typeof HoldController>[0]> = {}
) {
  return new HoldController({
    duration: 1500,
    drainDuration: 1050,
    resetDelay: 0,
    instantDrain: false,
    ...overrides,
  });
}

describe("HoldController", () => {
  it("does not confirm when released early", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const controller = createController({ onConfirm, onCancel });

    controller.press(0);
    controller.tick(700);
    controller.release(700);
    controller.tick(900);

    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(controller.progress).toBeGreaterThan(0);
  });

  it("confirms once after a full hold", () => {
    const onConfirm = vi.fn();
    const controller = createController({ onConfirm });

    controller.press(0);
    controller.tick(1500);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(controller.phase).toBe("confirmed");

    controller.tick(1600);
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("returns to idle after confirm and drain", () => {
    const controller = createController();

    controller.press(0);
    controller.tick(1500);
    controller.release(1500);
    controller.tick(1500);
    controller.tick(2550);

    expect(controller.phase).toBe("idle");
    expect(controller.progress).toBe(0);
  });

  it("still drains if onConfirm throws", () => {
    const controller = createController({
      onConfirm: () => {
        throw new Error("boom");
      },
    });

    controller.press(0);
    expect(() => controller.tick(1500)).not.toThrow();
    controller.tick(1500);
    controller.tick(2550);

    expect(controller.phase).toBe("idle");
  });
});
