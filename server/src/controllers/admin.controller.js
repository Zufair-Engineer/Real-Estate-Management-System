import mongoose from "mongoose";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const safeAgentFields = "_id fullName email phone avatar approvalStatus createdAt";

const getPendingAgents = asyncHandler(async (_req, res) => {
  const agents = await User.find({
    role: "agent",
    approvalStatus: "pending",
  })
    .select(safeAgentFields)
    .sort({ createdAt: 1 });

  return res.status(200).json(
    new ApiResponse(200, { agents }, "Pending agent applications retrieved")
  );
});

const reviewAgentApplication = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new ApiError(400, "Invalid agent ID");
  }

  if (!["approved", "rejected"].includes(status)) {
    throw new ApiError(400, "Status must be approved or rejected");
  }

  const agent = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      role: "agent",
      approvalStatus: "pending",
    },
    { $set: { approvalStatus: status } },
    { new: true, runValidators: true }
  ).select(safeAgentFields);

  if (!agent) {
    throw new ApiError(404, "Pending agent application not found");
  }

  return res.status(200).json(
    new ApiResponse(200, { user: agent }, `Agent application ${status}`)
  );
});

export { getPendingAgents, reviewAgentApplication };
