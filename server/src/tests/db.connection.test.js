import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mongooseMock = vi.hoisted(() => ({
    connection: { readyState: 0 },
    connect: vi.fn(),
}));

vi.mock("mongoose", () => ({
    default: mongooseMock,
}));

import mongoose from "mongoose";
import connectDB from "../config/db.js";

describe("connectDB", () => {
    beforeEach(() => {
        mongoose.connection.readyState = 0;
        mongoose.connect.mockReset();
        vi.stubEnv("MONGODB_URI", "");
        vi.stubEnv("MONGODB_LOCAL", "");
        vi.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.restoreAllMocks();
    });

    it("shares an in-flight connection and reuses it for warm requests", async () => {
        vi.stubEnv("MONGODB_URI", "mongodb://example.test/real-estate");
        let resolveConnection;
        mongoose.connect.mockImplementation(() => {
            mongoose.connection.readyState = 2;
            return new Promise((resolve) => {
                resolveConnection = () => {
                    mongoose.connection.readyState = 1;
                    resolve(mongoose);
                };
            });
        });

        const first = connectDB();
        const second = connectDB();
        expect(mongoose.connect).toHaveBeenCalledOnce();

        resolveConnection();
        const connections = await Promise.all([first, second]);
        expect(connections).toEqual([mongoose.connection, mongoose.connection]);

        await connectDB();
        expect(mongoose.connect).toHaveBeenCalledOnce();
    });

    it("retries after a failed connection and surfaces a missing URI", async () => {
        const connectionError = new Error("MongoDB unavailable");
        mongoose.connect
            .mockRejectedValueOnce(connectionError)
            .mockImplementationOnce(async () => {
                mongoose.connection.readyState = 1;
                return mongoose;
            });

        vi.stubEnv("MONGODB_URI", "mongodb://example.test/real-estate");
        await expect(connectDB()).rejects.toBe(connectionError);
        await expect(connectDB()).resolves.toBe(mongoose.connection);
        expect(mongoose.connect).toHaveBeenCalledTimes(2);

        mongoose.connection.readyState = 0;
        vi.stubEnv("MONGODB_URI", "");
        await expect(connectDB()).rejects.toThrow(
            "MONGODB_URI or MONGODB_LOCAL must be configured"
        );
    });
});
