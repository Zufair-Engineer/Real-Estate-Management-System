import { createHmac, timingSafeEqual } from "crypto";
import Safepay from "@sfpy/node-core";
import ApiError from "../utils/ApiError.js";

const getSafepayConfig = () => {
  const { SAFEPAY_SECRET_KEY, SAFEPAY_API_KEY } = process.env;
  const environment = process.env.SAFEPAY_ENVIRONMENT || "sandbox";

  if (!SAFEPAY_SECRET_KEY || !SAFEPAY_API_KEY) {
    throw new ApiError(503, "Safepay checkout is not configured");
  }

  if (!["sandbox", "production"].includes(environment)) {
    throw new ApiError(500, "SAFEPAY_ENVIRONMENT must be sandbox or production");
  }

  return {
    secretKey: SAFEPAY_SECRET_KEY,
    apiKey: SAFEPAY_API_KEY,
    environment,
    host:
      environment === "production"
        ? "https://api.getsafepay.com"
        : "https://sandbox.api.getsafepay.com",
  };
};

export const createSafepayCheckout = async ({
  amountInPaisa,
  purchaseId,
}) => {
  const config = getSafepayConfig();
  const safepay = new Safepay(config.secretKey, {
    authType: "secret",
    host: config.host,
  });

  const session = await safepay.payments.session.setup({
    merchant_api_key: config.apiKey,
    intent: "CYBERSOURCE",
    mode: "payment",
    entry_mode: "raw",
    currency: "PKR",
    amount: amountInPaisa,
    metadata: { order_id: String(purchaseId) },
  });
  const trackerToken = session?.data?.tracker?.token;

  if (!trackerToken) {
    throw new ApiError(502, "Safepay did not return a payment tracker");
  }

  const passport = await safepay.client.passport.create();
  const passportToken = passport?.data;

  if (typeof passportToken !== "string" || !passportToken) {
    throw new ApiError(502, "Safepay did not return a checkout token");
  }

  const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173")
    .replace(/\/+$/, "");
  const checkoutUrl = safepay.checkout.createCheckoutUrl({
    env: config.environment,
    tbt: passportToken,
    tracker: trackerToken,
    source: "hosted",
    order_id: String(purchaseId),
    redirect_url: `${clientUrl}/purchase/result?purchaseId=${purchaseId}&checkout=success`,
    cancel_url: `${clientUrl}/purchase/result?purchaseId=${purchaseId}&checkout=cancelled`,
  });

  return { trackerToken, checkoutUrl };
};

export const fetchSafepayTracker = async (trackerToken) => {
  const config = getSafepayConfig();
  const safepay = new Safepay(config.secretKey, {
    authType: "secret",
    host: config.host,
  });

  return safepay.reporter.payments.fetch(trackerToken);
};

export const verifySafepayWebhook = (rawBody, signature) => {
  const secret = process.env.SAFEPAY_WEBHOOK_SECRET;

  if (!secret) {
    throw new ApiError(503, "Safepay webhook verification is not configured");
  }

  if (
    !Buffer.isBuffer(rawBody) ||
    typeof signature !== "string" ||
    !/^[\da-f]{128}$/i.test(signature)
  ) {
    return null;
  }

  const expected = createHmac("sha512", secret).update(rawBody).digest();
  const received = Buffer.from(signature, "hex");

  if (!timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    return JSON.parse(rawBody.toString("utf8"));
  } catch {
    return null;
  }
};
