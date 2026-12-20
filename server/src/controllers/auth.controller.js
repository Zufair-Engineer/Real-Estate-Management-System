import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import cloudinary from "../config/cloudinary.config.js";
import { Readable } from "stream";
import ApiResponse from "../utils/ApiResponse.js";
import { generateTokens } from "../utils/token.util.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const getEffectiveRole = (role) => (role === "user" ? "buyer" : role);

const getAuthCookieOptions = () => {
    const secure = process.env.NODE_ENV === "production";

    return {
        httpOnly: true,
        secure,
        sameSite: secure ? "none" : "lax",
        path: "/"
    };
};

// Upload Avatar to cloudinary
const uploadAvatar = (buffer) => {
    return new Promise((resolve , reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "real-estate/avatars",
                resource_type: "image"
            },
            (error , result) => {
                if(error) return reject(error);
                resolve(result)
            }
        );
        Readable.from([buffer]).pipe(stream)
    })
}

/**
 * - Register Controller 
 * - POST /api/v1/auth/register
 */

const registerController = asyncHandler(async (req , res) => {
    // 1. Get User Data
    const {fullName , email , password , phone , role} = req.body;

    // 2. Validate Required Fields
    if(!fullName || !email || !password){
        throw new ApiError(400 , "All Fields are Required");
    }

    // 3. validate Password Length
    if(password.length < 8){
        throw new ApiError(400 , "Password Must be Atleast 8 Characters")
    }

    const userRole = String(role || "buyer").toLowerCase();
    if (!["buyer", "agent"].includes(userRole)) {
        throw new ApiError(400, "Role must be buyer or agent");
    }

    // 4. check Existing User
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({email: normalizedEmail});

    if(existingUser){
        throw new ApiError(409 , "Email Is Already Exist")
    }

    let uploadedAvatar;
    let createdUser;

    try {
        // 6. if avatar provided
        if(req.file){
            uploadedAvatar = await uploadAvatar(req.file.buffer)
        }
        // 7. create user
        // password Automatically Hashed Pre-save Middleware

        createdUser = await User.create({
            fullName,
            email: normalizedEmail,
            password,
            phone,
            role: userRole,
                approvalStatus: userRole === "agent" ? "pending" : "approved",
            avatar: uploadedAvatar
            ? {
                public_id: uploadedAvatar.public_id,
                url: uploadedAvatar.secure_url
            }
            : undefined
        })

            const safeUser = {
                _id: createdUser._id,
                fullName: createdUser.fullName,
                email: createdUser.email,
                phone: createdUser.phone,
                avatar: createdUser.avatar,
                role: createdUser.role,
                approvalStatus: createdUser.approvalStatus || "approved",
                isActive: createdUser.isActive,
                createdAt: createdUser.createdAt,
            };

            if (userRole === "agent") {
                return res.status(201).json(
                    new ApiResponse(
                        201,
                        { user: safeUser },
                        "Agent registration submitted for admin approval"
                    )
                );
            }

        // 8. Generate Token
        const {accessToken , refreshToken} = generateTokens(createdUser._id)

        // 9. store hash RefreshToken
        createdUser.refreshToken = await bcrypt.hash(refreshToken , 12);
        await createdUser.save();

        // 10. set Authentication Cookies
        const cookieOptions = getAuthCookieOptions();

        res.cookie("accessToken" , accessToken , {
            ...cookieOptions,
            maxAge: 15 * 60 * 1000,
        })

        res.cookie("refreshToken" , refreshToken , {
            ...cookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })
        return res.status(201).json(
            new ApiResponse(201,{user: safeUser} , "User Register Successfully")
        )

    } catch (error) {

        // Cleanup database user if registration fails
        if (createdUser?._id) {
            await User.findByIdAndDelete(createdUser._id).catch(() => {});
        }

        if(uploadedAvatar?.public_id){
            await cloudinary.uploader.destroy(uploadedAvatar.public_id).catch(() => {})
        }
        throw error;
    }

})


/**
 * - Login Controller 
 * - POST /api/v1/auth/login
 */

