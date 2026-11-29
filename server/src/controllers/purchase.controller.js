import mongoose from "mongoose";
import Purchase from "../models/purchase.model.js";
import Property from "../models/property.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  createSafepayCheckout,
  fetchSafepayTracker,
  verifySafepayWebhook,
} from "../services/safepay.service.js";

const RESERVATION_DURATION_MS = 60 * 60 * 1000;

const getTracker = (response) => response?.data?.tracker;

const getPaidAmount = (tracker) =>
  tracker?.purchase_totals?.quote_amount ||
  tracker?.purchase_totals?.base_amount;

const completePurchase = async (purchase) => {
  if (purchase.status === "paid") return;

  const property = await Property.findOneAndUpdate(
    {
      _id: purchase.property,
      status: "available",
      "reservation.purchase": purchase._id,
    },
    {
      $set: { status: "sold", purchasedBy: purchase.buyer },
      $unset: { reservation: "" },
    },
    { new: true }
  );

  if (!property) {
    const alreadyCompleted = await Property.findOne({
      _id: purchase.property,
      status: "sold",
      purchasedBy: purchase.buyer,
    }).select("_id");

    if (!alreadyCompleted) {
      await Purchase.findOneAndUpdate(
        { _id: purchase._id, status: "pending" },
        {
          $set: {
            status: "review_required",
            lastPaymentError: "Payment succeeded after the property reservation changed",
          },
        }
      );
      purchase.status = "review_required";
      return;
    }
  }

  await Purchase.findOneAndUpdate(
    { _id: purchase._id, status: { $in: ["pending", "review_required"] } },
    { $set: { status: "paid", paidAt: new Date() } }
  );
  purchase.status = "paid";
};

const expirePurchase = async (purchase, status) => {
  await Promise.all([
    Purchase.findOneAndUpdate(
      { _id: purchase._id, status: "pending" },
      { $set: { status } }
    ),
    Property.updateOne(
      {
        _id: purchase.property,
        "reservation.purchase": purchase._id,
      },
      { $unset: { reservation: "" } }
    ),
  ]);
  purchase.status = status;
};

const readPurchaseState = (purchase, tracker) => {
  const state = tracker?.state;
  const amount = getPaidAmount(tracker);

  if (state === "TRACKER_ENDED") {
    const expectedAmount = Math.round(purchase.amount * 100);
    if (
      amount?.currency !== purchase.currency ||
      Number(amount?.amount) !== expectedAmount
    ) {
      return "review_required";
    }
    return "paid";
  }

  if (state === "TRACKER_CANCELLED") return "cancelled";
  if (state === "TRACKER_EXPIRED") return "failed";
  return "pending";
};

const createPurchaseCheckout = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(propertyId)) {
    throw new ApiError(404, "Property not found");
  }

  const property = await Property.findById(propertyId);
  if (!property || property.status !== "available") {
    throw new ApiError(404, "Property is not available");
  }
  if (property.purpose !== "sale") {
    throw new ApiError(400, "Only properties for sale can be purchased");
  }
  if (property.owner.toString() === req.user._id.toString()) {
    throw new ApiError(400, "You cannot purchase your own property");
  }

  const amountInPaisa = Math.round(Number(property.price) * 100);
  if (!Number.isSafeInteger(amountInPaisa) || amountInPaisa <= 0) {
    throw new ApiError(400, "Property price cannot be processed by Safepay");
  }

  const purchase = await Purchase.create({
    property: property._id,
    buyer: req.user._id,
    amount: property.price,
    currency: "PKR",
  });
  const expiresAt = new Date(Date.now() + RESERVATION_DURATION_MS);
  const reservedProperty = await Property.findOneAndUpdate(
    {
      _id: property._id,
      status: "available",
      $or: [
        { reservation: { $exists: false } },
        { reservation: null },
        { "reservation.expiresAt": { $exists: false } },
        { "reservation.expiresAt": { $lte: new Date() } },
      ],
    },
    {
      $set: {
        reservation: { purchase: purchase._id, expiresAt },
      },
    },
    { new: true }
  );

  if (!reservedProperty) {
    await purchase.deleteOne();
    throw new ApiError(409, "Another buyer is checking out this property");
  }

  try {
    const { trackerToken, checkoutUrl } = await createSafepayCheckout({
      amountInPaisa,
      purchaseId: purchase._id,
    });

    purchase.trackerToken = trackerToken;
    purchase.expiresAt = expiresAt;
    await purchase.save();

    return res.status(201).json(
      new ApiResponse(
        201,
        { purchaseId: purchase._id, checkoutUrl },
        "Safepay checkout created"
      )
    );
  } catch (error) {
    await Promise.all([
      Purchase.updateOne(
        { _id: purchase._id, status: "pending" },
        { $set: { status: "failed" } }
      ),
      Property.updateOne(
        {
          _id: property._id,
          "reservation.purchase": purchase._id,
        },
        { $unset: { reservation: "" } }
      ),
    ]);
    throw error;
  }
});

