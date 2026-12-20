import { StrictMode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Properties from "../../pages/Properties/Properties";
import PropertyDetails from "../../pages/Properties/PropertyDetails";
import PropertyCard from "../../components/property/PropertyCard";
import { AuthContext } from "../../context/authContext";
import * as propertyData from "../../data/properties";
import api from "../../services/api";
import propertyService from "../../services/propertyService";

const renderDetails = (id, user = null, strict = false) => {
  const content = (
    <AuthContext.Provider value={{ user }}>
      <MemoryRouter initialEntries={[`/property/${id}`]}>
        <Routes>
          <Route path="/property/:id" element={<PropertyDetails />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
  return render(strict ? <StrictMode>{content}</StrictMode> : content);
};

describe("property pages", () => {
  it("filters available properties from the search query", () => {
    render(
      <MemoryRouter initialEntries={["/properties?location=Lahore&type=flat"]}>
        <Routes>
          <Route path="/properties" element={<Properties />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("DLF Urban Grande Towers")).toBeInTheDocument();
    expect(screen.getByText("Garden View Apartments")).toBeInTheDocument();
    expect(screen.queryByText("Emerald Sky Signature Villas")).not.toBeInTheDocument();
    expect(screen.getByText("3 properties found")).toBeInTheDocument();
  });

  it("shows a clear empty state when no properties match", () => {
    render(
      <MemoryRouter initialEntries={["/properties?location=Unknown%20City"]}>
        <Routes>
          <Route path="/properties" element={<Properties />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("0 properties found")).toBeInTheDocument();
    expect(screen.getByText(/no properties match your search/i))
      .toBeInTheDocument();
  });

  it.each([
    ["available", "Available"],
    ["sold", "Sold"],
    ["rented", "Rented"],
  ])("shows %s status on the property card", (status, label) => {
    render(
      <MemoryRouter>
        <PropertyCard
          property={{
            ...propertyData.properties[0],
            id: `property-${status}`,
            status,
            views: 7,
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("shows details for an available property", () => {
    renderDetails("1");

    expect(screen.getByRole("heading", {
      name: "DLF Urban Grande Towers",
    })).toBeInTheDocument();
    expect(screen.getByText("Premium high-rise apartment offering modern lifestyle with spacious layouts and luxury interiors. Features large balconies, modular kitchen, and excellent cross ventilation."))
      .toBeInTheDocument();
  });

  it("allows browsing property photos with previous and next controls", async () => {
    const user = userEvent.setup();
    const property = {
      ...propertyData.properties[0],
      images: [
        { url: "https://example.com/property-1.jpg" },
        { url: "https://example.com/property-2.jpg" },
      ],
    };
    const propertySpy = vi.spyOn(propertyService, "getById")
      .mockResolvedValue(property);

    renderDetails("1");

    expect(await screen.findByRole("img", {
      name: `${property.title} photo 1`,
    })).toHaveAttribute("src", "https://example.com/property-1.jpg");

    await user.click(screen.getByRole("button", { name: "Next property photo" }));
    expect(screen.getByRole("img", {
      name: `${property.title} photo 2`,
    })).toHaveAttribute("src", "https://example.com/property-2.jpg");
    expect(screen.getByText("2 / 2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous property photo" }));
    expect(screen.getByRole("img", {
      name: `${property.title} photo 1`,
    })).toHaveAttribute("src", "https://example.com/property-1.jpg");

    propertySpy.mockRestore();
  });

  it("shows sold properties without offering a purchase action", () => {
    renderDetails("8", { role: "buyer" });

    expect(screen.getByRole("heading", { name: "Metro Heights Residency" }))
      .toBeInTheDocument();
    expect(screen.getByText("Sold")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Purchase this property" }))
      .not.toBeInTheDocument();
  });

  it("offers purchase checkout only to buyers for sale listings", () => {
    const propertySpy = vi.spyOn(propertyData, "getPropertyById").mockReturnValue({
      ...propertyData.properties[0],
      purpose: "sale",
    });

    const { unmount } = renderDetails("1", { role: "buyer" });
    expect(screen.getByRole("button", { name: "Purchase this property" }))
      .toBeInTheDocument();
    unmount();

    renderDetails("1", { role: "agent" });
    expect(screen.queryByRole("button", { name: "Purchase this property" }))
      .not.toBeInTheDocument();
    propertySpy.mockRestore();
  });

  it("counts a detail visit once even when StrictMode replays the effect", async () => {
    const propertySpy = vi.spyOn(propertyService, "getById")
      .mockResolvedValue(propertyData.properties[0]);

    renderDetails("1", null, true);

    expect(await screen.findByRole("heading", {
      name: "DLF Urban Grande Towers",
    })).toBeInTheDocument();
    expect(propertySpy).toHaveBeenCalledTimes(1);
    expect(propertySpy).toHaveBeenCalledWith("1", { trackView: true });

    propertySpy.mockRestore();
  });

  it("requests database view tracking when fetching a detail page", async () => {
    const apiSpy = vi.spyOn(api, "get").mockResolvedValue({
      data: { data: { _id: "tracked-property", status: "available" } },
    });

    await propertyService.getById("tracked-property", { trackView: true });

    expect(apiSpy).toHaveBeenCalledWith("/property/tracked-property", {
      params: { trackView: true },
    });
    apiSpy.mockRestore();
  });
});
