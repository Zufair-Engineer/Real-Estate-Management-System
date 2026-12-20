import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { createCroppedAvatar } from "../../utils/cropAvatar";
import EditProfile from "../../pages/profile/EditProfile";

vi.mock("../../hooks/useAuth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("react-easy-crop", () => ({
  default: ({ onCropComplete }) => (
    <button
      type="button"
      onClick={() =>
        onCropComplete(null, { x: 10, y: 15, width: 100, height: 100 })
      }
    >
      Set test crop area
    </button>
  ),
}));

vi.mock("../../utils/cropAvatar", () => ({
  createCroppedAvatar: vi.fn(),
}));

describe("EditProfile", () => {
  const updateProfile = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    updateProfile.mockResolvedValue({});
    createCroppedAvatar.mockResolvedValue(
      new Blob(["cropped"], { type: "image/jpeg" })
    );
    useAuth.mockReturnValue({
      user: {
        _id: "user-1",
        fullName: "Jane Doe",
        email: "jane@example.com",
        phone: "555-0100",
        avatar: {
          url: "https://res.cloudinary.com/example/jane.jpg",
        },
      },
      updateProfile,
    });
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <EditProfile />
      </MemoryRouter>
    );

  it("shows the current profile details and picture", () => {
    renderPage();

    expect(screen.getByLabelText("Full name")).toHaveValue("Jane Doe");
    expect(screen.getByLabelText("Phone number")).toHaveValue("555-0100");
    expect(
      screen.getByRole("img", { name: "Jane Doe profile picture" })
    ).toHaveAttribute("src", "https://res.cloudinary.com/example/jane.jpg");
  });

  it("opens the full-size profile picture preview and closes it with Escape", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(
    screen.getByRole("button", { name: "View full profile picture" })
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
    screen.getByRole("img", { name: "Jane Doe full-size profile picture" })
    ).toHaveAttribute("src", "https://res.cloudinary.com/example/jane.jpg");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("submits changed details and an optional replacement picture", async () => {
    const user = userEvent.setup();
    renderPage();

    const avatarFile = new File(["avatar"], "profile.png", {
      type: "image/png",
    });
    await user.clear(screen.getByLabelText("Full name"));
    await user.type(screen.getByLabelText("Full name"), "Jane Smith");
    await user.clear(screen.getByLabelText("Phone number"));
    await user.type(screen.getByLabelText("Phone number"), "555-0199");
    await user.upload(
      screen.getByLabelText("Change profile picture"),
      avatarFile
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Set test crop area" }));
    await user.click(screen.getByRole("button", { name: "Apply crop" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    );
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    const profileData = updateProfile.mock.calls[0][0];
    expect(profileData.get("fullName")).toBe("Jane Smith");
    expect(profileData.get("phone")).toBe("555-0199");
    expect(profileData.get("avatar")).toMatchObject({
      name: "profile-picture.jpg",
      type: "image/jpeg",
    });
    expect(createCroppedAvatar).toHaveBeenCalledWith(
      expect.any(String),
      { x: 10, y: 15, width: 100, height: 100 }
    );
  });
});
