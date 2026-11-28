import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import ProtectedRoute from "../../routes/ProtectedRoute";

vi.mock("../../hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderRoute = (authState, allowedRoles) => {
    useAuth.mockReturnValue(authState);

    return render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
            <Route path="/dashboard" element={<h1>Dashboard</h1>} />
          </Route>

          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route path="/unauthorized" element={<h1>Unauthorized Page</h1>} />
        </Routes>
      </MemoryRouter>
    );
  };

  it("renders protected page for authenticated user", () => {
    renderRoute({
      user: { role: "admin" },
      isAuthenticated: true,
      loading: false,
    });

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });

  it("redirects unauthenticated user to login", () => {
    renderRoute({
      user: null,
      isAuthenticated: false,
      loading: false,
    });

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("shows loading spinner while checking authentication", () => {
    const { container } = renderRoute({
      user: null,
      isAuthenticated: false,
      loading: true,
    });

    expect(container.querySelector(".animate-spin")).toBeInTheDocument();
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
  });

  it("allows authorized admin role", () => {
    renderRoute(
      {
        user: { role: "admin" },
        isAuthenticated: true,
        loading: false,
      },
      ["admin"]
    );

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });

  it("allows multiple authorized roles", () => {
    renderRoute(
      {
        user: { role: "agent" },
        isAuthenticated: true,
        loading: false,
      },
      ["admin", "agent"]
    );

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });

  it("redirects unauthorized role", () => {
    renderRoute(
      {
        user: { role: "user" },
        isAuthenticated: true,
        loading: false,
      },
      ["admin"]
    );

    expect(screen.getByText("Unauthorized Page")).toBeInTheDocument();
  });

  it("allows access when allowedRoles is undefined", () => {
    renderRoute({
      user: { role: "user" },
      isAuthenticated: true,
      loading: false,
    });

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });

  it("redirects when user is null even if authenticated is true", () => {
    renderRoute({
      user: null,
      isAuthenticated: true,
      loading: false,
    });

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("does not render protected content while loading", () => {
    renderRoute({
      user: { role: "admin" },
      isAuthenticated: true,
      loading: true,
    });

    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
  });
});