import express from "express"
import protect from "../middlewares/protect.middleware.js"
import { createProperty, deleteProperty, getAllProperties, getSingleProperty, updateProperty } from "../controllers/property.controller.js";
import { uploadPropertyImages } from "../middlewares/multer.middleware.js";

const propertyRouter = express.Router();

propertyRouter.post(
    "/create",
    protect,
    uploadPropertyImages,
    createProperty
);

propertyRouter.get('/' , getAllProperties)
propertyRouter.get('/:id' , getSingleProperty);

propertyRouter.put('/:id' , protect , updateProperty);
propertyRouter.delete('/:id' , protect , deleteProperty);

export default propertyRouter