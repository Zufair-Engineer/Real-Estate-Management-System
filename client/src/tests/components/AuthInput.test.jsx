
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AuthInput from "../../components/auth/AuthInput";

describe("AuthInput", () => {
  it("renders correctly", () => {
    render(<AuthInput label="Email" name="email" />);

    expect(
      screen.getByLabelText("Email", { exact: true })
    ).toBeInTheDocument();
  });

  it("renders placeholder", () => {
    render(
      <AuthInput
        label="Email"
        name="email"
        placeholder="Enter email"
      />
    );

    expect(
      screen.getByPlaceholderText("Enter email")
    ).toBeInTheDocument();
  });

  it("accepts user input", async () => {
    const user = userEvent.setup();

    render(<AuthInput label="Email" name="email" />);

    const input = screen.getByLabelText("Email");
    await user.type(input, "test@gmail.com");

    expect(input).toHaveValue("test@gmail.com");
  });

  it("renders password type", () => {
    render(
      <AuthInput
        label="Password"
        name="password"
        type="password"
      />
    );

    const input = document.getElementById("password");

    expect(input).toHaveAttribute("type", "password");
  });

  it("renders required attribute", () => {
    render(
      <AuthInput label="Email" name="email" required />
    );

    expect(screen.getByLabelText("Email")).toBeRequired();
  });

  it("renders error message", () => {
    render(
      <AuthInput
        label="Email"
        name="email"
        error="Invalid email"
      />
    );

    expect(screen.getByText("Invalid email")).toBeInTheDocument();
  });

  it("renders disabled input", () => {
    render(
      <AuthInput label="Email" name="email" disabled />
    );

    expect(screen.getByLabelText("Email")).toBeDisabled();
  });

  it("renders correct input type", () => {
    render(
      <AuthInput label="Email" name="email" type="email" />
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "type",
      "email"
    );
  });
});
