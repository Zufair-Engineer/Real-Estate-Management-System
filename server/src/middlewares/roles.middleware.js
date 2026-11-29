import ApiError from "../utils/ApiError.js";

const authorizedRoles = (...allowRoles) => {
    return (req , res , next) => {
        if(!req.user){
            throw new ApiError(401 , "Authentication Required");
        }
        const role = req.user.role === "user" ? "buyer" : req.user.role;
        if (role === "agent" && req.user.approvalStatus && req.user.approvalStatus !== "approved") {
            throw new ApiError(403, "Your agent account is not approved");
        }
        if(!allowRoles.includes(role)){
            throw new ApiError(403 , "Forbidden : You don't have permission to access this resource")
        }

        next();
    }
}

export default authorizedRoles;