import { describe, expect, it } from "vitest";
import express from "express";
import request from "supertest";
import {
    handleMulterError,
    uploadAvatar,
} from "../middlewares/multer.middleware.js";
import errorMiddleware from "../middlewares/error.middleware.js";

const createApp = () => {
    const app = express();

    app.post("/avatar", uploadAvatar, (req, res) => {
        res.json({
            fieldname: req.file.fieldname,
            mimetype: req.file.mimetype,
            size: req.file.size,
            hasBuffer: Buffer.isBuffer(req.file.buffer),
        });
    });

    app.use(handleMulterError);
    app.use(errorMiddleware);
    return app;
};

describe("avatar upload middleware", () => {
    it("accepts supported avatar images into memory", async () => {
        const response = await request(createApp())
            .post("/avatar")
            .attach("avatar", Buffer.from("image bytes"), {
                filename: "profile.png",
                contentType: "image/png",
            });

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({
            fieldname: "avatar",
            mimetype: "image/png",
            hasBuffer: true,
        });
    });

    it("rejects image types not supported by the upload flow", async () => {
        const response = await request(createApp())
            .post("/avatar")
            .attach("avatar", Buffer.from("image bytes"), {
                filename: "profile.gif",
                contentType: "image/gif",
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/JPEG, PNG and WEBP/i);
    });

    it("rejects avatar files larger than 2 MB", async () => {
        const response = await request(createApp())
            .post("/avatar")
            .attach("avatar", Buffer.alloc(2 * 1024 * 1024 + 1), {
                filename: "profile.png",
                contentType: "image/png",
            });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/must not exceed 2MB/i);
    });
});
