<div align="center">

# Media uploads

### Avatar and property images

![Uploads](https://img.shields.io/badge/Uploads-Multer-4B9E4B?style=for-the-badge)
![Storage](https://img.shields.io/badge/Storage-Cloudinary-3448C5?style=for-the-badge)
![Validation](https://img.shields.io/badge/Limit-2_MB_per_image-F59E0B?style=for-the-badge)

> Uploads are validated by Multer, held in memory, and sent to Cloudinary by the relevant controller.

</div>

---

## Contents

- [Upload pipeline](#upload-pipeline)
- [Upload rules](#upload-rules)
- [Cloudinary configuration](#cloudinary-configuration)
- [Errors and limitations](#errors-and-limitations)
- [Tests](#tests)

## Upload pipeline

```mermaid
flowchart LR
    Request[Multipart form request] --> Multer[Multer memory storage]
    Multer --> Check{MIME type, count, size valid?}
    Check -->|No| Error[Return 400 validation error]
    Check -->|Yes| Buffer[Expose file buffer to controller]
    Buffer --> Cloudinary[Upload image to Cloudinary]
    Cloudinary --> Persist[Save URL and public ID with record]
    Persist --> Response[Return API response]
```

## Upload rules

| Use | Multipart field | Count | Per-file size | Allowed declared MIME types |
|---|---|---:|---:|---|
| User avatar registration/update | `avatar` | 1 | 2 MB | JPEG, PNG, WebP |
| Property listing images | `images` | Up to 10 | 2 MB | JPEG, PNG, WebP |

Multer uses memory storage, so the controller receives the uploaded file
buffer as `req.file.buffer` or `req.files[*].buffer`. Avatar files are stored
under `real-estate/avatars`; property images use
`real-estate/properties`.

## Cloudinary configuration

The Cloudinary client requires `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`,
and `CLOUDINARY_API_SECRET`. Missing values cause configuration to fail
explicitly. Uploaded URLs use secure HTTPS delivery.

Property creation attempts to remove newly uploaded Cloudinary images if
persisting the property fails. Registration similarly attempts to remove an
uploaded avatar if account creation fails. These cleanup calls are best-effort.

## Errors and limitations

Multer errors are converted into API errors before the shared error middleware:

| Upload problem | Response |
|---|---|
| Unsupported MIME type | `400` with accepted image types |
| File exceeds 2 MB | `400` size-limit message |
| More than 10 property images | `400` count-limit message |
| Unexpected multipart field | `400` unexpected-field message |

The filter checks the file's declared MIME type; it does not inspect the
actual file signature. Treat it as basic input validation, not proof that the
file contents are safe. Uploads are buffered in memory, so request-size limits
and deployment memory should be considered when configuring a production
service.

## Tests

Run `npm test` from `server`. Upload-related checks are included in
`src/tests/multer.avatar.test.js` and `src/tests/property.create.test.js`.

### Main files

| File | Responsibility |
|---|---|
| [`multer.middleware.js`](../middlewares/multer.middleware.js) | Upload filtering, limits, and upload error conversion |
| [`cloudinary.config.js`](../config/cloudinary.config.js) | Cloudinary credentials and secure configuration |
| [`auth.controller.js`](../controllers/auth.controller.js) | Avatar upload and user-profile persistence |
| [`property.controller.js`](../controllers/property.controller.js) | Property image upload and persistence |
