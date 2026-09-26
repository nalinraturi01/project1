const express = require("express");

const router = express.Router();

const User = require("../models/user.js");

const wrapAsync = require("../utils/wrapAsync.js");

const passport = require("passport");

const { savedRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js");

const rateLimit = require("express-rate-limit");


// ================= AUTH RATE LIMITER =================

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,

    max: 20,

    message:
        "Too many authentication attempts. Please try again later.",

    standardHeaders: true,

    legacyHeaders: false
});


// ================= SIGNUP =================

router
    .route("/signup")

    .get(userController.renderSignupForm)

    .post(
        authLimiter,
        wrapAsync(userController.signup)
    );


// ================= LOGIN =================

router
    .route("/login")

    .get(userController.renderLoginForm)

    .post(
        authLimiter,
        savedRedirectUrl,
        passport.authenticate(
            "local",
            {
                failureRedirect: "/login",
                failureFlash: true
            }
        ),
        userController.login
    );


// ================= LOGOUT =================

router.get(
    "/logout",
    userController.logout
);


module.exports = router;