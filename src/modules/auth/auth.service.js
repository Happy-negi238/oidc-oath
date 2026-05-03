import path from "node:path";
import jose from "node-jose";
import { randomUUID } from "node:crypto";
import { db } from "../../index.js";
import { registerApp, usersTable } from "./auth.model.js";
import bcrypt from "bcrypt";
import crypto, { hash } from "node:crypto";
import { eq } from "drizzle-orm";
import ApiError from "../../common/utils/api-error.js";
import { PUBLIC_KEY } from "../../common/utils/cert.js";
import { generateTokens } from "../../common/utils/jwt.utils.js";

const SALT_ROUNDS = 10;


//key:short_code, value: [userId, client_id, client_secret]
const authorizationCode = new Map();
const AUTHORIZATION_CODE_TTL_MS = 5 * 60 * 1000

function generateHash(argOne, argTwo) {
    return crypto
        .createHash("sha256")
        .update(argOne + argTwo)
        .digest("hex");

}

const verifyClientId = async (clientId) => {
    if (!clientId) {
        throw new Error("client_id is required");
    }

    const [client] = await db
        .select()
        .from(registerApp)
        .where(eq(registerApp.clientId, clientId))
        .limit(1);

    if (!client) {
        return ApiError.Unauthorized("Client id does not exit");
    }

    return client;
};

const buildRedirectUrl = (redirectUri, code) => {
    const redirectUrl = new URL(redirectUri);
    redirectUrl.searchParams.set("code", code);

    return redirectUrl.toString();
};

function createAuthorizationCode({ userId, clientId, redirectUri }) {
    const code = randomUUID();

    authorizationCode.set(code, {
        clientId,
        expiresAt: Date.now() + AUTHORIZATION_CODE_TTL_MS,
        redirectUri,
        userId
    });

    return {
        clientId,
        code,
        expiresIn: Math.floor(AUTHORIZATION_CODE_TTL_MS / 1000),
        redirectTo: buildRedirectUrl(redirectUri, code),
        redirectUri,
    };
};

export const getRegisterPagePath = () => {
    return path.join(process.cwd(), "public", "registerApp.html");
}

export const registerService = async ({ name, applicationUrl, email, redirectUri }) => {

    const [data] = await db.select().from(registerApp).where(eq(registerApp.applicationUrl, applicationUrl)).limit(1);
    if (data) throw ApiError.conflict("App already registered");

    const clientId = generateHash(applicationUrl, Date.now());

    const rawClientSecret = crypto.randomBytes(32).toString("hex");
    const hashedClientSecret = await bcrypt.hash(rawClientSecret, SALT_ROUNDS);

    await db.insert(registerApp).values({
        name,
        applicationUrl,
        email,
        redirectUri,
        clientId,
        clientSecret: hashedClientSecret
    });

    return {
        client_id: clientId,
        client_secret: rawClientSecret
    };
}

export const getAuthenticationPagePath = async (clientId) => {
    const result = await verifyClientId(clientId);

    if (!result) return path.join(process.cwd(), "public", "notFound.html");
    return path.join(process.cwd(), "public", "signUp.html");
}

export const signUpService = async (clientId, firstName, lastName, email, password) => {
    const client = await verifyClientId(clientId);

    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (user) return ApiError.conflict("User has already created account with this email");

    const hashPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const data = await db.insert(usersTable).values({
        firstName,
        lastName,
        email,
        password: hashPassword
    }).returning();

    if (!data || data.length === 0) {
        throw ApiError.conflict("Failed to create user account");
    }

    return "successfully Created";
};

export const singInPagePath = async (clientId) => {
    const result = await verifyClientId(clientId);

    if (!result) {
        return path.join(process.cwd(), "public", "notFound.html");
    }
    return path.join(process.cwd(), "public", "signIn.html");
}

export const signInService = async (clientId, email, password) => {
    const client = await verifyClientId(clientId);

    const [user] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email))
        .limit(1);

    if (!user) {
        throw ApiError.conflict("Account does not exist with this email");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        throw ApiError.badRequest("Email and password are incorrect");
    }

    return createAuthorizationCode({
        userId: user.id,
        clientId: client.clientId,
        redirectUri: client.redirectUri,
    });
}

export const publicKeyService = async () => {
    const key = await jose.JWK.asKey(PUBLIC_KEY, "pem");
    return key.toJSON();
}

export const tokenService = async (code, clientId, clientSecret, redirectUri) => {
    const authData = authorizationCode.get(code);

    if (!authData) {
        throw ApiError.Unauthorized("Invalid authorization code");
    }

    if (authData.expiresAt < Date.now()) {
        authorizationCode.delete(code);
        throw ApiError.Unauthorized("Authorization code has expired");
    }

    if (authData.clientId !== clientId || authData.redirectUri !== redirectUri) {
        throw ApiError.Unauthorized("Invalid client credentials");
    }

    const [clientData] = await db.select().from(registerApp).where(eq(registerApp.clientId, clientId)).limit(1);
    if (!clientData) {
        throw ApiError.Unauthorized("Client not found");
    }

    if(clientData.clientSecret !== clientSecret) {
        throw ApiError.Unauthorized("Invalid client credentials");
    }

    return generateTokens(authData.userId);
}

export const userInfoService = (user) => {
    return {
        id: user.sub,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
    };
}
