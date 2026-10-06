const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();

const helmet = require("helmet");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const ExpressError = require("./utils/ExpressError.js");

const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


// ================= DATABASE =================

const dbUrl = process.env.ATLASDB_URL;

if (!dbUrl) {
    throw new Error("ATLASDB_URL is missing from .env");
}

if (!process.env.SECRET) {
    throw new Error("SECRET is missing from .env");
}

if (!process.env.SESSION_STORE_SECRET) {
    throw new Error("SESSION_STORE_SECRET is missing from .env");
}


// ================= APP CONFIG =================

app.set("view engine", "ejs");

app.set(
    "views",
    path.join(__dirname, "views")
);

app.engine("ejs", ejsMate);


// ================= HELMET / CSP =================
const sanitize = require('mongo-sanitize');
const rateLimit = require('express-rate-limit');

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use(limiter);

// Data sanitization against NoSQL query injection
app.use((req, res, next) => {
    req.body = sanitize(req.body);
    req.params = sanitize(req.params);
    // Express 5 makes req.query readonly, so we do not reassign it.
    next();
});

app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {

                // Default
                defaultSrc: ["'self'"],

                // JavaScript
                scriptSrc: [
                    "'self'",
                    "'unsafe-inline'",
                    "https://api.mapbox.com",
                    "https://cdn.jsdelivr.net"
                ],

                // Inline onclick/onload/etc.
                scriptSrcAttr: [
                    "'unsafe-inline'"
                ],

                // CSS
                styleSrc: [
                    "'self'",
                    "'unsafe-inline'",
                    "https://cdn.jsdelivr.net",
                    "https://cdnjs.cloudflare.com",
                    "https://api.mapbox.com"
                ],

                // Images
                imgSrc: [
                    "'self'",
                    "data:",
                    "blob:",
                    "https://images.unsplash.com",
                    "https://res.cloudinary.com",
                    "https://*.tile.openstreetmap.org",
                    "https://api.mapbox.com"
                ],

                // API / network requests
                connectSrc: [
                    "'self'",
                    "https://api.mapbox.com",
                    "https://events.mapbox.com",
                    "https://cdn.jsdelivr.net"
                ],

                // Fonts
                fontSrc: [
                    "'self'",
                    "data:",
                    "https://cdn.jsdelivr.net",
                    "https://cdnjs.cloudflare.com"
                ],

                // Mapbox workers
                workerSrc: [
                    "'self'",
                    "blob:"
                ],

                // Objects
                objectSrc: [
                    "'none'"
                ]
            }
        }
    })
);


// ================= STATIC FILES =================

app.use(
    express.static(
        path.join(__dirname, "/public")
    )
);


// ================= BODY PARSER =================

app.use(
    express.urlencoded({
        extended: true
    })
);


// ================= METHOD OVERRIDE =================

app.use(
    methodOverride("_method")
);


// ================= MONGO SESSION STORE =================

const store = MongoStore.create({
    mongoUrl: dbUrl,

    crypto: {
        secret: process.env.SESSION_STORE_SECRET
    },

    touchAfter: 24 * 3600,

    collectionName: "sessions"
});

store.on("error", (err) => {
    console.log(
        "ERROR in MONGO SESSION STORE",
        err
    );
});


// ================= SESSION =================

app.use(
    session({
        store: store,

        secret: process.env.SECRET,

        resave: false,

        saveUninitialized: false,

        cookie: {
            maxAge: 7 * 24 * 60 * 60 * 1000,

            httpOnly: true,

            secure:
                process.env.NODE_ENV === "production",

            sameSite: "lax"
        }
    })
);


// ================= FLASH =================

app.use(flash());


// ================= PASSPORT =================

app.use(passport.initialize());

app.use(passport.session());

passport.use(
    new LocalStrategy(
        User.authenticate()
    )
);

passport.serializeUser(
    User.serializeUser()
);

passport.deserializeUser(
    User.deserializeUser()
);


// ================= GLOBAL VARIABLES =================

app.use((req, res, next) => {

    res.locals.success =
        req.flash("success");

    res.locals.error =
        req.flash("error");

    res.locals.currUser =
        req.user;

    next();
});


// ================= ROUTES =================

app.use(
    "/listings",
    listingRouter
);

app.use(
    "/listings/:id/reviews",
    reviewRouter
);

app.use(
    "/",
    userRouter
);


// ================= 404 =================

app.use((req, res, next) => {

    next(
        new ExpressError(
            404,
            "Page not Found"
        )
    );

});


// ================= ERROR HANDLER =================

app.use(
    (err, req, res, next) => {

        console.log(err);

        let {
            statusCode = 500,
            message = "Something went wrong"
        } = err;

        if (res.headersSent) {
            return next(err);
        }

        // Fallback for global variables if error occurs before they are set
        if (res.locals.currUser === undefined) {
            res.locals.currUser = null;
        }
        if (res.locals.success === undefined) {
            res.locals.success = [];
        }
        if (res.locals.error === undefined) {
            res.locals.error = [];
        }

        res
            .status(statusCode)
            .render(
                "error.ejs",
                {
                    message
                }
            );

    }
);


// ================= DATABASE + SERVER =================

async function main() {

    await mongoose.connect(dbUrl);

    console.log(
        "connected to db successfully!"
    );

}

main()

    .then(() => {

        app.listen(
            8080,
            () => {

                console.log(
                    "server is listening to port 8080"
                );

            }
        );

    })

    .catch((err) => {

        console.log(
            "DB error:",
            err
        );

    });