import fs from "node:fs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../../index.js";
import path from "node:path";
import { usersTable } from "../../modules/auth/auth.model.js";
import ApiResponse from "./api-response.js";
import ApiError from "./api-error.js";
import { PRIVATE_KEY } from "./cert.js";

// const privateKeyPath = path.resolve(process.cwd(), "src/common/utils/cert/private.key");

// const getPrivateKey = () => {
//     if (PRIVATE_KEY) return PRIVATE_KEY;

//     try {
//         PRIVATE_KEY = fs.readFileSync(privateKeyPath, "utf8");
//         return PRIVATE_KEY;
//     } catch {
//         throw ApiError.noContent("Private key is not defined");
//     }
// };


export const generateTokens = async (userId) => {
    try {
        const [user] = await db
            .select()
            .from(usersTable)
            .where(eq(usersTable.id, userId))
            .limit(1);

        if (!user) {
            return ApiError.Unauthorized("User not found");
        }

        const privateKey = PRIVATE_KEY.toString();

        const accessExpiry = process.env.ACCESS_TOKEN_EXPIRY || "15m";
        const refreshExpiry = process.env.REFRESH_TOKEN_EXPIRY || "7d";

        const accessToken = jwt.sign(
            {
                sub: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                type: "access"
            },
            privateKey,
            {
                algorithm: "RS256",
                expiresIn: accessExpiry,
                issuer: "your-auth-server",
                audience: "your-client"
            }
        );

        const refreshToken = jwt.sign(
            {
                sub: user.id,
                type: "refresh"
            },
            privateKey,
            {
                algorithm: "RS256",
                expiresIn: refreshExpiry,
                issuer: "your-auth-server"
            }
        );

        await db
            .update(usersTable)
            .set({ refreshToken })
            .where(eq(usersTable.id, userId));

        return {
            accessToken,
            refreshToken,
            accessTokenExpiresIn: accessExpiry,
            refreshTokenExpiresIn: refreshExpiry
        };

    } catch (error) {
        console.error("TOKEN ERROR:", error);
        return ApiError.noContent("Something went wrong while generating tokens")
    }
};
