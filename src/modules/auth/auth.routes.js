import express from "express";
import path from 'node:path';
import * as controller from "./auth.controller.js"
import validate from "../../common/middleware/validate.middleware.js";
import RegisterDto from "./dto/register.dto.js";
import SignUpDto from "./dto/signUp.dto.js";
import SignInDto from "./dto/signIn.dto.js";
import { verifyToken } from "./auth.middleware.js";

const router = express.Router();

const ISSUER = `http://localhost:8000`;

router.get("/.well-known/openid-configuration", (req, res) => {
    return res.json({
        issuer: `${ISSUER}`,
        authorization_endpoint: `${ISSUER}/o/auth`,
        token_endpoint: `${ISSUER}/token`,
        userinfo_endpoint: `${ISSUER}/userinfo`,
        jwks_uri: `${ISSUER}/cert`,
    })
})

router.get("/", controller.showRegisterPage)
router.post("/register", validate(RegisterDto), controller.registerController);

router.get("/o/auth", controller.showAuthenticationPage);
router.post("/o/auth", validate(SignUpDto), controller.signUpController);

router.get("/o/auth/sign-in", controller.showSignInPageController);
router.post("/o/auth/sign-in", validate(SignInDto), controller.signInController);

router.get("/cert", controller.publicKeyController);
router.post("/token", controller.tokenController);
router.get("/userinfo",verifyToken, controller.userInfoController);

export default router;
