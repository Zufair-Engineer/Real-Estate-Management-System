import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NavLinksAuth from "../../components/layout/NavLinksAuth";

describe("authenticated navigation links", () => {
  it("links to the wishlist and contact pages", () => {
    render(
      <MemoryRouter>
        <NavLinksAuth />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Wishlist" })).toHaveAttribute(
      "href",
      "/wishlist"
    );
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "href",
      "/contact"
    );
  });

  it("shows listing management only to agents and admins", () => {
    const { rerender } = render(
      <MemoryRouter>
        <NavLinksAuth user={{ role: "buyer" }} />
      </MemoryRouter>
    );

    expect(screen.queryByRole("link", { name: "Add Property" })).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <NavLinksAuth user={{ role: "agent" }} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link", { name: "Add Property" })).toHaveAttribute(
      "href",
      "/properties/new"
    );
  });

  it("shows agent approval management only to admins", () => {
    const { rerender } = render(
      <MemoryRouter>
        <NavLinksAuth user={{ role: "agent" }} />
      </MemoryRouter>
    );

    expect(
      screen.queryByRole("link", { name: "Agent Approvals" })
    ).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <NavLinksAuth user={{ role: "admin" }} />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "Agent Approvals" })).toHaveAttribute(
      "href",
      "/admin/agents"
    );
  });

  it("shows purchase history only to buyers", () => {
    render(
      <MemoryRouter>
        <NavLinksAuth user={{ role: "buyer" }} />
      </MemoryRouter>
    );

    expect(screen.getByRole("link", { name: "My Purchases" })).toHaveAttribute(
      "href",
      "/purchases"
    );
    expect(screen.queryByRole("link", { name: "Add Property" })).not.toBeInTheDocument();
  });
});
