import { afterEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "crypto";

const mocks = vi.hoisted(() => ({
  setup: vi.fn(),
  passport: vi.fn(),
  checkoutUrl: vi.fn(),
  fetch: vi.fn(),
}));

vi.mock("@sfpy/node-core", () => ({
  default: vi.fn(function SafepayMock() {
    return {
      payments: { session: { setup: mocks.setup } },
      client: { passport: { create: mocks.passport } },
      checkout: { createCheckoutUrl: mocks.checkoutUrl },
      reporter: { payments: { fetch: mocks.fetch } },
    };
  }),
}));

import {
  createSafepayCheckout,
  verifySafepayWebhook,
} from "../services/safepay.service.js";

const originalEnv = { ...process.env };

afterEach(() => {
  process.env = { ...originalEnv };
  vi.clearAllMocks();
});

describe("Safepay service", () => {
  it("creates a hosted checkout using the server-provided PKR amount", async () => {
    process.env.SAFEPAY_SECRET_KEY = "test-secret";
    process.env.SAFEPAY_API_KEY = "test-api";
    process.env.SAFEPAY_ENVIRONMENT = "sandbox";
    process.env.CLIENT_URL = "http://localhost:5173";
    mocks.setup.mockResolvedValue({ data: { tracker: { token: "track_1" } } });
    mocks.passport.mockResolvedValue({ data: "short-lived-token" });
    mocks.checkoutUrl.mockReturnValue("https://sandbox.api.getsafepay.com/embedded");

    const checkout = await createSafepayCheckout({
      amountInPaisa: 25000000,
      purchaseId: "purchase-1",
    });

    expect(mocks.setup).toHaveBeenCalledWith(expect.objectContaining({
      merchant_api_key: "test-api",
      currency: "PKR",
      amount: 25000000,
      metadata: { order_id: "purchase-1" },
    }));
    expect(mocks.checkoutUrl).toHaveBeenCalledWith(expect.objectContaining({
      env: "sandbox",
      tracker: "track_1",
      tbt: "short-lived-token",
      source: "hosted",
      redirect_url: expect.stringContaining("purchaseId=purchase-1"),
    }));
    expect(checkout).toEqual({
      trackerToken: "track_1",
      checkoutUrl: "https://sandbox.api.getsafepay.com/embedded",
    });
  });

  it("uses the deployed frontend for payment redirects in production by default", async () => {
    process.env.SAFEPAY_SECRET_KEY = "test-secret";
    process.env.SAFEPAY_API_KEY = "test-api";
    process.env.SAFEPAY_ENVIRONMENT = "sandbox";
    process.env.NODE_ENV = "production";
    process.env.CLIENT_URL = "";
    mocks.setup.mockResolvedValue({ data: { tracker: { token: "track_1" } } });
    mocks.passport.mockResolvedValue({ data: "short-lived-token" });
    mocks.checkoutUrl.mockReturnValue("https://sandbox.api.getsafepay.com/embedded");

    await createSafepayCheckout({
      amountInPaisa: 25000000,
      purchaseId: "purchase-1",
    });

    expect(mocks.checkoutUrl).toHaveBeenCalledWith(expect.objectContaining({
      redirect_url: "https://real-estate-management-system-flame-ten.vercel.app/purchase/result?purchaseId=purchase-1&checkout=success",
      cancel_url: "https://real-estate-management-system-flame-ten.vercel.app/purchase/result?purchaseId=purchase-1&checkout=cancelled",
    }));
  });

  it("verifies webhook signatures against the original request body", () => {
    process.env.SAFEPAY_WEBHOOK_SECRET = "webhook-secret";
    const body = Buffer.from(JSON.stringify({ type: "payment.succeeded" }));
    const signature = createHmac("sha512", "webhook-secret")
      .update(body)
      .digest("hex");

    expect(verifySafepayWebhook(body, signature)).toEqual({
      type: "payment.succeeded",
    });
    expect(verifySafepayWebhook(body, "0".repeat(128))).toBeNull();
    expect(verifySafepayWebhook(Buffer.from("{"), signature)).toBeNull();
  });
});
