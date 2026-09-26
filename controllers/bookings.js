const Booking = require("../models/booking");
const Listing = require("../models/listing");

module.exports.createBooking = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found.");
    return res.redirect("/listings");
  }

  const { checkIn, checkOut, guests } = req.body.booking;

  const start = new Date(checkIn);
  const end = new Date(checkOut);

  // ------------------------------------
  // Validate dates
  // ------------------------------------

  if (start >= end) {
    req.flash(
      "error",
      "Check-out date must be after check-in date."
    );

    return res.redirect(`/listings/${id}`);
  }

  // ------------------------------------
  // Don't allow past bookings
  // ------------------------------------

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  if (start < today) {
    req.flash(
      "error",
      "Check-in date cannot be in the past."
    );

    return res.redirect(`/listings/${id}`);
  }

  // ------------------------------------
  // Guest limit
  // ------------------------------------

  if (Number(guests) > listing.maxGuests) {
    req.flash(
      "error",
      `This property allows a maximum of ${listing.maxGuests} guests.`
    );

    return res.redirect(`/listings/${id}`);
  }

  // ------------------------------------
  // Double-booking protection
  // ------------------------------------

  const overlappingBooking = await Booking.findOne({
    listing: id,

    status: "confirmed",

    checkIn: {
      $lt: end,
    },

    checkOut: {
      $gt: start,
    },
  });

  if (overlappingBooking) {
    req.flash(
      "error",
      "These dates are already booked. Please choose different dates."
    );

    return res.redirect(`/listings/${id}`);
  }

  // ------------------------------------
  // Calculate nights
  // ------------------------------------

  const millisecondsPerDay =
    1000 * 60 * 60 * 24;

  const nights = Math.ceil(
    (end - start) / millisecondsPerDay
  );

  const totalPrice =
    nights * listing.price;

  // ------------------------------------
  // Create booking
  // ------------------------------------

  const booking = new Booking({
    user: req.user._id,

    listing: listing._id,

    checkIn: start,

    checkOut: end,

    guests: Number(guests),

    totalPrice,
  });

  await booking.save();

  req.flash(
    "success",
    "Your booking has been confirmed!"
  );

  res.redirect(`/listings/${id}`);
};