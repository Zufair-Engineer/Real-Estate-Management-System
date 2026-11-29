import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

const mocks = vi.hoisted(() => ({
  connectDB: vi.fn(),
}));

vi.mock("../config/db.js", () => ({
  default: mocks.connectDB,
}));

const clientUrl = "https://real-estate-management-system-flame-ten.vercel.app";
process.env.CLIENT_URL = clientUrl;

const { default: app } = await import("../../app.js");

describe("API CORS and database startup", () => {
  beforeEach(() => {
    mocks.connectDB.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("answers CORS preflights without waiting for MongoDB", async () => {
    mocks.connectDB.mockRejectedValue(new Error("MongoDB unavailable"));

    const response = await request(app)
      .options("/api/v1/property")
      .set("Origin", clientUrl)
      .set("Access-Control-Request-Method", "GET");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-origin"]).toBe(clientUrl);
    expect(response.headers["access-control-allow-credentials"]).toBe("true");
    expect(mocks.connectDB).not.toHaveBeenCalled();
  });

  it("returns database failures through Express with CORS headers", async () => {
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.connectDB.mockRejectedValue(new Error("MongoDB unavailable"));

    const response = await request(app)
      .get("/api/v1/property")
      .set("Origin", clientUrl);

    expect(response.status).toBe(500);
    expect(response.headers["access-control-allow-origin"]).toBe(clientUrl);
    expect(response.body.message).toBe("Internal Server Error");
    expect(errorLog).toHaveBeenCalledWith(
      "Request failed:",
      "MongoDB unavailable"
    );
    errorLog.mockRestore();
  });
});
