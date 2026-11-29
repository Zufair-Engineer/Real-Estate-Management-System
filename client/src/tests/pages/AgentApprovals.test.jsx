import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AgentApprovals from "../../pages/admin/AgentApprovals";
import adminService from "../../services/adminService";

vi.mock("../../services/adminService", () => ({
  default: {
    getPendingAgents: vi.fn(),
    reviewAgent: vi.fn(),
  },
}));

describe("AgentApprovals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads pending applications and removes an approved agent", async () => {
    const agent = {
      _id: "agent-1",
      fullName: "Agent One",
      email: "agent@example.com",
      approvalStatus: "pending",
    };
    adminService.getPendingAgents.mockResolvedValue([agent]);
    adminService.reviewAgent.mockResolvedValue({
      ...agent,
      approvalStatus: "approved",
    });

    const user = userEvent.setup();
    render(<AgentApprovals />);

    expect(await screen.findByText("agent@example.com")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Approve" }));

    await waitFor(() => {
      expect(adminService.reviewAgent).toHaveBeenCalledWith(
        "agent-1",
        "approved"
      );
    });
    expect(
      await screen.findByText("No pending agent applications")
    ).toBeInTheDocument();
  });

  it("shows an error when pending applications cannot be loaded", async () => {
    adminService.getPendingAgents.mockRejectedValue(
      new Error("Unable to load applications")
    );

    render(<AgentApprovals />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Unable to load applications"
    );
  });
});
