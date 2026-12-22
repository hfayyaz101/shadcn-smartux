export type HoldPhase = "idle" | "holding" | "confirmed" | "draining";

export type HoldControllerOptions = {
  duration: number;
  drainDuration: number;
  resetDelay: number;
  instantDrain: boolean;
  onConfirm?: () => void;
  onHoldStart?: () => void;
  onHoldEnd?: () => void;
  onCancel?: () => void;
};

export class HoldController {
  phase: HoldPhase = "idle";
  progress = 0;
  private pressed = false;
  private origin = 0;
  private startedAt = 0;
  private confirmedAt = 0;
  private options: HoldControllerOptions;

  constructor(options: HoldControllerOptions) {
    this.options = options;
  }

  setOptions(options: HoldControllerOptions) {
    this.options = options;
  }

  press(now: number) {
    if (this.pressed) return;
    this.pressed = true;
    if (this.phase === "holding" || this.phase === "confirmed") return;

    this.phase = "holding";
    this.origin = this.progress;
    this.startedAt = now;
    this.options.onHoldStart?.();
  }

  release(now: number) {
    if (!this.pressed) return;
    this.pressed = false;
    if (this.phase !== "holding") return;
    this.beginDrain(now, true);
  }

  tick(now: number) {
    if (this.phase === "holding") {
      const duration = Math.max(this.options.duration, 0);
      this.progress =
        duration === 0
          ? 1
          : Math.min(1, this.origin + (now - this.startedAt) / duration);

      if (this.progress >= 1) {
        this.progress = 1;
        this.phase = "confirmed";
        this.confirmedAt = now;
        try {
          this.options.onConfirm?.();
        } catch {
          // Spec: confirm errors must not trap the button.
        }
        this.options.onHoldEnd?.();
      }
      return true;
    }

    if (this.phase === "confirmed") {
      if (now - this.confirmedAt >= this.options.resetDelay) {
        this.beginDrain(now, false);
      }
      return true;
    }

    if (this.phase === "draining") {
      const drainDuration = Math.max(this.options.drainDuration, 0);
      if (this.options.instantDrain || drainDuration === 0) {
        this.progress = 0;
      } else {
        this.progress = Math.max(
          0,
          this.origin - (now - this.startedAt) / drainDuration
        );
      }

      if (this.progress <= 0) {
        this.progress = 0;
        this.phase = "idle";
        return false;
      }
      return true;
    }

    return false;
  }

  private beginDrain(now: number, cancelled: boolean) {
    this.phase = "draining";
    this.origin = this.progress;
    this.startedAt = now;
    if (cancelled) {
      this.options.onCancel?.();
      this.options.onHoldEnd?.();
    }
  }
}
