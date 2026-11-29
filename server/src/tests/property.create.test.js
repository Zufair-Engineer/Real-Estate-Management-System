import { beforeEach, describe, expect, it, vi } from "vitest";
import { Writable } from "stream";
import express from "express";
import request from "supertest";

const mocks = vi.hoisted(() => ({
    propertyCreate: vi.fn(),
    propertyFind: vi.fn(),
    propertyFindById: vi.fn(),
    propertyFindOneAndUpdate: vi.fn(),
    propertyCountDocuments: vi.fn(),
    uploadStream: vi.fn(),
    destroy: vi.fn(),
}));

vi.mock("../models/property.model.js", () => ({
    default: {
        create: mocks.propertyCreate,
        find: mocks.propertyFind,
        findById: mocks.propertyFindById,
        findOneAndUpdate: mocks.propertyFindOneAndUpdate,
        countDocuments: mocks.propertyCountDocuments,
    },
}));

vi.mock("../config/cloudinary.config.js", () => ({
    default: {
        uploader: {
            upload_stream: mocks.uploadStream,
            destroy: mocks.destroy,
        },
    },
}));

import {
    createProperty,
    deleteProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
} from "../controllers/property.controller.js";
import propertyRouter from "../routes/property.route.js";
import {
    handleMulterError,
    uploadPropertyImages,
} from "../middlewares/multer.middleware.js";
import authorizedRoles from "../middlewares/roles.middleware.js";
import errorMiddleware from "../middlewares/error.middleware.js";

const runController = (req) =>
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

        Promise.resolve(createProperty(req, res, reject)).catch(reject);
    });

const validBody = {
    title: "Modern Family House",
    description: "A spacious and modern family property for sale.",
    propertyType: "house",
    purpose: "sale",
    price: "250000",
    location: {
        city: "Lahore",
        area: "DHA",
        address: "Main Street",
    },
    areaSize: {
        value: "10",
        unit: "marla",
    },
    bedrooms: 4,
    bathrooms: 3,
};

const createQuery = (result) => ({
    populate: vi.fn().mockReturnThis(),
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockResolvedValue(result),
});

const runHandler = (handler, req) =>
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

        Promise.resolve(handler(req, res, reject)).catch(reject);
    });

describe("createProperty", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.propertyFind.mockReset();
        mocks.propertyFindById.mockReset();
        mocks.propertyFindOneAndUpdate.mockReset();
        mocks.propertyCountDocuments.mockReset();
        mocks.destroy.mockResolvedValue({});
        mocks.uploadStream.mockImplementation((_options, callback) => {
            callback(null, {
                secure_url: "https://res.cloudinary.com/property.jpg",
                public_id: "real-estate/properties/property",
            });
            return new Writable({
                write(_chunk, _encoding, done) {
                    done();
                },
            });
        });
    });

    it("rejects missing required fields", async () => {
        await expect(runController({
            body: { title: "" },
            user: { _id: "user-1" },
        })).rejects.toMatchObject({
            statusCode: 400,
        });
    });

    it("rejects prices that are not greater than zero", async () => {
        await expect(runController({
            body: { ...validBody, price: "0" },
            user: { _id: "user-1" },
        })).rejects.toMatchObject({
            statusCode: 400,
        });
    });

    it("rejects invalid property types", async () => {
        await expect(runController({
            body: { ...validBody, propertyType: "vehicle" },
            user: { _id: "user-1" },
        })).rejects.toMatchObject({
            statusCode: 400,
        });
    });

    it("creates a property for the authenticated owner", async () => {
        const createdProperty = { _id: "property-1", owner: "user-1" };
        mocks.propertyCreate.mockResolvedValue(createdProperty);

        const res = await runController({
            body: validBody,
            user: { _id: "user-1" },
            files: [{ buffer: Buffer.from("fake-image") }],
        });

        expect(res.statusCode).toBe(201);
        expect(mocks.propertyCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                owner: "user-1",
                price: 250000,
                propertyType: "house",
                purpose: "sale",
                images: [
                    {
                        url: "https://res.cloudinary.com/property.jpg",
                        publicId: "real-estate/properties/property",
                    },
                ],
            })
        );
    });

    it("cleans uploaded images if database creation fails", async () => {
        mocks.propertyCreate.mockRejectedValue(new Error("Database failure"));

        await expect(runController({
            body: validBody,
            user: { _id: "user-1" },
            files: [{ buffer: Buffer.from("fake-image") }],
        })).rejects.toThrow("Database failure");

        expect(mocks.destroy).toHaveBeenCalledWith(
            "real-estate/properties/property"
        );
    });
});

