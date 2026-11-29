import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  findOneAndUpdate: vi.fn(),
}));

vi.mock("../models/user.model.js", () => ({
  default: {
    find: mocks.find,
    findOneAndUpdate: mocks.findOneAndUpdate,
  },
}));

import {
  getPendingAgents,
  reviewAgentApplication,
} from "../controllers/admin.controller.js";

const runController = (controller, request = {}) =>
  new Promise((resolve, reject) => {
    const response = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        resolve({ statusCode: this.statusCode, body });
        return this;
      },
    };

    controller(request, response, reject);
  });

describe("admin agent approval", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns only pending agent applications", async () => {
    const agents = [{ _id: "agent-1", approvalStatus: "pending" }];
    const query = {
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockResolvedValue(agents),
    };
    mocks.find.mockReturnValue(query);

    const result = await runController(getPendingAgents);

    expect(mocks.find).toHaveBeenCalledWith({
      role: "agent",
      approvalStatus: "pending",
    });
    expect(result.body.data.agents).toEqual(agents);
  });

  it("approves a pending agent and returns a safe user", async () => {
    const agent = {
      _id: "507f1f77bcf86cd799439011",
      role: "agent",
      approvalStatus: "approved",
    };
    const query = {
      select: vi.fn().mockResolvedValue(agent),
    };
    mocks.findOneAndUpdate.mockReturnValue(query);

    const result = await runController(reviewAgentApplication, {
      params: { id: agent._id },
      body: { status: "approved" },
    });

    expect(mocks.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: agent._id,
        role: "agent",
        approvalStatus: "pending",
      },
      { $set: { approvalStatus: "approved" } },
      { new: true, runValidators: true }
    );
    expect(result.statusCode).toBe(200);
    expect(result.body.data.user).toEqual(agent);
  });

  it("rejects unsupported approval statuses", async () => {
    await expect(
      runController(reviewAgentApplication, {
        params: { id: "507f1f77bcf86cd799439011" },
        body: { status: "admin" },
      })
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(mocks.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it("rejects malformed agent IDs", async () => {
    await expect(
      runController(reviewAgentApplication, {
        params: { id: "not-an-id" },
        body: { status: "approved" },
      })
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(mocks.findOneAndUpdate).not.toHaveBeenCalled();
  });
});
