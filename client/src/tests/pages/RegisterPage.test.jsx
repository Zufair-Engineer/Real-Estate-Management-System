import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {useAuth} from "../../hooks/useAuth";
import Register from "../../pages/auth/Register"

vi.mock("../../hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

describe("Register", () => {
  const mockRegister = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({
      register: mockRegister,
      loading: false,
    });
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

  it("renders registration form", () => {
    renderPage();

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /buyer/i })).toBeChecked();
  });

  it("places role selection below password fields and above registration", () => {
    renderPage();

    const confirmPassword = screen.getByLabelText(/confirm password/i);
    const roleSelector = screen.getByRole("group", {
      name: /register as/i,
    });
    const submit = screen.getByRole("button", { name: /create account/i });

    expect(
      confirmPassword.compareDocumentPosition(roleSelector) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
    expect(
      roleSelector.compareDocumentPosition(submit) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("accepts name input", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText(/name/i), "John Doe");

    expect(screen.getByLabelText(/name/i)).toHaveValue("John Doe");
  });

  it("accepts email input", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText(/email/i), "john@gmail.com");

    expect(screen.getByLabelText(/email/i)).toHaveValue("john@gmail.com");
  });

  it("accepts password input", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText(/^password$/i), "Password123");

    expect(screen.getByLabelText(/^password$/i)).toHaveValue("Password123");
  });

  it("validates empty fields", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("validates invalid email", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText(/name/i), "John");
    await user.type(screen.getByLabelText(/email/i), "invalid-email");
    await user.type(screen.getByLabelText(/^password$/i), "Password123");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("validates password mismatch", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText(/name/i), "John");
    await user.type(screen.getByLabelText(/email/i), "john@gmail.com");
    await user.type(screen.getByLabelText(/^password$/i), "Password123");
    await user.type(screen.getByLabelText(/confirm password/i), "Wrong123");

    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it("submits valid registration data", async () => {
    const user = userEvent.setup();
    renderPage();

    const avatarFile = new File(["avatar"], "profile.png", {
      type: "image/png",
    });
    await user.upload(
      screen.getByLabelText(/upload profile picture/i),
      avatarFile
    );
    await user.type(screen.getByLabelText(/name/i), "John Doe");
    await user.type(screen.getByLabelText(/email/i), "john@gmail.com");
    await user.type(screen.getByLabelText(/phone/i), "1234567890");
    await user.type(screen.getByLabelText(/^password$/i), "Password123");
    await user.type(screen.getByLabelText(/confirm password/i), "Password123");
    await user.click(screen.getByRole("radio", { name: /agent/i }));

    await user.click(screen.getByRole("button", { name: /create account/i }));

    const formData = mockRegister.mock.calls[0][0];
    expect(formData.get("role")).toBe("agent");
    expect(formData.get("avatar")).toBe(avatarFile);
  });

  it("displays loading state", () => {
    useAuth.mockReturnValue({
      register: mockRegister,
      loading: true,
    });

    renderPage();

    expect(document.querySelector('button[type="submit"]')).toBeDisabled();
  });

  it("prevents multiple submissions while loading", () => {
    useAuth.mockReturnValue({
      register: mockRegister,
      loading: true,
    });

    renderPage();

    expect(document.querySelector('button[type="submit"]')).toBeDisabled();
  });
});