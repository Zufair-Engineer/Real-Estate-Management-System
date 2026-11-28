import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    findById: vi.fn(),
}));

vi.mock("../models/property.model.js", () => ({
    default: {
        findById: mocks.findById,
    },
}));

import { deleteProperty } from "../controllers/property.controller.js";

const validId = "507f1f77bcf86cd799439011";
const ownerId = "507f1f77bcf86cd799439012";

const runHandler = (req) =>
    new Promise((resolve, reject) => {
        const res = {
            statusCode: 200,
            body: null,
            status(code) {
                this.statusCode = code;
                return this;
            },
            json(body) {
                this.body = body;
                resolve(this);
                return this;
            },
        };

        deleteProperty(req, res, reject);
    });

describe("deleteProperty", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("allows the owner to delete their property", async () => {
        const property = {
            owner: ownerId,
            deleteOne: vi.fn().mockResolvedValue(undefined),
        };
        mocks.findById.mockResolvedValue(property);

        const res = await runHandler({
            params: { id: validId },
            user: { _id: ownerId, role: "agent" },
        });

        expect(property.deleteOne).toHaveBeenCalledOnce();
        expect(res.statusCode).toBe(200);
        expect(res.body.data).toBeNull();
        expect(res.body.message).toBe("Property deleted successfully");
    });

    it("allows an admin to delete another user's property", async () => {
        const property = {
            owner: ownerId,
            deleteOne: vi.fn().mockResolvedValue(undefined),
        };
        mocks.findById.mockResolvedValue(property);

        await runHandler({
            params: { id: validId },
            user: { _id: "507f1f77bcf86cd799439013", role: "admin" },
        });

        expect(property.deleteOne).toHaveBeenCalledOnce();
    });

    it("returns 404 for malformed IDs and missing properties", async () => {
        await expect(runHandler({
            params: { id: "bad-id" },
            user: { _id: ownerId, role: "agent" },
        })).rejects.toMatchObject({ statusCode: 404 });
        expect(mocks.findById).not.toHaveBeenCalled();

        mocks.findById.mockResolvedValue(null);
        await expect(runHandler({
            params: { id: validId },
            user: { _id: ownerId, role: "agent" },
        })).rejects.toMatchObject({ statusCode: 404 });
    });

    it("rejects deletion by users who are neither owner nor admin", async () => {
        const property = {
            owner: ownerId,
            deleteOne: vi.fn(),
        };
        mocks.findById.mockResolvedValue(property);

        await expect(runHandler({
            params: { id: validId },
            user: { _id: "507f1f77bcf86cd799439013", role: "agent" },
        })).rejects.toMatchObject({ statusCode: 403 });

        expect(property.deleteOne).not.toHaveBeenCalled();
    });

    it("passes database deletion errors to error middleware", async () => {
        const databaseError = new Error("Delete failed");
        mocks.findById.mockResolvedValue({
            owner: ownerId,
            deleteOne: vi.fn().mockRejectedValue(databaseError),
        });

        await expect(runHandler({
            params: { id: validId },
            user: { _id: ownerId, role: "agent" },
        })).rejects.toBe(databaseError);
    });
});