const loginController = asyncHandler(async (req , res) => {
    const {email , password, role} = req.body;

    // 1. validate Input
    if(!email || !password){
        throw new ApiError(400 , "Email and Password Are Required")
    }

    const requestedRole = role ? String(role).toLowerCase() : undefined;
    if (requestedRole && !["buyer", "agent", "admin"].includes(requestedRole)) {
        throw new ApiError(400, "Role must be buyer, agent, or admin");
    }

    // 2. Find User
    const user = await User.findOne({email: email.toLowerCase().trim()}).select("+password +refreshToken");
    if(!user){
        throw new ApiError(404,"Invalid Email or Password")
    }

    // 3. check account Status
    if(!user.isActive){
        throw new ApiError(403 , "Your Account is Inactive");
    }

    // 4. verify password
    const isPasswordVerify = await user.comparePassword(password);
    if(!isPasswordVerify){
        throw new ApiError(401,"Invalid Email or Password")
    }

    const accountRole = getEffectiveRole(user.role);
    if (requestedRole && requestedRole !== accountRole) {
        throw new ApiError(403, `This account is registered as ${accountRole}`);
    }

    if (accountRole === "agent" && user.approvalStatus === "pending") {
        throw new ApiError(403, "Your agent account is awaiting admin approval");
    }

    if (accountRole === "agent" && user.approvalStatus === "rejected") {
        throw new ApiError(403, "Your agent account was not approved");
    }

    // 5. Generate tokens
  const { accessToken, refreshToken } = generateTokens(
    user._id.toString()
  );

  // 6. Store hashed refresh token
  user.refreshToken = await bcrypt.hash(refreshToken, 12);
  await user.save();

  // 7. Cookie configuration
  const cookieOptions = getAuthCookieOptions();

  // 8. Set cookies
  res.cookie("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  // 9. Safe user response
  const safeUser = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    role: accountRole,
    approvalStatus: user.approvalStatus || "approved",
    isActive: user.isActive,
    createdAt: user.createdAt,
  };

  return res.status(200).json(
    new ApiResponse(
      200,
      { user: safeUser },
      "Login successful"
    )
  );

})

/**
 * - Logout Controller
 * - GET /api/v1/auth/logout
 */

const logoutController = asyncHandler(async (req , res) => {
    // 1. find Authenticated User
    const user = await User.findById(req.user._id).select("+refreshToken");

    if(!user){
        throw new ApiError(404,"User Not Found")
    }

    // Invalid RefreshToken
    user.refreshToken = null;
    await user.save();

    // 3. Clear authentication cookies
  const cookieOptions = getAuthCookieOptions();

  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);

  // 4. Send response
  return res.status(200).json(
    new ApiResponse(
      200,
      null,
      "Logout successful"
    )
  );
})

/**
 * - refreshAccessToken
 * - POST /api/v1/auth/refreshAccessToken
 */

