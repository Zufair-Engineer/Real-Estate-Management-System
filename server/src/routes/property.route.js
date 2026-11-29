import express from "express"
import protect from "../middlewares/protect.middleware.js"
import authorizedRoles from "../middlewares/roles.middleware.js";
import { createProperty, deleteProperty, getAllProperties, getSingleProperty, updateProperty } from "../controllers/property.controller.js";
import { uploadPropertyImages } from "../middlewares/multer.middleware.js";

const propertyRouter = express.Router();

propertyRouter.post(
    "/create",
    protect,
    authorizedRoles("agent", "admin"),
    uploadPropertyImages,
    createProperty
);

propertyRouter.get('/' , getAllProperties)
propertyRouter.get('/:id' , getSingleProperty);

propertyRouter.put('/:id' , protect , authorizedRoles("agent", "admin"), updateProperty);
propertyRouter.delete('/:id' , protect , authorizedRoles("agent", "admin"), deleteProperty);

export default propertyRouter