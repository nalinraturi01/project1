const Booking = require("../models/booking");
const Listing = require("../models/listing");
const mongoose = require("mongoose");

module.exports.createBooking = async (req, res) => {
  const { id } = req.params;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const listing = await Listing.findById(id).session(session);

    if (!listing) {
      await session.abortTransaction();
      session.endSession();
      req.flash("error", "Listing not found.");
      return res.redirect("/listings");
    }

    const { checkIn, checkOut, guests } = req.body.booking;

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    if (start >= end) {
      await session.abortTransaction();
      session.endSession();
      req.flash("error", "Check-out date must be after check-in date.");
      return res.redirect(`/listings/${id}`);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      await session.abortTransaction();
      session.endSession();
      req.flash("error", "Check-in date cannot be in the past.");
      return res.redirect(`/listings/${id}`);
    }

    if (Number(guests) > listing.maxGuests) {
      await session.abortTransaction();
      session.endSession();
      req.flash("error", `This property allows a maximum of ${listing.maxGuests} guests.`);
      return res.redirect(`/listings/${id}`);
    }

    const overlappingBooking = await Booking.findOne({
      listing: id,
      status: "confirmed",
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    }).session(session);

    if (overlappingBooking) {
      await session.abortTransaction();
      session.endSession();
      req.flash("error", "These dates are already booked. Please choose different dates.");
      return res.redirect(`/listings/${id}`);
    }

    const millisecondsPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.ceil((end - start) / millisecondsPerDay);
    const totalPrice = nights * listing.price;

    const booking = new Booking({
      user: req.user._id,
      listing: listing._id,
      checkIn: start,
      checkOut: end,
      guests: Number(guests),
      totalPrice,
    });

    await booking.save({ session });
    
    await session.commitTransaction();
    session.endSession();

    req.flash("success", "Your booking has been confirmed!");
    res.redirect(`/listings/${id}`);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};