const refreshAccessToken = asyncHandler(async(req , res)=>{
    // 1. Get RefreshToken from cookie
    const incomingRefreshToken = req.cookies?.refreshToken;

    if(!incomingRefreshToken){
        throw new ApiError(401,"Refresh Token is Required")
    }

    // 2. verify Refresh Token
    const decoded = jwt.verify(
        incomingRefreshToken,
        process.env.REFRESH_TOKEN_SECRET
    )

    // 3. Find User and include stored RefreshToken
    const user = await User.findById(decoded.id).select("+refreshToken");
    if(!user || !user.isActive){
        throw new ApiError(401, "Invalid user or account inactive");
    }

    if (
        getEffectiveRole(user.role) === "agent" &&
        user.approvalStatus &&
        user.approvalStatus !== "approved"
    ) {
        throw new ApiError(403, "Your agent account is not approved");
    }

    if(!user.refreshToken){
        throw new ApiError(401,"Refresh Token Not Found")
    }

    const isTokenValid = await bcrypt.compare(incomingRefreshToken, user.refreshToken);
    if (!isTokenValid) {
        throw new ApiError(401, "Invalid Refresh Token");
    }

    // 5. Generate New Token
    const {accessToken , refreshToken} = generateTokens(user._id);

    // 6. Hash and Save new Refresh Token
    user.refreshToken = await bcrypt.hash(refreshToken, 12);
    await user.save();

    const cookieOptions = getAuthCookieOptions();

     // 8. Set new cookies
    res.cookie("accessToken", accessToken, {
        ...cookieOptions,
        maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 9. Response
    return res.status(200).json(
        new ApiResponse(
            200,
            null,
            "Access Token Refreshed Successfully"
        )
    );
})

/**
 * - Get User Profile
 * - GET /api/v1/auth/getme
 */

const getCurrentUser = asyncHandler(async(req, res)=>{
    // 1. Validate the authenticated user ID attached by protect middleware
    const userId = req.user?._id;

    if(!userId){
        throw new ApiError(401, "User is not authenticated");
    }

    // 2. Reload the user so the response contains current account data
    const authUser = await User.findById(userId);

    if(!authUser || !authUser.isActive){
        throw new ApiError(401, "User not found or inactive");
    }

    // 3. Return safe user data
    const safeUser = {
        _id: authUser._id,
        fullName: authUser.fullName,
        email: authUser.email,
        phone: authUser.phone,
        avatar: authUser.avatar,
        role: getEffectiveRole(authUser.role),
        approvalStatus: authUser.approvalStatus || "approved",
        isActive: authUser.isActive,
        createdAt: authUser.createdAt,
        updatedAt: authUser.updatedAt,
    };

    return res.status(200).json(
        new ApiResponse(200, { user: safeUser }, "Current user retrieved successfully")
    );
})

const updateCurrentUser = asyncHandler(async (req, res) => {
    const authUser = req.user;
    if (!authUser || !authUser.isActive) {
        throw new ApiError(401, "User is not authenticated");
    }

    const { fullName, phone } = req.body || {};
    if (fullName === undefined && phone === undefined && !req.file) {
        throw new ApiError(400, "Provide profile information to update");
    }
    if (fullName !== undefined && (typeof fullName !== "string" || !fullName.trim())) {
        throw new ApiError(400, "Full name cannot be empty");
    }
    if (phone !== undefined && typeof phone !== "string") {
        throw new ApiError(400, "Phone number must be a string");
    }

    const previousAvatarId = authUser.avatar?.public_id;
    let uploadedAvatar;

    try {
        if (req.file) {
            uploadedAvatar = await uploadAvatar(req.file.buffer);
            if (!uploadedAvatar?.public_id || !uploadedAvatar?.secure_url) {
                throw new ApiError(502, "Profile picture upload failed");
            }
            authUser.avatar = {
                public_id: uploadedAvatar.public_id,
                url: uploadedAvatar.secure_url,
            };
        }

        if (fullName !== undefined) authUser.fullName = fullName.trim();
        if (phone !== undefined) authUser.phone = phone.trim();
        await authUser.save();
    } catch (error) {
        if (uploadedAvatar?.public_id) {
            try {
                await cloudinary.uploader.destroy(uploadedAvatar.public_id);
            } catch (cleanupError) {
                console.error(
                    "Failed to clean up profile picture after profile update failed:",
                    cleanupError.message
                );
            }
        }
        throw error;
    }

    if (
        uploadedAvatar?.public_id &&
        previousAvatarId &&
        previousAvatarId !== uploadedAvatar.public_id
    ) {
        try {
            await cloudinary.uploader.destroy(previousAvatarId);
        } catch (cleanupError) {
            console.error(
                "Failed to remove the previous profile picture:",
                cleanupError.message
            );
        }
    }

    const safeUser = {
        _id: authUser._id,
        fullName: authUser.fullName,
        email: authUser.email,
        phone: authUser.phone,
        avatar: authUser.avatar,
        role: getEffectiveRole(authUser.role),
        approvalStatus: authUser.approvalStatus || "approved",
        isActive: authUser.isActive,
        createdAt: authUser.createdAt,
        updatedAt: authUser.updatedAt,
    };

    return res.status(200).json(
        new ApiResponse(200, { user: safeUser }, "Profile updated successfully")
    );
});

export {
    registerController,
    loginController,
    logoutController,
    getCurrentUser,
    updateCurrentUser,
    refreshAccessToken
}

