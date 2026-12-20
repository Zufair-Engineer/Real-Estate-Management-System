import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Writable } from "stream";

const mocks = vi.hoisted(() => ({
    userFindOne: vi.fn(),
    userFindById: vi.fn(),
    userCreate: vi.fn(),
    cloudinaryUploadStream: vi.fn(),
    cloudinaryDestroy: vi.fn(),
    hash: vi.fn(),
    generateTokens: vi.fn(),
}));

vi.mock("../models/user.model.js", () => ({
    default: {
        findOne: mocks.userFindOne,
        findById: mocks.userFindById,
        create: mocks.userCreate,
    },
}));

vi.mock("../config/cloudinary.config.js", () => ({
    default: {
        uploader: {
            upload_stream: mocks.cloudinaryUploadStream,
            destroy: mocks.cloudinaryDestroy,
        },
    },
}));

vi.mock("bcryptjs", () => ({
    default: { hash: mocks.hash },
}));

vi.mock("../utils/token.util.js", () => ({
    generateTokens: mocks.generateTokens,
}));

import {
    getCurrentUser,
    loginController,
    registerController,
    updateCurrentUser,
} from "../controllers/auth.controller.js";

const runController = (controller, body, request = {}) =>
    new Promise((resolve, reject) => {
        const res = {
            statusCode: 200,
            status(code) {
                this.statusCode = code;
                return this;
            },
            cookie: vi.fn(),
            json(responseBody) {
                resolve({
                    statusCode: this.statusCode,
                    body: responseBody,
                    cookies: res.cookie.mock.calls,
                });
                return this;
            },
        };

        controller({ body, cookies: {}, ...request }, res, reject);
    });

