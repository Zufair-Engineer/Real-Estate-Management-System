# 🏠 Property Management

<div align="center">

### A simple guide to creating, browsing, updating, and deleting properties

![API](https://img.shields.io/badge/API-Express-4B9E4B?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Images](https://img.shields.io/badge/Images-Cloudinary-3448C5?style=for-the-badge)
![Tests](https://img.shields.io/badge/Tests-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

> This document explains the property management API in straightforward language: what each endpoint does, what information it expects, who can use it, and how its behavior is tested.

</div>

---

## 📌 Contents

- [At a glance](#-at-a-glance)
- [How the system works](#-how-the-system-works)
- [Business rules](#-business-rules)
- [Endpoints](#-endpoints)
- [Create a property](#-create-a-property)
- [Browse properties](#-browse-properties)
- [View one property](#-view-one-property)
- [Update a property](#-update-a-property)
- [Delete a property](#-delete-a-property)
- [Property data model](#-property-data-model)
- [Image uploads](#-image-uploads)
- [Responses and errors](#-responses-and-errors)
- [Testing](#-testing)
- [Current limitations and next steps](#-current-limitations-and-next-steps)

---

## 🌟 At a glance

The Property Management API is responsible for:

| Action | Simple explanation |
|---|---|
| **Create** | A signed-in user submits property details and optional images. |
| **Browse** | Anyone can search and filter properties that are available. |
| **View** | Anyone can view details for one available property. |
| **Update** | The property's owner or an admin can change its allowed details. |
| **Delete** | The property's owner or an admin can remove it. |

### Main files

| File | What it does |
|---|---|
| [`property.route.js`](../routes/property.route.js) | Connects HTTP URLs to authentication, image upload, and controller logic. |
| [`property.controller.js`](../controllers/property.controller.js) | Validates requests and performs property operations. |
| [`property.model.js`](../models/property.model.js) | Defines the property fields and MongoDB validation rules. |
| [`multer.middleware.js`](../middlewares/multer.middleware.js) | Checks uploaded image files and enforces upload limits. |
| [`property.create.test.js`](../tests/property.create.test.js) | Tests property creation, routing, and image uploads. |
| [`property.getAllProperties.test.js`](../tests/property.getAllProperties.test.js) | Tests public listing, search, filters, and pagination. |
| [`property.getSingleProperty.test.js`](../tests/property.getSingleProperty.test.js) | Tests public detail lookup and unavailable properties. |
| [`property.updateproperty.test.js`](../tests/property.updateproperty.test.js) | Tests property updates and authorization. |
| [`property.deleteProperty.test.js`](../tests/property.deleteProperty.test.js) | Tests property deletion and authorization. |

---

## 🧭 How the system works

The property routes are mounted under `/api/v1/property`.

```mermaid
flowchart TD
    A[Client request] --> B{Which action?}
    B -->|Create| C[Check login]
    C --> D[Validate uploaded images]
    D --> E[Create controller]
    E --> F[Upload images to Cloudinary]
    F --> G[Save property with logged-in user's ID]
    B -->|Browse or view| H[Public read controller]
    H --> I[Return available properties]
    B -->|Update or delete| J[Check login]
    J --> K[Find property]
    K --> L{Owner or admin?}
    L -->|Yes| M[Update or delete]
    L -->|No| N[Return 403 Forbidden]

    classDef public fill:#dbeafe,stroke:#2563eb,color:#172554
    classDef auth fill:#fef3c7,stroke:#d97706,color:#451a03
    classDef success fill:#dcfce7,stroke:#16a34a,color:#052e16
    classDef denied fill:#fee2e2,stroke:#dc2626,color:#450a0a
    class A,B,H,I public
    class C,D,J,K,L auth
    class E,F,G,M success
    class N denied
```

### Access summary

| Operation | Login required? | Who may perform it? |
|---|---:|---|
| Create | ✅ | Any authenticated user |
| Browse | ❌ | Public |
| View one | ❌ | Public; only available properties are shown |
| Update | ✅ | Property owner or admin |
| Delete | ✅ | Property owner or admin |

The route middleware checks that write requests are authenticated. The controller checks ownership for updates and deletes. The back-end remains the authority for these decisions.

---

## 📏 Business rules

| Rule | How it is handled |
|---|---|
| Only authenticated users can create properties. | `protect` middleware runs before the create controller. |
| Every property belongs to its creator. | The controller sets `owner` from `req.user._id`, not from the request body. |
| Users can update or delete only their own properties. | Controllers compare the property's owner with the authenticated user. |
| Admin can manage all properties. | The update and delete controllers allow the `admin` role to bypass owner matching. |
| Required property details must be present. | The create controller validates title, description, type, purpose, price, location, and area size. |
| Price must be greater than zero. | The create controller rejects zero, negative, and non-numeric prices. The schema also has a minimum. |
| Invalid or missing property IDs return 404. | Detail, update, and delete controllers return `404 Property not found`. |
| Unavailable properties are excluded from public reads. | List and detail controllers only expose properties with `status: "available"`. |
| Only accepted image types are uploaded. | Multer accepts JPEG, PNG, and WebP MIME types and applies file-count and size limits. |

---

## 🔗 Endpoints

| Method | URL | Login | Purpose |
|---|---|---:|---|
| `POST` | `/api/v1/property/create` | ✅ | Create a property; accepts optional images |
| `GET` | `/api/v1/property` | ❌ | Browse available properties |
| `GET` | `/api/v1/property/:id` | ❌ | View one available property |
| `PUT` | `/api/v1/property/:id` | ✅ | Update an owned property or any property as admin |
| `DELETE` | `/api/v1/property/:id` | ✅ | Delete an owned property or any property as admin |

### Base URL example

For a local server listening on port `4000`:

```text
http://localhost:4000/api/v1/property
```

---

## ➕ Create a property

### Request

```http
POST /api/v1/property/create
```

The request must include the same authenticated session cookie used by the rest of the server.

Send ordinary property data as JSON. If images are included, send the request as `multipart/form-data`; attach image files using the field name **`images`**. For multipart requests, `location` and `areaSize` may be sent as JSON strings.

### Example JSON body

```json
{
  "title": "Modern Family House",
  "description": "A spacious home close to schools, parks, and shops.",
  "propertyType": "house",
  "purpose": "sale",
  "price": 250000,
  "location": {
    "city": "Lahore",
    "area": "DHA",
    "address": "Main Street"
  },
  "areaSize": {
    "value": 10,
    "unit": "marla"
  },
  "bedrooms": 4,
  "bathrooms": 3
}
```

### Required fields

| Field | Requirement | Example |
|---|---|---|
| `title` | Required; cannot be blank | `"Modern Family House"` |
| `description` | Required; cannot be blank | `"A spacious home..."` |
| `propertyType` | `house`, `apartment`, `plot`, or `commercial` | `"house"` |
| `purpose` | `sale` or `rent` | `"sale"` |
| `price` | Must be a number greater than zero | `250000` |
| `location.city` | Required | `"Lahore"` |
| `location.area` | Required | `"DHA"` |
| `location.address` | Required | `"Main Street"` |
| `areaSize.value` | Must be a number greater than zero | `10` |
| `areaSize.unit` | `marla`, `kanal`, `sqft`, or `sqm` | `"marla"` |

`bedrooms` and `bathrooms` are optional; the model defaults them to `0`.

### What happens after submission?

1. The server verifies that the request has an authenticated user.
2. Multer checks the uploaded files, if any.
3. The controller validates property details.
4. Images are uploaded to Cloudinary.
5. The property is saved with the authenticated user's ID as its owner.
6. The server returns `201 Created`.

If saving the property fails after images have uploaded, the controller attempts to remove those newly uploaded images from Cloudinary.

---

## 🔎 Browse properties

### Request

```http
GET /api/v1/property
```

This endpoint is public and returns only properties whose status is `available`.

### Query parameters

| Parameter | Meaning | Example |
|---|---|---|
| `page` | Page number; defaults to `1` | `?page=2` |
| `limit` | Items per page; defaults to `10`, maximum `50` | `?limit=20` |
| `search` | Searches title and description | `?search=family` |
| `propertyType` | Filters by type | `?propertyType=house` |
| `purpose` | Filters by sale or rent | `?purpose=rent` |
| `city` | Case-insensitive city filter | `?city=Lahore` |
| `minPrice` | Minimum price, inclusive | `?minPrice=100000` |
| `maxPrice` | Maximum price, inclusive | `?maxPrice=500000` |
| `sort` | Sort order | `?sort=priceLowToHigh` |

Available sort values:

| Value | Sort order |
|---|---|
| `newest` | Newest properties first (default) |
| `oldest` | Oldest properties first |
| `priceLowToHigh` | Lowest price first |
| `priceHighToLow` | Highest price first |

### Combined example

```text
GET /api/v1/property?city=Lahore&purpose=sale&minPrice=100000&maxPrice=500000&page=1&limit=10&sort=priceLowToHigh
```

### Example response data

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Properties fetched successfully",
  "data": {
    "properties": [],
    "pagination": {
      "currentPage": 1,
      "limit": 10,
      "totalProperties": 0,
      "totalPages": 0,
      "hasNextPage": false,
      "hasPreviousPage": false
    }
  }
}
```

Search input is treated as literal text rather than a regular-expression pattern. Invalid price values and a minimum price above the maximum are rejected with `400 Bad Request`.

---

## 👁️ View one property

### Request

```http
GET /api/v1/property/:id
```

Example:

```text
GET /api/v1/property/507f1f77bcf86cd799439011
```

The endpoint returns a property only if it exists and has `status: "available"`. The owner details included in the response are limited to `fullName` and `email`.

| Situation | Result |
|---|---|
| Valid ID and available property | `200 OK` with property data |
| Invalid ID | `404 Not Found` |
| No property matches the ID | `404 Not Found` |
| Property is sold or rented | `404 Not Found` |

---

## ✏️ Update a property

### Request

```http
PUT /api/v1/property/:id
```

The request must be authenticated. The property's owner or an admin may update it.

### Fields the controller permits

`title`, `description`, `propertyType`, `purpose`, `price`, `location`, `areaSize`, `bedrooms`, `bathrooms`, and `status`.

Fields such as `owner` and `images` are not accepted as update fields by this controller. This prevents a caller from transferring ownership through the update body.

### Example body

```json
{
  "price": 275000,
  "status": "available"
}
```

The controller loads the property, checks the owner/admin rule, applies only the allowed fields, and saves through the Mongoose model. Model validation errors are passed to the server's error middleware.

| Situation | Result |
|---|---|
| Owner updates the property | `200 OK` |
| Admin updates another user's property | `200 OK` |
| Different non-admin user attempts update | `403 Forbidden` |
| Invalid or missing property ID | `404 Not Found` |

---

## 🗑️ Delete a property

### Request

```http
DELETE /api/v1/property/:id
```

The request must be authenticated. Only the property's owner or an admin may delete it.

The current implementation performs a database deletion using `deleteOne()`. A successful deletion returns `200 OK` with `data: null`.

| Situation | Result |
|---|---|
| Owner deletes the property | `200 OK` |
| Admin deletes another user's property | `200 OK` |
| Different non-admin user attempts deletion | `403 Forbidden` |
| Invalid or missing property ID | `404 Not Found` |

---

## 🧱 Property data model

| Field | Type | Rules and defaults |
|---|---|---|
| `title` | String | Required, trimmed, 5–100 characters |
| `description` | String | Required, trimmed, at least 20 characters |
| `propertyType` | String | Required: `house`, `apartment`, `plot`, `commercial` |
| `purpose` | String | Required: `sale`, `rent` |
| `price` | Number | Required; minimum `1` |
| `location.city` | String | Required, trimmed |
| `location.area` | String | Required, trimmed |
| `location.address` | String | Required, trimmed |
| `areaSize.value` | Number | Required; minimum `1` |
| `areaSize.unit` | String | Required: `marla`, `kanal`, `sqft`, `sqm` |
| `bedrooms` | Number | Defaults to `0`; minimum `0` |
| `bathrooms` | Number | Defaults to `0`; minimum `0` |
| `images` | Array | Each image stores a Cloudinary URL and public ID |
| `status` | String | `available`, `sold`, or `rented`; defaults to `available` |
| `owner` | ObjectId | Required reference to the creating user |
| `createdAt`, `updatedAt` | Date | Added automatically by Mongoose timestamps |

---

## 🖼️ Image uploads

Property images are sent under the multipart field name `images`.

| Upload rule | Current behavior |
|---|---|
| Accepted MIME types | `image/jpeg`, `image/png`, `image/webp` |
| Maximum number of images | 10 per request |
| Maximum size per image | 2 MB |
| Storage destination | Cloudinary folder `real-estate/properties` |
| Database image fields | `url` and `publicId` |
| Images required? | No; property creation can proceed without images |

> **Note:** Multer checks the file's declared MIME type. This is useful validation, but it does not inspect the actual file contents. For stronger protection, validate image signatures and consider image processing before storing uploads.

---

## 📬 Responses and errors

Successful responses use a consistent envelope:

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

Errors are handled by the shared error middleware and generally return:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "A helpful error message",
  "errors": []
}
```

| Status | Meaning | Example |
|---:|---|---|
| `201` | Created | Property was added |
| `200` | Success | Properties listed or record updated/deleted |
| `400` | Invalid request | Invalid price, property data, or image upload |
| `401` | Authentication required | Missing or invalid session |
| `403` | Not allowed | User is not the owner and is not an admin |
| `404` | Not found or not publicly available | Unknown ID or sold/rented property detail |
| `500` | Server error | Unexpected database or service failure |

---

## 🧪 Testing

The server test command uses Vitest:

```powershell
cd server
npm test
```

The property test files mock database and Cloudinary operations so tests can run without a live MongoDB database or Cloudinary account.

### Test files and coverage

| Test file | What it checks |
|---|---|
| `property.create.test.js` | Required fields, positive price, valid type, authenticated owner assignment, Cloudinary cleanup, route registration, image type/size/count limits |
| `property.getAllProperties.test.js` | Listing filters, search escaping, sorting, page metadata, page-size limits, invalid price ranges, database errors |
| `property.getSingleProperty.test.js` | Available property response, owner population, invalid/missing IDs, sold and rented properties hidden from public detail |
| `property.updateproperty.test.js` | Owner and admin updates, allowed fields, invalid/missing IDs, forbidden updates, model errors |
| `property.deleteProperty.test.js` | Owner and admin deletion, invalid/missing IDs, forbidden deletion, database errors |

### Important scenarios covered

✅ Public requests cannot see sold or rented properties.  
✅ Update and delete requests are limited to the owner or admin.  
✅ The request body cannot change property ownership.  
✅ Search and price filters are handled safely.  
✅ Invalid property IDs return not found.  
✅ Image count, file size, and accepted MIME types are checked.

---

## 🚧 Current limitations and next steps

These are observations about the current implementation, not features that are already active:

1. **Property images are not managed during update or delete.** The update controller does not replace or remove images, and deleting a property does not currently delete its Cloudinary assets. This may leave unused images in Cloudinary.
2. **Image MIME type is trusted.** Checking the declared MIME type alone does not prove that the file contents are a valid image.
3. **Listing filters for `propertyType` and `purpose` are normalized to lowercase but are not rejected when they contain unsupported values.** Such values generally produce an empty result.
4. **Database deletion is permanent.** The current delete operation is not a soft delete; once removed, the property document is gone.
5. **Authorization belongs on the server.** Hiding buttons in a front-end interface must never replace these server-side checks.

---

<div align="center">

### 🏡 Clear listings. Protected ownership. Predictable property management.

This guide describes the current property API and its automated tests.

</div>