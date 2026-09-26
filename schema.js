const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  listing: Joi.object({
    title: Joi.string().trim().min(3).max(100).required(),

    description: Joi.string().trim().min(10).max(2000).required(),

    location: Joi.string().trim().required(),

    country: Joi.string().trim().required(),

    price: Joi.number().min(0).max(10000000).required(),

    category: Joi.string()
      .valid(
        "Trending",
        "Rooms",
        "Iconic Cities",
        "Mountains",
        "Castles",
        "Pools",
        "Beach",
        "Cabins",
        "Camping",
        "Farms",
        "Arctic",
        "Domes",
        "Boats"
      )
      .required(),

    maxGuests: Joi.number().integer().min(1).max(50).required(),

    image: Joi.string().allow("", null),
  }).required(),
});

module.exports.reviewSchema = Joi.object({
  review: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),

    comment: Joi.string().trim().min(2).max(1000).required(),
  }).required(),
});

module.exports.bookingSchema = Joi.object({
  booking: Joi.object({
    checkIn: Joi.date().required(),

    checkOut: Joi.date()
      .greater(Joi.ref("checkIn"))
      .required(),

    guests: Joi.number()
      .integer()
      .min(1)
      .max(50)
      .required(),
  }).required(),
});