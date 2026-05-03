import ApiError from "../../common/utils/api-error.js";
import ApiResponse from "../../common/utils/api-response.js";
import * as service from "./auth.service.js"

export const showRegisterPage = (req, res) => {
    try {
        const filePath = service.getRegisterPagePath();
        return res.sendFile(filePath);
    } catch (err) {
        throw ApiError.noContent("Failed to load register page");
    }
}

export const registerController = (req, res) => {
    const result = service.registerService(req.body);
    return ApiResponse.ok(res, 200, "Successfully created", result);
}

export const showAuthenticationPage = async (req, res) => {
    try {
        const { client_id } = req.query;
        const filePath = await service.getAuthenticationPagePath(client_id);
        return res.sendFile(filePath);
    } catch (err) {
        throw ApiError.noContent("Failed to load register page");
    }
}

export const signUpController = (req, res) => {
    try {
        const { client_id } = req.query;
        const { firstName, lastName, email, password } = req.body;
        const result = service.signUpService(client_id, firstName, lastName, email, password);
        return ApiResponse.created(res, 201, result);
    } catch (error) {
        return ApiError.noContent("Failed to load register page");
    }
}

export const showSignInPageController = async (req, res) => {
    try {
        const { client_id } = req.query;
        const filePath = await service.singInPagePath(client_id);
        return res.sendFile(filePath);
    } catch (err) {
        throw ApiError.noContent("Failed to load register page");
    }
}

export const signInController = async (req, res) => {
    try {
        const { client_id } = req.query;
        const { email, password } = req.body;
        const result = await service.signInService(client_id, email, password);

        return ApiResponse.ok(res, 200, "Sign-in successfully", result);
    } catch (error) {
        throw ApiError.noContent("Failed to load register page");
    }
};

export const publicKeyController = async (req, res) => {
    const result = await service.publicKeyService();
    return res.json({ keys: [result] });
}

export const tokenController = async (req, res) => {
    const { code } = req.query;
    const { clientId, clientSecret, redirectUri } = req.body;

    try {
        const { accessToken, refreshToken } = await service.tokenService(code, clientId, clientSecret, redirectUri);
        return ApiResponse.ok(res, 200, "Token generated successfully", { accessToken, refreshToken });

    } catch (error) {
        return ApiError.noContent("Failed to generate token");
    }
}

export const userInfoController = (req, res) => {
    const data = service.userInfoService(req.user);
    return ApiResponse.ok(res, 200, "User info retrieved successfully", data);
}