const getMyPurchases = asyncHandler(async (req, res) => {
  const purchases = await Purchase.find({ buyer: req.user._id })
    .populate(
      "property",
      "title price status purpose images location"
    )
    .sort({ createdAt: -1 })
    .lean();

  return res.status(200).json(
    new ApiResponse(200, purchases, "Purchases fetched successfully")
  );
});

const getPurchaseStatus = asyncHandler(async (req, res) => {
  const { purchaseId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(purchaseId)) {
    throw new ApiError(404, "Purchase not found");
  }

  const purchase = await Purchase.findOne({
    _id: purchaseId,
    buyer: req.user._id,
  }).populate("property", "title");

  if (!purchase) {
    throw new ApiError(404, "Purchase not found");
  }

  if (purchase.status === "pending") {
    const response = await fetchSafepayTracker(purchase.trackerToken);
    const tracker = getTracker(response);

    if (!tracker || tracker.token !== purchase.trackerToken) {
      throw new ApiError(502, "Safepay returned an invalid payment status");
    }

    const status = readPurchaseState(purchase, tracker);
    if (status === "paid") {
      await completePurchase(purchase);
    } else if (status === "review_required") {
      await Purchase.findOneAndUpdate(
        { _id: purchase._id, status: "pending" },
        {
          $set: {
            status: "review_required",
            lastPaymentError: "Safepay payment amount does not match the purchase",
          },
        }
      );
      purchase.status = "review_required";
    } else if (status === "cancelled" || status === "failed") {
      await expirePurchase(purchase, status);
    }
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        purchaseId: purchase._id,
        propertyId: purchase.property?._id || purchase.property,
        propertyTitle: purchase.property?.title,
        amount: purchase.amount,
        currency: purchase.currency,
        status: purchase.status,
      },
      "Purchase status fetched"
    )
  );
});

const handleSafepayWebhook = asyncHandler(async (req, res) => {
  const event = verifySafepayWebhook(
    req.body,
    req.headers["x-sfpy-signature"]
  );

  if (!event) {
    throw new ApiError(400, "Invalid Safepay webhook signature or payload");
  }

  if (!["payment.succeeded", "payment.failed"].includes(event.type)) {
    return res.status(200).json({ received: true });
  }

  const trackerToken = event.data?.tracker;
  if (!trackerToken) {
    throw new ApiError(400, "Safepay payment event is missing its tracker");
  }

  const purchase = await Purchase.findOne({ trackerToken });
  if (!purchase) {
    return res.status(200).json({ received: true });
  }

  if (event.type === "payment.failed") {
    await Purchase.updateOne(
      { _id: purchase._id, status: "pending" },
      { $set: { lastPaymentError: event.data?.message || "Payment attempt failed" } }
    );
    return res.status(200).json({ received: true });
  }

  const expectedAmount = Math.round(purchase.amount * 100);
  if (
    event.data?.state !== "TRACKER_ENDED" ||
    event.data?.currency !== purchase.currency ||
    Number(event.data?.amount) !== expectedAmount
  ) {
    await Purchase.findOneAndUpdate(
      { _id: purchase._id, status: "pending" },
      {
        $set: {
          status: "review_required",
          lastPaymentError: "Safepay payment does not match the purchase",
        },
      }
    );
    return res.status(200).json({ received: true });
  }

  await completePurchase(purchase);
  return res.status(200).json({ received: true });
});

export {
  createPurchaseCheckout,
  getMyPurchases,
  getPurchaseStatus,
  handleSafepayWebhook,
};
