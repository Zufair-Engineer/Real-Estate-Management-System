import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const mocks = vi.hoisted(() => ({
    connectDB: vi.fn(),
}));

vi.mock("../config/db.js", () => ({
    default: mocks.connectDB,
}));

const originalClientUrl = process.env.CLIENT_URL;
process.env.CLIENT_URL = "http://localhost:5173/";
const { default: app } = await import("../../app.js");

if (originalClientUrl === undefined) {
    delete process.env.CLIENT_URL;
} else {
    process.env.CLIENT_URL = originalClientUrl;
}

afterAll(() => {
    if (originalClientUrl === undefined) {
        delete process.env.CLIENT_URL;
    } else {
        process.env.CLIENT_URL = originalClientUrl;
    }
});

beforeEach(() => {
    mocks.connectDB.mockReset().mockResolvedValue(undefined);
});

describe("client CORS configuration", () => {
    it("normalizes a trailing slash on the configured client origin", async () => {
        const response = await request(app)
            .options("/api/v1/auth/me")
            .set("Origin", "http://localhost:5173")
            .set("Access-Control-Request-Method", "GET");

        expect(response.status).toBe(204);
        expect(response.headers["access-control-allow-origin"])
            .toBe("http://localhost:5173");
        expect(response.headers["access-control-allow-credentials"])
            .toBe("true");
    });

    it("connects to MongoDB before handling API routes", async () => {
        const response = await request(app).get("/api/v1/not-a-route");

        expect(response.status).toBe(404);
        expect(mocks.connectDB).toHaveBeenCalledOnce();
    });

    it("keeps CORS preflight requests independent of MongoDB", async () => {
        const response = await request(app)
            .options("/api/v1/auth/me")
            .set("Origin", "http://localhost:5173")
            .set("Access-Control-Request-Method", "GET");

        expect(response.status).toBe(204);
        expect(mocks.connectDB).not.toHaveBeenCalled();
    });
});
