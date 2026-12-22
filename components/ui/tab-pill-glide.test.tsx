import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  TabPillGlide,
  TabPillGlideContent,
  TabPillGlideList,
  TabPillGlideTrigger,
} from "./tab-pill-glide";

const boxesByName: Record<string, { left: number; width: number }> = {
  Account: { left: 4, width: 80 },
  Billing: { left: 84, width: 88 },
  Notifications: { left: 172, width: 120 },
};

const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;

function mockLayout() {
  HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.getAttribute("data-slot") === "tab-pill-glide-list") {
      return {
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 300,
        bottom: 32,
        width: 300,
        height: 32,
        toJSON: () => ({}),
      } as DOMRect;
    }
    if (this.getAttribute("data-slot") === "tab-pill-glide-trigger") {
      const label =
        this.querySelector("[data-slot=tab-pill-glide-label]")?.textContent ??
        this.textContent ??
        "";
      const box = boxesByName[label] ?? { left: 0, width: 0 };
      return {
        x: box.left,
        y: 3,
        left: box.left,
        top: 3,
        right: box.left + box.width,
        bottom: 29,
        width: box.width,
        height: 26,
        toJSON: () => ({}),
      } as DOMRect;
    }
    if (this.getAttribute("data-slot") === "tab-pill-glide-pill") {
      const left = Number.parseFloat(this.style.left || "0");
      const width = Number.parseFloat(this.style.width || "0");
      return {
        x: left,
        y: 3,
        left,
        top: 3,
        right: left + width,
        bottom: 29,
        width,
        height: 26,
        toJSON: () => ({}),
      } as DOMRect;
    }
    return originalGetBoundingClientRect.call(this);
  };
}

function pill() {
  return document.querySelector(
    "[data-slot=tab-pill-glide-pill]"
  ) as HTMLElement;
}

function renderTabs(disabledBilling = false) {
  return render(
    <TabPillGlide defaultValue="account">
      <TabPillGlideList>
        <TabPillGlideTrigger value="account">Account</TabPillGlideTrigger>
        <TabPillGlideTrigger value="billing" disabled={disabledBilling}>
          Billing
        </TabPillGlideTrigger>
        <TabPillGlideTrigger value="notifications">
          Notifications
        </TabPillGlideTrigger>
      </TabPillGlideList>
      <TabPillGlideContent value="account">Account panel</TabPillGlideContent>
      <TabPillGlideContent value="billing">Billing panel</TabPillGlideContent>
      <TabPillGlideContent value="notifications">
        Notifications panel
      </TabPillGlideContent>
    </TabPillGlide>
  );
}

beforeEach(() => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    }
  );
  mockLayout();
});

afterEach(() => {
  HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  vi.unstubAllGlobals();
});

describe("TabPillGlide", () => {
  it("renders the triggers and the default panel", () => {
    renderTabs();
    expect(screen.getByRole("tab", { name: "Account" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByText("Account panel")).toBeInTheDocument();
  });

  it("shows the matching panel after a trigger click", async () => {
    const user = userEvent.setup();
    renderTabs();
    await user.click(screen.getByRole("tab", { name: "Billing" }));
    expect(screen.getByText("Billing panel")).toBeInTheDocument();
  });

  it("moves the pill to the active trigger", async () => {
    const user = userEvent.setup();
    renderTabs();
    await user.click(screen.getByRole("tab", { name: "Billing" }));
    await waitFor(() => {
      expect(Number.parseFloat(pill().style.left)).toBeCloseTo(
        boxesByName.Billing.left
      );
      expect(Number.parseFloat(pill().style.width)).toBeCloseTo(
        boxesByName.Billing.width
      );
    });
  });

  it("stretches the pill so the front edge leads", async () => {
    const user = userEvent.setup();
    renderTabs();
    await user.click(screen.getByRole("tab", { name: "Notifications" }));
    await waitFor(() => {
      expect(Number.parseFloat(pill().style.width)).toBeGreaterThan(
        boxesByName.Notifications.width
      );
    });
    expect(Number.parseFloat(pill().style.left)).toBeCloseTo(
      boxesByName.Account.left
    );
    await waitFor(() => {
      const billingInk = screen
        .getByRole("tab", { name: "Billing" })
        .querySelector("[data-slot=tab-pill-glide-ink]") as HTMLElement;
      expect(billingInk.style.clipPath).not.toBe("inset(0 100% 0 0)");
    });
  });

  it("changes tab and moves the pill with the keyboard", async () => {
    const user = userEvent.setup();
    renderTabs();
    screen.getByRole("tab", { name: "Account" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Billing" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await waitFor(() => {
      expect(Number.parseFloat(pill().style.left)).toBeCloseTo(
        boxesByName.Billing.left
      );
    });
  });

  it("does not activate a disabled trigger", async () => {
    const user = userEvent.setup();
    renderTabs(true);
    await user.click(screen.getByRole("tab", { name: "Billing" }));
    expect(screen.getByRole("tab", { name: "Account" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByText("Account panel")).toBeInTheDocument();
  });

  it("still settles the pill when reduced motion is preferred", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })
    );
    const user = userEvent.setup();
    renderTabs();
    await user.click(screen.getByRole("tab", { name: "Billing" }));
    await waitFor(() => {
      expect(Number.parseFloat(pill().style.left)).toBeCloseTo(
        boxesByName.Billing.left
      );
      expect(Number.parseFloat(pill().style.width)).toBeCloseTo(
        boxesByName.Billing.width
      );
    });
  });
});
