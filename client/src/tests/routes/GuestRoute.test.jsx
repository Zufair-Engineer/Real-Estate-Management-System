import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import GuestRoute from "../../routes/GuestRoute"

vi.mock("../../hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

describe("GuestRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderRoute = (authState) => {
    useAuth.mockReturnValue(authState);

    return render(
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<h1>Login Page</h1>} />
            <Route path="/register" element={<h1>Register Page</h1>} />
          </Route>

          <Route path="/" element={<h1>Dashboard</h1>} />
          <Route path="/dashboard" element={<h1>Dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    );
  };

  it("renders login page for guest user", () => {
    renderRoute({
      isAuthenticated: false,
      loading: false,
    });

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("allows guest to access register page", () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      loading: false,
    });

    render(
      <MemoryRouter initialEntries={["/register"]}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/register" element={<h1>Register Page</h1>} />
          </Route>
          <Route path="/dashboard" element={<h1>Dashboard</h1>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Register Page")).toBeInTheDocument();
  });

  it("redirects authenticated user to dashboard", () => {
    renderRoute({
      isAuthenticated: true,
      loading: false,
    });

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
  });

  it("shows loading spinner while checking authentication", () => {
    const { container } = renderRoute({
      isAuthenticated: false,
      loading: true,
    });

    expect(container.querySelector(".animate-spin")).toBeInTheDocument();
  });

  it("does not render login page while loading", () => {
    renderRoute({
      isAuthenticated: false,
      loading: true,
    });

    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
  });

  it("prevents authenticated users from accessing login", () => {
    renderRoute({
      isAuthenticated: true,
      loading: false,
    });

    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
  });

  it("does not render protected dashboard for guest users", () => {
    renderRoute({
      isAuthenticated: false,
      loading: false,
    });

    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument();
  });
});