describe("property route authorization", () => {
    it("protects writes while leaving public reads accessible", () => {
        const routes = propertyRouter.stack
            .filter((item) => item.route)
            .map((item) => ({
                path: item.route.path,
                method: Object.keys(item.route.methods)[0],
                handlers: item.route.stack.map((layer) => layer.handle),
            }));

        expect(routes.map(({ method, path }) => `${method} ${path}`)).toEqual([
            "post /create",
            "get /",
            "get /:id",
            "put /:id",
            "delete /:id",
        ]);
        expect(routes[0].handlers).toHaveLength(4);
        expect(routes[1].handlers).toHaveLength(1);
        expect(routes[2].handlers).toHaveLength(1);
        expect(routes[3].handlers).toHaveLength(3);
        expect(routes[4].handlers).toHaveLength(3);
    });

    it("allows agents and admins to manage listings but rejects buyers", () => {
        const authorize = authorizedRoles("agent", "admin");
        const next = vi.fn();

        expect(() => authorize({ user: { role: "buyer" } }, {}, next))
            .toThrow("Forbidden");
        expect(() =>
            authorize(
                { user: { role: "agent", approvalStatus: "pending" } },
                {},
                next
            )
        ).toThrow("not approved");
        authorize({ user: { role: "agent" } }, {}, next);
        authorize({ user: { role: "admin" } }, {}, next);
        authorizedRoles("buyer")({ user: { role: "user" } }, {}, next);

        expect(next).toHaveBeenCalledTimes(3);
    });
});

describe("property read, update, and delete controllers", () => {
    beforeEach(() => {
        mocks.propertyFind.mockReset();
        mocks.propertyFindById.mockReset();
        mocks.propertyFindOneAndUpdate.mockReset();
        mocks.propertyCountDocuments.mockReset();
    });

    it("lists available and sold properties with bounded pagination and filters", async () => {
        const properties = [
            { _id: "property-1", status: "available" },
            { _id: "property-2", status: "sold" },
        ];
        const query = createQuery(properties);
        mocks.propertyFind.mockReturnValue(query);
        mocks.propertyCountDocuments.mockResolvedValue(2);

        const res = await runHandler(getAllProperties, {
            query: {
                search: "home",
                propertyType: "HOUSE",
                purpose: "SALE",
                city: "Lahore",
                minPrice: "100",
                maxPrice: "500",
                page: "2",
                limit: "100",
                sort: "priceLowToHigh",
            },
        });

        expect(mocks.propertyFind).toHaveBeenCalledWith(expect.objectContaining({
            propertyType: "house",
            purpose: "sale",
            price: { $gte: 100, $lte: 500 },
        }));
        expect(mocks.propertyFind.mock.calls[0][0]).not.toHaveProperty("status");
        expect(mocks.propertyFind.mock.calls[0][0].$or[0].title.$regex).toBe("home");
        expect(query.skip).toHaveBeenCalledWith(50);
        expect(query.limit).toHaveBeenCalledWith(50);
        expect(res.body.data.properties.map(({ status }) => status))
            .toEqual(["available", "sold"]);
        expect(res.body.data.pagination).toMatchObject({
            currentPage: 2,
            limit: 50,
            totalProperties: 2,
        });
    });

    it("rejects invalid price ranges for public listings", async () => {
        await expect(runHandler(getAllProperties, {
            query: { minPrice: "not-a-price" },
        })).rejects.toMatchObject({ statusCode: 400 });

        await expect(runHandler(getAllProperties, {
            query: { minPrice: "500", maxPrice: "100" },
        })).rejects.toMatchObject({ statusCode: 400 });

        expect(mocks.propertyFind).not.toHaveBeenCalled();
    });

    it("can filter listings by status", async () => {
        const query = createQuery([{ _id: "property-1", status: "sold" }]);
        mocks.propertyFind.mockReturnValue(query);
        mocks.propertyCountDocuments.mockResolvedValue(1);

        const res = await runHandler(getAllProperties, {
            query: { status: "SOLD" },
        });

        expect(mocks.propertyFind).toHaveBeenCalledWith({ status: "sold" });
        expect(res.body.data.properties[0].status).toBe("sold");
    });

    it("returns a property and populates the actual owner name field", async () => {
        const property = { _id: "property-1", status: "available" };
        const query = createQuery(property);
        mocks.propertyFindById.mockReturnValue(query);

        const res = await runHandler(getSingleProperty, {
            params: { id: "507f1f77bcf86cd799439011" },
        });

        expect(res.statusCode).toBe(200);
        expect(query.populate).toHaveBeenCalledWith("owner", "fullName email");
        expect(res.body.data).toBe(property);
        expect(mocks.propertyFindOneAndUpdate).not.toHaveBeenCalled();
    });

    it("atomically increments and returns the view count when requested", async () => {
        const property = { _id: "property-1", status: "sold", views: 6 };
        const query = createQuery(property);
        mocks.propertyFindOneAndUpdate.mockReturnValue(query);

        const res = await runHandler(getSingleProperty, {
            params: { id: "507f1f77bcf86cd799439011" },
            query: { trackView: "true" },
        });

        expect(mocks.propertyFindOneAndUpdate).toHaveBeenCalledWith(
            { _id: "507f1f77bcf86cd799439011" },
            { $inc: { views: 1 } },
            { new: true }
        );
        expect(query.populate).toHaveBeenCalledWith("owner", "fullName email");
        expect(res.body.data).toMatchObject({ status: "sold", views: 6 });
    });

    it("returns 404 for invalid or missing single-property IDs", async () => {
        await expect(runHandler(getSingleProperty, {
            params: { id: "invalid-id" },
        })).rejects.toMatchObject({ statusCode: 404 });

        mocks.propertyFindById.mockReturnValue(createQuery(null));
        await expect(runHandler(getSingleProperty, {
            params: { id: "507f1f77bcf86cd799439011" },
        })).rejects.toMatchObject({ statusCode: 404 });
    });

    it("allows the owner to update fields and prevents other users from updating", async () => {
        const property = {
            owner: { toString: () => "507f1f77bcf86cd799439012" },
            title: "Old title",
            status: "available",
            save: vi.fn().mockResolvedValue(undefined),
        };
        mocks.propertyFindById.mockResolvedValue(property);

        await runHandler(updateProperty, {
            params: { id: "507f1f77bcf86cd799439011" },
            user: { _id: "507f1f77bcf86cd799439012", role: "agent" },
            body: { title: "Updated title", owner: "attacker" },
        });

        expect(property.title).toBe("Updated title");
        expect(property.owner.toString()).toBe("507f1f77bcf86cd799439012");
        expect(property.save).toHaveBeenCalledOnce();

        await expect(runHandler(updateProperty, {
            params: { id: "507f1f77bcf86cd799439011" },
            user: { _id: "507f1f77bcf86cd799439013", role: "agent" },
            body: { title: "Unauthorized update" },
        })).rejects.toMatchObject({ statusCode: 403 });
    });

    it("allows an admin to delete another user's property", async () => {
        const property = {
            owner: { toString: () => "507f1f77bcf86cd799439012" },
            deleteOne: vi.fn().mockResolvedValue(undefined),
        };
        mocks.propertyFindById.mockResolvedValue(property);

        const res = await runHandler(deleteProperty, {
            params: { id: "507f1f77bcf86cd799439011" },
            user: { _id: "507f1f77bcf86cd799439013", role: "admin" },
        });

        expect(property.deleteOne).toHaveBeenCalledOnce();
        expect(res.body.data).toBeNull();
    });

    it("returns 404 for invalid IDs and 403 for deleting another user's property", async () => {
        await expect(runHandler(deleteProperty, {
            params: { id: "bad-id" },
            user: { _id: "507f1f77bcf86cd799439013", role: "agent" },
        })).rejects.toMatchObject({ statusCode: 404 });

        mocks.propertyFindById.mockResolvedValue({
            owner: { toString: () => "507f1f77bcf86cd799439012" },
            deleteOne: vi.fn(),
        });

        await expect(runHandler(deleteProperty, {
            params: { id: "507f1f77bcf86cd799439011" },
            user: { _id: "507f1f77bcf86cd799439013", role: "agent" },
        })).rejects.toMatchObject({ statusCode: 403 });
    });
});

