import Property from "../models/property.model.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js"
import cloudinary from "../config/cloudinary.config.js";
import { Readable } from "stream";
import mongoose from "mongoose";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidPropertyId = (id) => mongoose.Types.ObjectId.isValid(id);

const uploadPropertyImage = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "real-estate/properties",
                resource_type: "image",
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        Readable.from([buffer]).pipe(stream);
    });
};

/**
 * - Create Property Controller
 * - POST /api/v1/property/create
 */

const createProperty = asyncHandler(async (req , res) => {
    let {
        title,
        description,
        propertyType,
        purpose,
        price,
        location,
        areaSize,
        bedrooms,
        bathrooms,
    } = req.body;

    if (typeof location === "string") {
        try {
            location = JSON.parse(location);
        } catch {
            throw new ApiError(400, "Location must be a valid JSON object");
        }
    }

    if (typeof areaSize === "string") {
        try {
            areaSize = JSON.parse(areaSize);
        } catch {
            throw new ApiError(400, "Area size must be a valid JSON object");
        }
    }

    // 1. Validate Required Fields
    if(!title?.trim() || !description?.trim() || !propertyType || !purpose || price === undefined || price === null || price === "" || !location?.city?.trim() || !location?.area?.trim() || !location?.address?.trim() || areaSize?.value === undefined || areaSize?.value === null || areaSize?.value === "" || !areaSize?.unit){
        throw new ApiError(400 , "All Required Fields Must be Provided")
    }

    // 2. validate Price
    if(Number(price) <= 0 || !Number.isFinite(Number(price))){
        throw new ApiError(400 , "Price must be greater than zero")
    }

    // 3. Validate property Type
    const allowedTypes = [
        "house",
        "apartment",
        "plot",
        "commercial"
    ];

    const normalizedPropertyType = String(propertyType).toLowerCase();

    if(!allowedTypes.includes(normalizedPropertyType)){
        throw new ApiError(400 , "Invalid Property type")
    }

    // 4. Validate Purpose
    const allowedPurposes = ["sale" , "rent"];

    const normalizedPurpose = String(purpose).toLowerCase();

    if(!allowedPurposes.includes(normalizedPurpose)){
        throw new ApiError(400 , "Invalid Property Purpose")
    }

    const numericPrice = Number(price);
    const numericArea = Number(areaSize.value);

    if (!Number.isFinite(numericArea) || numericArea <= 0) {
        throw new ApiError(400, "Area size must be greater than zero");
    }

    // 5. Upload valid images to Cloudinary
    const uploadedImages = [];
    let property;

    try {
        for (const file of req.files || []) {
            const uploaded = await uploadPropertyImage(file.buffer);
            uploadedImages.push({
                url: uploaded.secure_url,
                publicId: uploaded.public_id,
            });
        }

        // 6. Create Property
        property = await Property.create({
            title: title.trim(),
            description: description.trim(),
            propertyType: normalizedPropertyType,
            purpose: normalizedPurpose,
            price: numericPrice,
            location: {
                city: location.city.trim(),
                area: location.area.trim(),
                address: location.address.trim(),
            },
            areaSize: {
                value: numericArea,
                unit: areaSize.unit,
            },
            bedrooms,
            bathrooms,
            images: uploadedImages,
            owner: req.user._id,
        });
    } catch (error) {
        await Promise.all(
            uploadedImages.map((image) =>
                cloudinary.uploader.destroy(image.publicId).catch(() => {})
            )
        );
        throw error;
    }

    // 7. send Response 
    return res.status(201).json(
        new ApiResponse(201 , property , "Property Created Successfully")
    )
})

/**
 * - Get All Property Controller
 * - GET /api/v1/property/
 */
