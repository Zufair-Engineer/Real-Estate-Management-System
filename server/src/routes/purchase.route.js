import express from "express";
import protect from "../middlewares/protect.middleware.js";
import authorizedRoles from "../middlewares/roles.middleware.js";
import {
  createPurchaseCheckout,
  getMyPurchases,
  getPurchaseStatus,
} from "../controllers/purchase.controller.js";

const purchaseRouter = express.Router();

purchaseRouter.use(protect, authorizedRoles("buyer"));
purchaseRouter.get("/mine", getMyPurchases);
purchaseRouter.post("/:propertyId/checkout", createPurchaseCheckout);
purchaseRouter.get("/:purchaseId/status", getPurchaseStatus);

export default purchaseRouter;