describe("property image uploads", () => {
    const createUploadApp = () => {
        const app = express();
        app.post("/upload", uploadPropertyImages, (req, res) => {
            res.status(200).json({
                count: req.files?.length || 0,
            });
        });
        app.use(handleMulterError);
        app.use(errorMiddleware);
        return app;
    };

    it("accepts valid property image types", async () => {
        const response = await request(createUploadApp())
            .post("/upload")
            .attach("images", Buffer.from("fake-jpeg"), {
                filename: "property.jpg",
                contentType: "image/jpeg",
            });

        expect(response.status).toBe(200);
        expect(response.body.count).toBe(1);
    });

    it("rejects invalid property image types", async () => {
        const response = await request(createUploadApp())
            .post("/upload")
            .attach("images", Buffer.from("plain-text"), {
                filename: "property.txt",
                contentType: "text/plain",
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toContain("Invalid File Type");
    });

    it("rejects property images larger than 2 MB", async () => {
        const response = await request(createUploadApp())
            .post("/upload")
            .attach("images", Buffer.alloc(2 * 1024 * 1024 + 1), {
                filename: "property.png",
                contentType: "image/png",
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toContain("2MB");
    });

    it("accepts at most 10 property images", async () => {
        const app = createUploadApp();
        const upload = request(app).post("/upload");

        for (let index = 0; index < 10; index += 1) {
            upload.attach("images", Buffer.from(`image-${index}`), {
                filename: `property-${index}.jpg`,
                contentType: "image/jpeg",
            });
        }

        const accepted = await upload;
        expect(accepted.status).toBe(200);
        expect(accepted.body.count).toBe(10);

        const tooManyImages = request(app).post("/upload");
        for (let index = 0; index < 11; index += 1) {
            tooManyImages.attach("images", Buffer.from(`image-${index}`), {
                filename: `property-${index}.jpg`,
                contentType: "image/jpeg",
            });
        }

        const rejected = await tooManyImages;
        expect(rejected.status).toBe(400);
        expect(rejected.body.message).toContain("10 images");
    });
});