const getAllProperties = asyncHandler(async (req , res) => {
    const {
    page = 1,
    limit = 10,
    search,
    propertyType,
    purpose,
    city,
    minPrice,
    maxPrice,
    sort = "newest",
    status,
  } = req.query;

  // 1. Build filter query
  const filter = {};

  if (status !== undefined) {
    const normalizedStatus = String(status).toLowerCase();
    if (!["available", "sold", "rented"].includes(normalizedStatus)) {
      throw new ApiError(400, "Invalid property status");
    }
    filter.status = normalizedStatus;
  }

  // 2. Search by title or description
  if (search) {
    const searchTerm = escapeRegex(String(search));
    filter.$or = [
      { title: { $regex: searchTerm, $options: "i" } },
      { description: { $regex: searchTerm, $options: "i" } },
    ];
  }

  // 3. Filter by property type
  if (propertyType) {
    filter.propertyType = String(propertyType).toLowerCase();
  }

  // 4. Filter by purpose
  if (purpose) {
    filter.purpose = String(purpose).toLowerCase();
  }

  // 5. Filter by city
  if (city) {
    filter["location.city"] = {
      $regex: escapeRegex(String(city)),
      $options: "i",
    };
  }

  // 6. Filter by price range
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      const minimum = Number(minPrice);
      if (!Number.isFinite(minimum) || minimum < 0) {
        throw new ApiError(400, "Minimum price must be a non-negative number");
      }
      filter.price.$gte = minimum;
    }

    if (maxPrice !== undefined) {
      const maximum = Number(maxPrice);
      if (!Number.isFinite(maximum) || maximum < 0) {
        throw new ApiError(400, "Maximum price must be a non-negative number");
      }
      filter.price.$lte = maximum;
    }

    if (
      filter.price.$gte !== undefined &&
      filter.price.$lte !== undefined &&
      filter.price.$gte > filter.price.$lte
    ) {
      throw new ApiError(400, "Minimum price cannot exceed maximum price");
    }
  }

  // 7. Sorting
  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    priceLowToHigh: { price: 1 },
    priceHighToLow: { price: -1 },
  };

  const sortBy = sortOptions[sort] || sortOptions.newest;

  // 8. Pagination
  const pageNumber = Math.max(1, Math.floor(Number(page) || 1));
  const limitNumber = Math.min(
    50,
    Math.max(1, Math.floor(Number(limit) || 10))
  );

  const skip = (pageNumber - 1) * limitNumber;

  // 9. Fetch properties and total count
  const [properties, totalProperties] = await Promise.all([
    Property.find(filter)
      .populate("owner", "fullName email")
      .sort(sortBy)
      .skip(skip)
      .limit(limitNumber)
      .lean(),

    Property.countDocuments(filter),
  ]);

  // 10. Calculate pagination
  const totalPages = Math.ceil(
    totalProperties / limitNumber
  );

  // 11. Send response
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        properties,
        pagination: {
          currentPage: pageNumber,
          limit: limitNumber,
          totalProperties,
          totalPages,
          hasNextPage: pageNumber < totalPages,
          hasPreviousPage: pageNumber > 1,
        },
      },
      "Properties fetched successfully"
    )
  );
})

/**
 * - Get Single Property controller
 * - GET /api/v1/property/:id
 */


const getSingleProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // 1. Validate MongoDB ID
  if (!isValidPropertyId(id)) {
    throw new ApiError(404, "Property not found");
  }

  // 2. Find property
  const query = req.query?.trackView === "true"
    ? Property.findOneAndUpdate(
      { _id: id },
      { $inc: { views: 1 } },
      { new: true }
    )
    : Property.findById(id);
  const property = await query
    .populate("owner", "fullName email")
    .lean();

  // 3. Check property existence
  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  // 4. Send response
  return res.status(200).json(
    new ApiResponse(
      200,
      property,
      "Property fetched successfully"
    )
  );
});

/**
 * - Update Property Controller
 * - PUT /api/v1/property/:id
 */


const updateProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // 1. Validate Property ID
  if (!isValidPropertyId(id)) {
    throw new ApiError(404, "Property not found");
  }

  // 2. Find Property
  const property = await Property.findById(id);

  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  // 3. Check Ownership or Admin Permission
  const isOwner = property.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(
      403,
      "You are not authorized to update this property"
    );
  }

  // 4. Allowed fields
  const allowedFields = [
    "title",
    "description",
    "propertyType",
    "purpose",
    "price",
    "location",
    "areaSize",
    "bedrooms",
    "bathrooms",
    "status",
  ];

  // 5. Update only allowed fields
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      property[field] = req.body[field];
    }
  }

  // 6. Save and validate
  await property.save();

  // 7. Send Response
  return res.status(200).json(
    new ApiResponse(
      200,
      property,
      "Property updated successfully"
    )
  );
});

/**
 * - Delete Property Controller
 * - DELETE /api/v1/property/:id
 */


const deleteProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // 1. Validate Property ID
  if (!isValidPropertyId(id)) {
    throw new ApiError(404, "Property not found");
  }

  // 2. Find Property
  const property = await Property.findById(id);

  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  // 3. Check Owner or Admin
  const isOwner = property.owner.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(
      403,
      "You are not authorized to delete this property"
    );
  }

  // 4. Delete Property
  await property.deleteOne();

  // 5. Send Response
  return res.status(200).json(
    new ApiResponse(
      200,
      null,
      "Property deleted successfully"
    )
  );
});





export {
    createProperty,
    getAllProperties,
    getSingleProperty,
    updateProperty,
    deleteProperty
}