import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    currency: {
      type: String,
      enum: ["PKR"],
      default: "PKR",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "cancelled", "review_required"],
      default: "pending",
      required: true,
    },
    provider: {
      type: String,
      enum: ["safepay"],
      default: "safepay",
      required: true,
    },
    trackerToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    expiresAt: Date,
    paidAt: Date,
    lastPaymentError: String,
  },
  { timestamps: true }
);

purchaseSchema.index({ buyer: 1, createdAt: -1 });
purchaseSchema.index({ property: 1, status: 1 });

const Purchase = mongoose.model("Purchase", purchaseSchema);

export default Purchase;
