import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AuthButton from "../../components/auth/AuthButton";

describe("AuthButton", () => {
  it("renders button text", () => {
    render(<AuthButton>Login</AuthButton>);

    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });

  it("calls onClick when clicked", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<AuthButton onClick={handleClick}>Login</AuthButton>);

    await user.click(screen.getByRole("button"));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("renders disabled state", () => {
    render(<AuthButton disabled>Login</AuthButton>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("does not call onClick when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <AuthButton disabled onClick={handleClick}>
        Login
      </AuthButton>
    );

    await user.click(screen.getByRole("button"));

    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders loading state", () => {
    render(<AuthButton loading>Login</AuthButton>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("disables button during loading", () => {
    render(<AuthButton loading>Login</AuthButton>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("renders custom button type", () => {
    render(<AuthButton type="submit">Login</AuthButton>);

    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("does not trigger click during loading", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <AuthButton loading onClick={handleClick}>
        Login
      </AuthButton>
    );

    await user.click(screen.getByRole("button"));

    expect(handleClick).not.toHaveBeenCalled();
  });
});