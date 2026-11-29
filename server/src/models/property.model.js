
import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Property title is required"],
      trim: true,
      minlength: 5,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Property description is required"],
      trim: true,
      minlength: 20,
    },

    propertyType: {
      type: String,
      required: true,
      enum: ["house", "apartment", "plot", "commercial"],
    },

    purpose: {
      type: String,
      required: true,
      enum: ["sale", "rent"],
    },

    price: {
      type: Number,
      required: true,
      min: [1, "Price must be greater than zero"],
    },

    location: {
      city: {
        type: String,
        required: true,
        trim: true,
      },
      area: {
        type: String,
        required: true,
        trim: true,
      },
      address: {
        type: String,
        required: true,
        trim: true,
      },
    },

    areaSize: {
      value: {
        type: Number,
        required: true,
        min: 1,
      },
      unit: {
        type: String,
        enum: ["marla", "kanal", "sqft", "sqm"],
        required: true,
      },
    },

    bedrooms: {
      type: Number,
      default: 0,
      min: 0,
    },

    bathrooms: {
      type: Number,
      default: 0,
      min: 0,
    },

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
      },
    ],

    status: {
      type: String,
      enum: ["available", "sold", "rented"],
      default: "available",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reservation: {
      purchase: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Purchase",
        select: false,
      },
      expiresAt: {
        type: Date,
        select: false,
      },
    },

    purchasedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for property searching and filtering
propertySchema.index({ "location.city": 1 });
propertySchema.index({ propertyType: 1, purpose: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ owner: 1 });

const Property = mongoose.model("Property", propertySchema);

export default Property;
