import fs from "node:fs";
import jwt from "jsonwebtoken";
import { PUBLIC_KEY } from "../../common/utils/cert.js";
import ApiError from "../../common/utils/api-error.js";

export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return ApiError.Unauthorized("Unauthorized: No token provided");
    }

    const token = authHeader.split(" ")[1];

    if (!token) { return ApiError.Unauthorized("Access token required"); }
    try {
        const publicKey = PUBLIC_KEY.toString();
        const decoded = jwt.verify(token, publicKey, { algorithms: ["RS256"] });
        req.user = decoded;
    } catch (err) {
        return ApiError.Unauthorized("Unauthorized: Invalid token")
    }
    next();
}
