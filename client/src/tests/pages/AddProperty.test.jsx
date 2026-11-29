import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import AddProperty from "../../pages/Properties/AddProperty";
import propertyService from "../../services/propertyService";

vi.mock("../../services/propertyService", () => ({
  default: { create: vi.fn() },
}));

const CurrentPath = () => {
  const { pathname } = useLocation();
  return <p>Current path: {pathname}</p>;
};

describe("AddProperty", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("submits listing details and navigates to the created property", async () => {
    const user = userEvent.setup();
    propertyService.create.mockResolvedValue({ id: "property-123" });

    render(
      <MemoryRouter initialEntries={["/properties/new"]}>
        <Routes>
          <Route path="/properties/new" element={<AddProperty />} />
          <Route path="/property/:id" element={<CurrentPath />} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText("Listing title"), "DHA family home");
    await user.type(
      screen.getByLabelText("Description"),
      "A spacious family home in a secure neighborhood."
    );
    await user.type(screen.getByLabelText("Price (PKR)"), "250000");
    await user.type(screen.getByLabelText("Area size"), "10");
    await user.type(screen.getByLabelText("City"), "Lahore");
    await user.type(screen.getByLabelText("Area or neighborhood"), "DHA");
    await user.type(screen.getByLabelText("Street address"), "Main Street");
    await user.click(screen.getByRole("button", { name: "Create listing" }));

    await waitFor(() => expect(propertyService.create).toHaveBeenCalledOnce());
    const submitted = propertyService.create.mock.calls[0][0];
    expect(submitted.get("propertyType")).toBe("house");
    expect(submitted.get("purpose")).toBe("sale");
    expect(JSON.parse(submitted.get("location"))).toEqual({
      city: "Lahore",
      area: "DHA",
      address: "Main Street",
    });
    expect(screen.getByText("Current path: /property/property-123"))
      .toBeInTheDocument();
  });

  it("rejects more than ten photos before submitting", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AddProperty />
      </MemoryRouter>
    );

    const input = screen.getByLabelText("Upload property photos");
    const files = Array.from({ length: 11 }, (_, index) =>
      new File([`image-${index}`], `image-${index}.jpg`, { type: "image/jpeg" })
    );
    await user.upload(input, files);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "You can upload a maximum of 10 images."
    );
    expect(propertyService.create).not.toHaveBeenCalled();
  });
});
