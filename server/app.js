import cors from "cors";
import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./src/routes/auth.route.js";
import errorMiddleware from "./src/middlewares/error.middleware.js";
import { handleMulterError } from "./src/middlewares/multer.middleware.js";
import propertyRouter from "./src/routes/property.route.js";
import purchaseRouter from "./src/routes/purchase.route.js";
import adminRouter from "./src/routes/admin.route.js";
import { handleSafepayWebhook } from "./src/controllers/purchase.controller.js";
import getClientUrl from "./src/config/clientUrl.js";
import connectDB from "./src/config/db.js";

const app = express();
app.use(cors({
    origin: getClientUrl(),
    credentials: true
}))

app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

app.post(
    "/api/v1/purchases/safepay/webhook",
    express.raw({ type: "application/json" }),
    handleSafepayWebhook
);

app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use(cookieParser());

app.use('/api/v1/auth',authRouter);
app.use('/api/v1/property' , propertyRouter);
app.use('/api/v1/purchases', purchaseRouter);
app.use('/api/v1/admin', adminRouter);

app.use(handleMulterError);
app.use(errorMiddleware)

export default app;