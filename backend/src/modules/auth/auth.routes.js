import express from "express";
import { validate } from "../../core/middlewares/validate.middleware.js";
import { issueCsrfToken, requireCsrf } from "../../core/middlewares/csrf.middleware.js";
import { loginSchema, signupSchema } from "./auth.validation.js";
import { login, logout, me, refresh, signup } from "./auth.controller.js";
import { protect } from "./auth.middleware.js";

const router = express.Router();

router.post("/signup", issueCsrfToken, validate(signupSchema), signup);
router.post("/login", issueCsrfToken, validate(loginSchema), login);
router.post("/refresh", issueCsrfToken, refresh);
router.post("/logout", requireCsrf, logout);
router.get("/me", protect, me);

export default router;
