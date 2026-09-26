const express = require("express");

const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");

const Listing = require("../models/listing.js");

const listingController = require("../controllers/listings.js");

const multer = require("multer");

const { storage } = require("../cloudConfig.js");

const upload = multer({ storage });

const bookingController = require("../controllers/bookings");

const {
  isLoggedIn,
  isOwner,
  validateListing,
  validateBooking,
} = require("../middleware.js");


// ==================== LISTINGS ====================

router
  .route("/")
  .get(wrapAsync(listingController.index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.createListing)
  );


// ==================== NEW LISTING ====================

router.get(
  "/new",
  isLoggedIn,
  listingController.renderNewForm
);


// ==================== BOOKING ====================

router.post(
  "/:id/book",
  isLoggedIn,
  validateBooking,
  wrapAsync(bookingController.createBooking)
);


// ==================== SHOW / UPDATE / DELETE ====================

router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )
  .delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.destroyListing)
  );


// ==================== EDIT LISTING ====================

router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);


module.exports = router;