describe("buyer and agent authentication roles", () => {
    beforeEach(() => {
        vi.unstubAllEnvs();
        vi.clearAllMocks();
        mocks.hash.mockResolvedValue("hashed-refresh-token");
        mocks.generateTokens.mockReturnValue({
            accessToken: "access-token",
            refreshToken: "refresh-token",
        });
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("submits agent registration for approval without creating a session", async () => {
        const createdUser = {
            _id: "agent-1",
            fullName: "Agent User",
            email: "agent@example.com",
            role: "agent",
            approvalStatus: "pending",
            save: vi.fn().mockResolvedValue(),
        };
        mocks.userFindOne.mockResolvedValue(null);
        mocks.userCreate.mockImplementation(async (data) => ({
            ...createdUser,
            ...data,
            save: createdUser.save,
        }));

        const result = await runController(registerController, {
            fullName: "Agent User",
            email: "agent@example.com",
            password: "Password123",
            role: "agent",
        });

        expect(mocks.userCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                role: "agent",
                approvalStatus: "pending",
            })
        );
        expect(result.statusCode).toBe(201);
        expect(result.body.data.user.role).toBe("agent");
        expect(result.body.data.user.approvalStatus).toBe("pending");
        expect(mocks.generateTokens).not.toHaveBeenCalled();
    });

    it("stores and returns an uploaded registration avatar", async () => {
        const fileBuffer = Buffer.from("profile image bytes");
        const cloudinaryAvatar = {
            public_id: "real-estate/avatars/buyer-1",
            secure_url: "https://res.cloudinary.com/example/buyer-1.jpg",
        };
        const uploadedChunks = [];
        mocks.userFindOne.mockResolvedValue(null);
        mocks.cloudinaryUploadStream.mockImplementation((options, callback) =>
            new Writable({
                write(chunk, _encoding, done) {
                    uploadedChunks.push(Buffer.from(chunk));
                    done();
                },
                final(done) {
                    callback(null, cloudinaryAvatar);
                    done();
                },
            })
        );
        mocks.userCreate.mockImplementation(async (data) => ({
            ...data,
            _id: "buyer-1",
            isActive: true,
            save: vi.fn().mockResolvedValue(),
        }));

        const result = await runController(
            registerController,
            {
                fullName: "Buyer User",
                email: "buyer@example.com",
                password: "Password123",
                role: "buyer",
            },
            { file: { buffer: fileBuffer } }
        );

        expect(mocks.cloudinaryUploadStream).toHaveBeenCalledWith(
            { folder: "real-estate/avatars", resource_type: "image" },
            expect.any(Function)
        );
        expect(Buffer.concat(uploadedChunks)).toEqual(fileBuffer);
        expect(mocks.userCreate).toHaveBeenCalledWith(
            expect.objectContaining({
                avatar: {
                    public_id: cloudinaryAvatar.public_id,
                    url: cloudinaryAvatar.secure_url,
                },
            })
        );
        expect(result.body.data.user.avatar).toEqual({
            public_id: cloudinaryAvatar.public_id,
            url: cloudinaryAvatar.secure_url,
        });
    });

    it("returns the stored avatar on login and profile fetch", async () => {
        const avatar = {
            public_id: "real-estate/avatars/buyer-1",
            url: "https://res.cloudinary.com/example/buyer-1.jpg",
        };
        const user = {
            _id: { toString: () => "buyer-1" },
            fullName: "Buyer User",
            email: "buyer@example.com",
            role: "buyer",
            avatar,
            isActive: true,
            comparePassword: vi.fn().mockResolvedValue(true),
            save: vi.fn().mockResolvedValue(),
        };
        mocks.userFindOne.mockReturnValue({
            select: vi.fn().mockResolvedValue(user),
        });

        const loginResult = await runController(loginController, {
            email: user.email,
            password: "Password123",
            role: "buyer",
        });
        mocks.userFindById.mockResolvedValue(user);
        const profileResult = await runController(
            getCurrentUser,
            {},
            { user: { _id: user._id } }
        );

        expect(loginResult.body.data.user.avatar).toEqual(avatar);
        expect(profileResult.body.data.user.avatar).toEqual(avatar);
    });

    it("updates the authenticated user's name and phone", async () => {
        const user = {
            _id: "buyer-1",
            fullName: "Old Name",
            email: "buyer@example.com",
            phone: "555-0100",
            role: "buyer",
            avatar: { public_id: "avatar-1", url: "https://example.com/old.jpg" },
            isActive: true,
            save: vi.fn().mockResolvedValue(),
        };

        const result = await runController(
            updateCurrentUser,
            { fullName: "  New Name  ", phone: " 555-0199 " },
            { user }
        );

        expect(user.save).toHaveBeenCalledOnce();
        expect(result.statusCode).toBe(200);
        expect(result.body.data.user).toMatchObject({
            fullName: "New Name",
            phone: "555-0199",
            avatar: user.avatar,
        });
    });

    it("replaces the profile picture and removes the old Cloudinary asset", async () => {
        const newAvatar = {
            public_id: "avatar-new",
            secure_url: "https://res.cloudinary.com/example/new.jpg",
        };
        const user = {
            _id: "buyer-1",
            fullName: "Buyer User",
            email: "buyer@example.com",
            phone: "",
            role: "buyer",
            avatar: { public_id: "avatar-old", url: "https://example.com/old.jpg" },
            isActive: true,
            save: vi.fn().mockResolvedValue(),
        };
        mocks.cloudinaryUploadStream.mockImplementation((_options, callback) =>
            new Writable({
                write(_chunk, _encoding, done) {
                    done();
                },
                final(done) {
                    callback(null, newAvatar);
                    done();
                },
            })
        );
        mocks.cloudinaryDestroy.mockResolvedValue({ result: "ok" });

        const result = await runController(
            updateCurrentUser,
            {},
            { user, file: { buffer: Buffer.from("new profile image") } }
        );

        expect(user.avatar).toEqual({
            public_id: "avatar-new",
            url: newAvatar.secure_url,
        });
        expect(mocks.cloudinaryDestroy).toHaveBeenCalledWith("avatar-old");
        expect(user.save.mock.invocationCallOrder[0]).toBeLessThan(
            mocks.cloudinaryDestroy.mock.invocationCallOrder[0]
        );
        expect(result.body.data.user.avatar).toEqual(user.avatar);
    });

    it("rejects empty names and requests with no profile fields", async () => {
        const user = {
            fullName: "Buyer User",
            isActive: true,
            save: vi.fn(),
        };

        await expect(
            runController(updateCurrentUser, { fullName: "  " }, { user })
        ).rejects.toMatchObject({ statusCode: 400 });
        await expect(
            runController(updateCurrentUser, {}, { user })
        ).rejects.toMatchObject({ statusCode: 400 });
        expect(user.save).not.toHaveBeenCalled();
    });

    it("does not allow public registration as admin", async () => {
        await expect(
            runController(registerController, {
                fullName: "Admin User",
                email: "admin@example.com",
                password: "Password123",
                role: "admin",
            })
        ).rejects.toMatchObject({ statusCode: 400 });

        expect(mocks.userCreate).not.toHaveBeenCalled();
    });

    it("rejects login when the selected role does not match the account", async () => {
        const user = {
            _id: { toString: () => "agent-1" },
            role: "agent",
            isActive: true,
            comparePassword: vi.fn().mockResolvedValue(true),
        };
        mocks.userFindOne.mockReturnValue({
            select: vi.fn().mockResolvedValue(user),
        });

        await expect(
            runController(loginController, {
                email: "agent@example.com",
                password: "Password123",
                role: "buyer",
            })
        ).rejects.toMatchObject({ statusCode: 403 });

        expect(mocks.generateTokens).not.toHaveBeenCalled();
    });

    it("blocks login for agents awaiting approval", async () => {
        const user = {
            _id: { toString: () => "agent-pending" },
            role: "agent",
            approvalStatus: "pending",
            isActive: true,
            comparePassword: vi.fn().mockResolvedValue(true),
        };
        mocks.userFindOne.mockReturnValue({
            select: vi.fn().mockResolvedValue(user),
        });

        await expect(
            runController(loginController, {
                email: "agent@example.com",
                password: "Password123",
                role: "agent",
            })
        ).rejects.toMatchObject({
            statusCode: 403,
            message: "Your agent account is awaiting admin approval",
        });

        expect(mocks.generateTokens).not.toHaveBeenCalled();
    });

    it("blocks login for rejected agent applications", async () => {
        const user = {
            _id: { toString: () => "agent-rejected" },
            role: "agent",
            approvalStatus: "rejected",
            isActive: true,
            comparePassword: vi.fn().mockResolvedValue(true),
        };
        mocks.userFindOne.mockReturnValue({
            select: vi.fn().mockResolvedValue(user),
        });

        await expect(
            runController(loginController, {
                email: "agent@example.com",
                password: "Password123",
                role: "agent",
            })
        ).rejects.toMatchObject({
            statusCode: 403,
            message: "Your agent account was not approved",
        });

        expect(mocks.generateTokens).not.toHaveBeenCalled();
    });

    it("allows an existing admin account to sign in as an admin", async () => {
        const user = {
            _id: { toString: () => "admin-1" },
            role: "admin",
            isActive: true,
            comparePassword: vi.fn().mockResolvedValue(true),
            save: vi.fn().mockResolvedValue(),
        };
        mocks.userFindOne.mockReturnValue({
            select: vi.fn().mockResolvedValue(user),
        });

        const result = await runController(loginController, {
            email: "admin@example.com",
            password: "Password123",
            role: "admin",
        });

        expect(result.statusCode).toBe(200);
        expect(result.body.data.user.role).toBe("admin");
    });

    it.each([
        ["development", false, "lax"],
        ["production", true, "none"],
    ])("sets compatible auth cookies in %s", async (nodeEnv, secure, sameSite) => {
        vi.stubEnv("NODE_ENV", nodeEnv);

        const user = {
            _id: { toString: () => "buyer-1" },
            role: "buyer",
            isActive: true,
            comparePassword: vi.fn().mockResolvedValue(true),
            save: vi.fn().mockResolvedValue(),
        };
        mocks.userFindOne.mockReturnValue({
            select: vi.fn().mockResolvedValue(user),
        });

        const result = await runController(loginController, {
            email: "buyer@example.com",
            password: "Password123",
            role: "buyer",
        });

        expect(result.cookies).toHaveLength(2);
        expect(result.cookies[0][2]).toMatchObject({
            httpOnly: true,
            secure,
            sameSite,
            path: "/",
        });
    });

    it("treats legacy user accounts as buyers when logging in", async () => {
        const user = {
            _id: { toString: () => "legacy-user" },
            role: "user",
            isActive: true,
            comparePassword: vi.fn().mockResolvedValue(true),
            save: vi.fn().mockResolvedValue(),
        };
        mocks.userFindOne.mockReturnValue({
            select: vi.fn().mockResolvedValue(user),
        });

        const result = await runController(loginController, {
            email: "buyer@example.com",
            password: "Password123",
            role: "buyer",
        });

        expect(result.statusCode).toBe(200);
        expect(mocks.generateTokens).toHaveBeenCalledWith("legacy-user");
        expect(result.body.data.user.role).toBe("buyer");
    });

    it("keeps legacy accounts as buyers after reloading the current user", async () => {
        mocks.userFindById.mockResolvedValue({
            _id: "legacy-user",
            fullName: "Legacy Buyer",
            email: "buyer@example.com",
            role: "user",
            isActive: true,
        });

        const result = await runController(getCurrentUser, {}, {
            user: { _id: "legacy-user" },
        });

        expect(result.body.data.user.role).toBe("buyer");
    });
});
