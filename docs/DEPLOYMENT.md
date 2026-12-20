# Deploying with Vercel and Render

The client is deployed as a Vercel project and the API as a Render web service.
Both services can be connected to the same GitHub repository.

## 1. Deploy the client on Vercel

1. Import the same GitHub repository into Vercel.
2. Set the project **Root Directory** to `client`.
3. Use `npm run build` as the build command and `dist` as the output directory.
   Vercel's Vite preset normally detects these settings automatically.
4. Deploy and copy the Vercel site's production origin. The API can be connected
   after the Render service is deployed.

The existing `client/vercel.json` rewrites client-side routes to `index.html`.

## 2. Deploy the API on Render

1. In Render, create a **Blueprint** from the repository. Render will use the
   root `render.yaml` to create the free web service.
2. Set the prompted values in Render's environment settings:
   - `CLIENT_URL`: the exact Vercel production origin, with no trailing slash.
   - `MONGODB_URI`: the MongoDB Atlas connection URI.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
     `CLOUDINARY_API_SECRET`.
   Render generates separate `ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`
   values from the Blueprint configuration.
3. Wait for the service deployment and copy its `https://...onrender.com`
   address.

Keep all secret values in Render's dashboard; do not put them in the repository
or in `render.yaml`.

## 3. Connect the deployments

1. Set Vercel's `VITE_API_URL` to the Render URL followed by `/api/v1`, for
   example `https://real-estate-api.onrender.com/api/v1`, then redeploy the
   client.
2. Confirm MongoDB Atlas allows connections from the Render service. Use a
   dedicated database user with a strong password and the narrowest network
   access practical for the hosting plan.
3. If checkout should be enabled, add `SAFEPAY_API_KEY`,
   `SAFEPAY_SECRET_KEY`, and `SAFEPAY_WEBHOOK_SECRET` in Render. The blueprint
   defaults `SAFEPAY_ENVIRONMENT` to `sandbox`; change it only when configuring
   production Safepay credentials and webhook settings.

The Render free web service may sleep when idle, so its first request after
inactivity can take longer. The frontend remains available while the API wakes.
