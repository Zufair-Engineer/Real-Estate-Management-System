import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ProfileAvatar from "../../components/layout/ProfileAvatar";

describe("ProfileAvatar", () => {
  it("renders a user's uploaded avatar URL", () => {
    render(
      <ProfileAvatar
        user={{
          fullName: "Jane Doe",
          avatar: { url: "https://res.cloudinary.com/example/avatar.jpg" },
        }}
        className="avatar"
      />
    );

    expect(
      screen.getByRole("img", { name: "Jane Doe profile picture" })
    ).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/example/avatar.jpg"
    );
  });

  it("falls back to initials when the image cannot load", () => {
    render(
      <ProfileAvatar
        user={{
          fullName: "Jane Doe",
          avatar: { url: "https://res.cloudinary.com/example/avatar.jpg" },
        }}
        className="avatar"
      />
    );

    fireEvent.error(
      screen.getByRole("img", { name: "Jane Doe profile picture" })
    );

    expect(
      screen.getByRole("img", { name: "Jane Doe profile picture" })
    ).toHaveTextContent("JD");
  });

  it("shows initials when the user has no uploaded avatar", () => {
    render(<ProfileAvatar user={{ fullName: "Jane Doe" }} className="avatar" />);

    expect(
      screen.getByRole("img", { name: "Jane Doe profile picture" })
    ).toHaveTextContent("JD");
  });
});
