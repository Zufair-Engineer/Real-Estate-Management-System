import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    findById: vi.fn(),
}));

vi.mock("../models/property.model.js", () => ({
    default: {
        findById: mocks.findById,
    },
}));

import { updateProperty } from "../controllers/property.controller.js";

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

        updateProperty(req, res, reject);
    });

describe("updateProperty", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("allows the owner to update supported fields", async () => {
        const property = {
            owner: ownerId,
            title: "Original title",
            price: 100,
            save: vi.fn().mockResolvedValue(undefined),
        };
        mocks.findById.mockResolvedValue(property);

        const res = await runHandler({
            params: { id: validId },
            user: { _id: ownerId, role: "agent" },
            body: {
                title: "Updated title",
                price: 200,
                owner: "507f1f77bcf86cd799439099",
                images: [{ url: "untrusted-image" }],
            },
        });

        expect(property.title).toBe("Updated title");
        expect(property.price).toBe(200);
        expect(property.owner).toBe(ownerId);
        expect(property.images).toBeUndefined();
        expect(property.save).toHaveBeenCalledOnce();
        expect(res.statusCode).toBe(200);
        expect(res.body.data).toBe(property);
    });

    it("allows an admin to update another user's property", async () => {
        const property = {
            owner: ownerId,
            status: "available",
            save: vi.fn().mockResolvedValue(undefined),
        };
        mocks.findById.mockResolvedValue(property);

        await runHandler({
            params: { id: validId },
            user: { _id: "507f1f77bcf86cd799439013", role: "admin" },
            body: { status: "sold" },
        });

        expect(property.status).toBe("sold");
        expect(property.save).toHaveBeenCalledOnce();
    });

    it("rejects malformed IDs and missing properties with 404", async () => {
        await expect(runHandler({
            params: { id: "invalid" },
            user: { _id: ownerId, role: "agent" },
            body: {},
        })).rejects.toMatchObject({ statusCode: 404 });
        expect(mocks.findById).not.toHaveBeenCalled();

        mocks.findById.mockResolvedValue(null);
        await expect(runHandler({
            params: { id: validId },
            user: { _id: ownerId, role: "agent" },
            body: {},
        })).rejects.toMatchObject({ statusCode: 404 });
    });

    it("rejects updates by users who are neither owner nor admin", async () => {
        const property = {
            owner: ownerId,
            save: vi.fn(),
        };
        mocks.findById.mockResolvedValue(property);

        await expect(runHandler({
            params: { id: validId },
            user: { _id: "507f1f77bcf86cd799439013", role: "agent" },
            body: { title: "Unauthorized edit" },
        })).rejects.toMatchObject({ statusCode: 403 });

        expect(property.save).not.toHaveBeenCalled();
    });

    it("passes model validation errors to error middleware", async () => {
        const validationError = new Error("Validation failed");
        const property = {
            owner: ownerId,
            save: vi.fn().mockRejectedValue(validationError),
        };
        mocks.findById.mockResolvedValue(property);

        await expect(runHandler({
            params: { id: validId },
            user: { _id: ownerId, role: "agent" },
            body: { price: -1 },
        })).rejects.toBe(validationError);
    });
});
