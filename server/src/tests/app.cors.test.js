import { afterAll, describe, expect, it } from "vitest";
import request from "supertest";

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
});
