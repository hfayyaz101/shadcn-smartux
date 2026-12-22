import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SiteHeader } from "./site-header";

vi.mock("next/navigation", () => ({
  usePathname: () => "/docs/search-expand",
}));

describe("SiteHeader search", () => {
  it("shows every component link when search opens", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    expect(screen.queryByRole("link", { name: "Hold to confirm" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "Search" }));

    expect(
      screen.getByRole("link", { name: "Hold to confirm" })
    ).toHaveAttribute("href", "/docs/hold-to-confirm");
    expect(screen.getByRole("link", { name: "Toggle squash" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Magnetic button" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Tab pill glide" })).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Skeleton handoff" })
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Button to progress" })
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Origin aware menu" })
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Search expand" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("filters suggestions as the query changes", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    await user.type(screen.getByRole("searchbox"), "menu");

    expect(
      screen.getByRole("link", { name: "Origin aware menu" })
    ).toBeVisible();
    expect(screen.queryByRole("link", { name: "Hold to confirm" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Search expand" })).toBeNull();
  });

  it("aligns the search control with the components trigger", () => {
    render(<SiteHeader />);

    const search = document.querySelector("header [data-slot=search-expand]");
    const wrap = search?.parentElement?.parentElement;
    expect(wrap).toHaveClass("inline-flex");
    expect(wrap).toHaveClass("items-center");
  });

  it("shows No components when nothing matches", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    await user.click(screen.getByRole("button", { name: "Search" }));
    await user.type(screen.getByRole("searchbox"), "zzzz");

    expect(screen.getByText("No components")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Hold to confirm" })).toBeNull();
  });
});
