import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  propertyFindById: vi.fn(),
  propertyFindOneAndUpdate: vi.fn(),
  propertyFindOne: vi.fn(),
  propertyUpdateOne: vi.fn(),
  purchaseCreate: vi.fn(),
  purchaseFind: vi.fn(),
  purchaseFindOne: vi.fn(),
  purchaseFindOneAndUpdate: vi.fn(),
  purchaseUpdateOne: vi.fn(),
  createCheckout: vi.fn(),
  fetchTracker: vi.fn(),
  verifyWebhook: vi.fn(),
}));

vi.mock("../models/property.model.js", () => ({
  default: {
    findById: mocks.propertyFindById,
    findOneAndUpdate: mocks.propertyFindOneAndUpdate,
    findOne: mocks.propertyFindOne,
    updateOne: mocks.propertyUpdateOne,
  },
}));

vi.mock("../models/purchase.model.js", () => ({
  default: {
    create: mocks.purchaseCreate,
    find: mocks.purchaseFind,
    findOne: mocks.purchaseFindOne,
    findOneAndUpdate: mocks.purchaseFindOneAndUpdate,
    updateOne: mocks.purchaseUpdateOne,
  },
}));

vi.mock("../services/safepay.service.js", () => ({
  createSafepayCheckout: mocks.createCheckout,
  fetchSafepayTracker: mocks.fetchTracker,
  verifySafepayWebhook: mocks.verifyWebhook,
}));

import {
  createPurchaseCheckout,
  getPurchaseStatus,
  handleSafepayWebhook,
} from "../controllers/purchase.controller.js";

const runHandler = (handler, req) =>
  new Promise((resolve, reject) => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        resolve(this);
        return this;
      },
    };

    Promise.resolve(handler(req, res, reject)).catch(reject);
  });

const propertyId = "507f1f77bcf86cd799439011";
const purchaseId = "507f1f77bcf86cd799439012";
const buyerId = "507f1f77bcf86cd799439013";
const trackerToken = "track_123";

const createPurchaseDocument = (overrides = {}) => ({
  _id: purchaseId,
  property: propertyId,
  buyer: buyerId,
  amount: 250000,
  currency: "PKR",
  status: "pending",
  trackerToken,
  save: vi.fn().mockResolvedValue(undefined),
  deleteOne: vi.fn().mockResolvedValue(undefined),
  ...overrides,
});

const createPropertyDocument = (overrides = {}) => ({
  _id: propertyId,
  owner: { toString: () => "507f1f77bcf86cd799439014" },
  price: 250000,
  purpose: "sale",
  status: "available",
  ...overrides,
});

describe("property purchase checkout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.purchaseFindOneAndUpdate.mockResolvedValue({});
    mocks.purchaseUpdateOne.mockResolvedValue({});
    mocks.propertyUpdateOne.mockResolvedValue({});
    mocks.propertyFindOne.mockReturnValue({
      select: vi.fn().mockResolvedValue(null),
    });
  });

  it("creates a full-price Safepay checkout and reserves the property", async () => {
    const property = createPropertyDocument();
    const purchase = createPurchaseDocument();
    mocks.propertyFindById.mockResolvedValue(property);
    mocks.purchaseCreate.mockResolvedValue(purchase);
    mocks.propertyFindOneAndUpdate.mockResolvedValue(property);
    mocks.createCheckout.mockResolvedValue({
      trackerToken,
      checkoutUrl: "https://sandbox.api.getsafepay.com/embedded?tracker=track_123",
    });

    const response = await runHandler(createPurchaseCheckout, {
      params: { propertyId },
      user: { _id: buyerId },
    });

    expect(response.statusCode).toBe(201);
    expect(mocks.createCheckout).toHaveBeenCalledWith({
      amountInPaisa: 25000000,
      purchaseId,
    });
    expect(mocks.propertyFindOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ status: "available" }),
      expect.objectContaining({
        $set: expect.objectContaining({
          reservation: expect.objectContaining({ purchase: purchaseId }),
        }),
      }),
      { new: true }
    );
    expect(response.body.data).toMatchObject({
      purchaseId,
      checkoutUrl: expect.stringContaining("getsafepay.com"),
    });
    expect(purchase.save).toHaveBeenCalledOnce();
  });

  it("rejects rentals and releases a purchase when the property is already reserved", async () => {
    mocks.propertyFindById.mockResolvedValue(
      createPropertyDocument({ purpose: "rent" })
    );
    await expect(runHandler(createPurchaseCheckout, {
      params: { propertyId },
      user: { _id: buyerId },
    })).rejects.toMatchObject({ statusCode: 400 });
    expect(mocks.purchaseCreate).not.toHaveBeenCalled();

    const purchase = createPurchaseDocument();
    mocks.propertyFindById.mockResolvedValue(createPropertyDocument());
    mocks.purchaseCreate.mockResolvedValue(purchase);
    mocks.propertyFindOneAndUpdate.mockResolvedValue(null);

    await expect(runHandler(createPurchaseCheckout, {
      params: { propertyId },
      user: { _id: buyerId },
    })).rejects.toMatchObject({ statusCode: 409 });
    expect(purchase.deleteOne).toHaveBeenCalledOnce();
    expect(mocks.createCheckout).not.toHaveBeenCalled();
  });

  it("marks the property sold only after Safepay confirms the exact amount", async () => {
    const purchase = createPurchaseDocument();
    const populatedPurchaseQuery = {
      populate: vi.fn().mockResolvedValue(purchase),
    };
    mocks.purchaseFindOne.mockReturnValue(populatedPurchaseQuery);
    mocks.fetchTracker.mockResolvedValue({
      data: {
        tracker: {
          token: trackerToken,
          state: "TRACKER_ENDED",
          purchase_totals: {
            quote_amount: { currency: "PKR", amount: 25000000 },
          },
        },
      },
    });
    mocks.propertyFindOneAndUpdate.mockResolvedValue({ _id: propertyId });

    const response = await runHandler(getPurchaseStatus, {
      params: { purchaseId },
      user: { _id: buyerId },
    });

    expect(response.body.data.status).toBe("paid");
    expect(mocks.propertyFindOneAndUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: propertyId,
        "reservation.purchase": purchaseId,
      }),
      expect.objectContaining({
        $set: { status: "sold", purchasedBy: buyerId },
      }),
      { new: true }
    );
  });

  it("records a signed webhook with the wrong amount for administrator review", async () => {
    const purchase = createPurchaseDocument();
    mocks.verifyWebhook.mockReturnValue({
      type: "payment.succeeded",
      data: {
        tracker: trackerToken,
        state: "TRACKER_ENDED",
        amount: 1,
        currency: "PKR",
      },
    });
    mocks.purchaseFindOne.mockResolvedValue(purchase);

    const response = await runHandler(handleSafepayWebhook, {
      body: Buffer.from("{}"),
      headers: { "x-sfpy-signature": "valid" },
    });

    expect(response.statusCode).toBe(200);
    expect(mocks.propertyFindOneAndUpdate).not.toHaveBeenCalled();
    expect(mocks.purchaseFindOneAndUpdate).toHaveBeenCalledWith(
      { _id: purchaseId, status: "pending" },
      {
        $set: {
          status: "review_required",
          lastPaymentError: "Safepay payment does not match the purchase",
        },
      }
    );
  });
});
