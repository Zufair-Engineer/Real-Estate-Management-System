import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useContext } from "react";
import { AuthProvider, AuthContext } from "../../context/authContext";
import axiosInstance from "../../api/axiosInstance";

vi.mock("../../api/axiosInstance", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

const Consumer = () => {
  const {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    getCurrentUser,
  } = useContext(AuthContext);

  return (
    <>
      <p data-testid="user">{user?.name || "No User"}</p>
      <p data-testid="loading">{String(loading)}</p>
      <p data-testid="authenticated">{String(isAuthenticated)}</p>

      <button onClick={() => login({ email: "test@gmail.com", password: "123456" })}>
        Login
      </button>

      <button onClick={() => register({ name: "Test", email: "test@gmail.com" })}>
        Register
      </button>

      <button onClick={logout}>Logout</button>
      <button onClick={() => updateProfile({ fullName: "Updated" })}>
        Update profile
      </button>

      <button onClick={getCurrentUser}>Get Current User</button>
    </>
  );
};

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    axiosInstance.get.mockRejectedValue(new Error("Unauthorized"));
  });

  const renderProvider = () =>
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );

  it("initializes user as null", async () => {
    renderProvider();

    expect(await screen.findByText("No User")).toBeInTheDocument();
  });

  it("sets loading to false after checking authentication", async () => {
    renderProvider();

    expect(await screen.findByTestId("loading")).toHaveTextContent("false");
  });

  it("fetches current authenticated user", async () => {
    axiosInstance.get.mockResolvedValue({
      data: { data: { user: { name: "John" } } },
    });

    renderProvider();

    expect(await screen.findByText("John")).toBeInTheDocument();
    expect(axiosInstance.get).toHaveBeenCalledWith("/auth/me");
  });

  it("handles current user request failure", async () => {
    renderProvider();

    expect(await screen.findByText("No User")).toBeInTheDocument();
    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
  });

  it("login updates user state", async () => {
    const user = userEvent.setup();

    axiosInstance.post.mockResolvedValue({
      data: { data: { user: { name: "John" } } },
    });

    renderProvider();

    await user.click(screen.getByRole("button", { name: "Login" }));

    expect(await screen.findByText("John")).toBeInTheDocument();
    expect(axiosInstance.post).toHaveBeenCalledWith("/auth/login", {
      email: "test@gmail.com",
      password: "123456",
    });
  });

  it("updates the current user with the profile response", async () => {
    const user = userEvent.setup();

    axiosInstance.patch.mockResolvedValue({
      data: { data: { user: { name: "Updated" } } },
    });

    renderProvider();
    await user.click(screen.getByRole("button", { name: "Update profile" }));

    expect(await screen.findByText("Updated")).toBeInTheDocument();
    expect(axiosInstance.patch).toHaveBeenCalledWith("/auth/me", {
      fullName: "Updated",
    });
  });

  it("register updates user state", async () => {
    const user = userEvent.setup();

    axiosInstance.post.mockResolvedValue({
      data: { data: { user: { name: "Test" } } },
    });

    renderProvider();

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(await screen.findByText("Test")).toBeInTheDocument();
    expect(axiosInstance.post).toHaveBeenCalledWith(
      "/auth/register",
      { name: "Test", email: "test@gmail.com" }
    );
  });

  it("does not authenticate an agent while their account awaits approval", async () => {
    const user = userEvent.setup();

    axiosInstance.post.mockResolvedValue({
      data: {
        data: {
          user: {
            fullName: "Pending Agent",
            role: "agent",
            approvalStatus: "pending",
          },
        },
      },
    });

    renderProvider();
    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(await screen.findByTestId("authenticated")).toHaveTextContent("false");
    expect(screen.getByTestId("user")).toHaveTextContent("No User");
  });

  it("logout clears user state", async () => {
    const user = userEvent.setup();

    axiosInstance.get.mockResolvedValue({
      data: { data: { user: { name: "John" } } },
    });

    axiosInstance.post.mockResolvedValue({ data: {} });

    renderProvider();

    expect(await screen.findByText("John")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Logout" }));

    expect(await screen.findByText("No User")).toBeInTheDocument();
    expect(axiosInstance.get).toHaveBeenCalledWith("/auth/logout");
  });

  it("isAuthenticated returns true when user exists", async () => {
    axiosInstance.get.mockResolvedValue({
      data: { data: { user: { name: "John" } } },
    });

    renderProvider();

    expect(await screen.findByText("John")).toBeInTheDocument();
    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");
  });
});