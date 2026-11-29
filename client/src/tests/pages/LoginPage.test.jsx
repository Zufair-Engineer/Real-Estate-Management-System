
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Login from "../../pages/auth/Login";
import { useAuth } from "../../hooks/useAuth";
vi.mock("../../hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

describe("Login", () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    useAuth.mockReturnValue({
      login: mockLogin,
      loading: false,
    });
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

  it("renders login form", () => {
    renderPage();

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /buyer/i })).toBeChecked();

    expect(
      screen.getByRole("button", { name: /login/i })
    ).toBeInTheDocument();
  });

  it("accepts email input", async () => {
    const user = userEvent.setup();
    renderPage();

    const email = screen.getByLabelText("Email");

    await user.type(email, "test@gmail.com");

    expect(email).toHaveValue("test@gmail.com");
  });

  it("accepts password input", async () => {
    const user = userEvent.setup();
    renderPage();

    const password = screen.getByLabelText("Password");

    await user.type(password, "Password123");

    expect(password).toHaveValue("Password123");
  });

  it("validates empty email", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("validates invalid email", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText("Email"), "invalid-email");
    await user.type(screen.getByLabelText("Password"), "Password123");

    await user.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("validates empty password", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText("Email"), "test@gmail.com");

    await user.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("submits correct credentials", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText("Email"), "test@gmail.com");
    await user.type(screen.getByLabelText("Password"), "Password123");

    await user.click(
      screen.getByRole("button", { name: /login/i })
    );

    expect(mockLogin).toHaveBeenCalled();
  });

  it("submits the selected role with the login credentials", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText("Email"), "agent@example.com");
    await user.type(screen.getByLabelText("Password"), "Password123");
    await user.click(screen.getByRole("radio", { name: /agent/i }));
    await user.click(screen.getByRole("button", { name: /login/i }));

    expect(mockLogin).toHaveBeenCalledWith({
      email: "agent@example.com",
      password: "Password123",
      role: "agent",
    });
  });

  it("displays loading state", () => {
    useAuth.mockReturnValue({
      login: mockLogin,
      loading: true,
    });

    renderPage();

    expect(document.querySelector('button[type="submit"]')).toBeDisabled();
  });

  it("prevents multiple submissions", () => {
    useAuth.mockReturnValue({
      login: mockLogin,
      loading: true,
    });

    renderPage();

    expect(document.querySelector('button[type="submit"]')).toBeDisabled();

    expect(mockLogin).not.toHaveBeenCalled();
  });
});
