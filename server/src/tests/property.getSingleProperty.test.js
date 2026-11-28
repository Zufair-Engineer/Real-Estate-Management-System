import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    findById: vi.fn(),
}));

vi.mock("../models/property.model.js", () => ({
    default: {
        findById: mocks.findById,
    },
}));

import { getSingleProperty } from "../controllers/property.controller.js";

const validId = "507f1f77bcf86cd799439011";

const createQuery = (property) => ({
    populate: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(property),
});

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

        getSingleProperty(req, res, reject);
    });

describe("getSingleProperty", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("returns an available property and populates owner details", async () => {
        const property = { _id: validId, status: "available" };
        const query = createQuery(property);
        mocks.findById.mockReturnValue(query);

        const res = await runHandler({ params: { id: validId } });

        expect(mocks.findById).toHaveBeenCalledWith(validId);
        expect(query.populate).toHaveBeenCalledWith("owner", "fullName email");
        expect(res.statusCode).toBe(200);
        expect(res.body.data).toBe(property);
        expect(res.body.message).toBe("Property fetched successfully");
    });

    it("returns 404 for a malformed property ID without querying the database", async () => {
        await expect(runHandler({ params: { id: "not-an-object-id" } }))
            .rejects.toMatchObject({ statusCode: 404 });

        expect(mocks.findById).not.toHaveBeenCalled();
    });

    it("returns 404 when the property does not exist", async () => {
        mocks.findById.mockReturnValue(createQuery(null));

        await expect(runHandler({ params: { id: validId } }))
            .rejects.toMatchObject({ statusCode: 404 });
    });

    it.each(["sold", "rented"])("hides %s properties from public detail", async (status) => {
        mocks.findById.mockReturnValue(createQuery({ _id: validId, status }));

        await expect(runHandler({ params: { id: validId } }))
            .rejects.toMatchObject({
                statusCode: 404,
                message: "Property is not available",
            });
    });
});
