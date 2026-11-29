import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
    find: vi.fn(),
    countDocuments: vi.fn(),
}));

vi.mock("../models/property.model.js", () => ({
    default: {
        find: mocks.find,
        countDocuments: mocks.countDocuments,
    },
}));

import { getAllProperties } from "../controllers/property.controller.js";

const createQuery = (properties) => ({
    populate: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(properties),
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

        getAllProperties(req, res, reject);
    });

describe("getAllProperties", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("lists available and sold properties with filters, sorting, and pagination", async () => {
        const properties = [
            { _id: "property-1", status: "available" },
            { _id: "property-2", status: "sold" },
        ];
        const query = createQuery(properties);
        mocks.find.mockReturnValue(query);
        mocks.countDocuments.mockResolvedValue(23);

        const res = await runHandler({
            query: {
                search: "family",
                propertyType: "HOUSE",
                purpose: "SALE",
                city: "Lahore",
                minPrice: "100000",
                maxPrice: "500000",
                page: "2",
                limit: "10",
                sort: "priceLowToHigh",
            },
        });

        expect(mocks.find).toHaveBeenCalledWith({
            $or: [
                { title: { $regex: "family", $options: "i" } },
                { description: { $regex: "family", $options: "i" } },
            ],
            propertyType: "house",
            purpose: "sale",
            "location.city": { $regex: "Lahore", $options: "i" },
            price: { $gte: 100000, $lte: 500000 },
        });
        expect(query.populate).toHaveBeenCalledWith("owner", "fullName email");
        expect(query.sort).toHaveBeenCalledWith({ price: 1 });
        expect(query.skip).toHaveBeenCalledWith(10);
        expect(query.limit).toHaveBeenCalledWith(10);
        expect(res.statusCode).toBe(200);
        expect(res.body.data.properties).toEqual(properties);
        expect(res.body.data.pagination).toEqual({
            currentPage: 2,
            limit: 10,
            totalProperties: 23,
            totalPages: 3,
            hasNextPage: true,
            hasPreviousPage: true,
        });
    });

    it("uses defaults and falls back to newest sort for unknown sort values", async () => {
        const query = createQuery([]);
        mocks.find.mockReturnValue(query);
        mocks.countDocuments.mockResolvedValue(0);

        const res = await runHandler({ query: { sort: "unsupported" } });

        expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
        expect(query.skip).toHaveBeenCalledWith(0);
        expect(query.limit).toHaveBeenCalledWith(10);
        expect(res.body.data.pagination).toEqual({
            currentPage: 1,
            limit: 10,
            totalProperties: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
        });
    });

    it("caps page size at 50 and clamps invalid pagination to minimum values", async () => {
        const query = createQuery([]);
        mocks.find.mockReturnValue(query);
        mocks.countDocuments.mockResolvedValue(0);

        await runHandler({ query: { page: "-4", limit: "1000" } });

        expect(query.skip).toHaveBeenCalledWith(0);
        expect(query.limit).toHaveBeenCalledWith(50);
    });

    it("treats search text as a literal string", async () => {
        const query = createQuery([]);
        mocks.find.mockReturnValue(query);
        mocks.countDocuments.mockResolvedValue(0);

        await runHandler({ query: { search: "house.*" } });

        expect(mocks.find.mock.calls[0][0].$or[0].title.$regex).toBe("house\\.\\*");
    });

    it.each([
        [{ minPrice: "-1" }],
        [{ minPrice: "abc" }],
        [{ maxPrice: "Infinity" }],
        [{ minPrice: "500", maxPrice: "100" }],
    ])("rejects invalid price ranges: %o", async (query) => {
        await expect(runHandler({ query })).rejects.toMatchObject({
            statusCode: 400,
        });
        expect(mocks.find).not.toHaveBeenCalled();
        expect(mocks.countDocuments).not.toHaveBeenCalled();
    });

    it("rejects unsupported property statuses", async () => {
        await expect(runHandler({ query: { status: "pending" } }))
            .rejects.toMatchObject({ statusCode: 400 });
        expect(mocks.find).not.toHaveBeenCalled();
    });

    it("returns database failures to error middleware", async () => {
        mocks.find.mockImplementation(() => {
            throw new Error("Database unavailable");
        });

        await expect(runHandler({ query: {} })).rejects.toThrow("Database unavailable");
    });
});
