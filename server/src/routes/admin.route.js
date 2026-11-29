import express from "express";
import {
  getPendingAgents,
  reviewAgentApplication,
} from "../controllers/admin.controller.js";
import protect from "../middlewares/protect.middleware.js";
import authorizedRoles from "../middlewares/roles.middleware.js";

const adminRouter = express.Router();

adminRouter.use(protect, authorizedRoles("admin"));
adminRouter.get("/agents/pending", getPendingAgents);
adminRouter.patch("/agents/:id/approval", reviewAgentApplication);

export default adminRouter;
