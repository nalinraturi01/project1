require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8"]);

const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const MONGO_URL = process.env.ATLASDB_URL;

if (!MONGO_URL) {
  throw new Error("ATLASDB_URL is missing from .env");
}

async function main() {
  await mongoose.connect(MONGO_URL);
  console.log("Connected to MongoDB");
}

// Image helper
const imageUrl = (url) => {
  return {
    filename: url,
    url: url,
  };
};

const initDB = async () => {
  try {
    // --------------------------------
    // 1. Find seed owner
    // --------------------------------

    const owner = await User.findOne();

    if (!owner) {
      throw new Error(
        "No user found. Please create an account before running the seed script."
      );
    }

    // --------------------------------
    // 2. Delete all old listings
    // --------------------------------

    await Listing.deleteMany({});

    console.log("Old listings deleted.");

    // --------------------------------
    // 3. Seed listings
    // --------------------------------

    const listings = [
      {
        title: "Oceanfront Villa in Bali",
        description:
          "A luxurious tropical villa overlooking the Indian Ocean with a private infinity pool, outdoor lounge and direct beach access.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d"
        ),
        price: 18500,
        location: "Uluwatu, Bali",
        country: "Indonesia",
        category: "Beach",
        maxGuests: 6,
        geometry: {
          type: "Point",
          coordinates: [115.0866, -8.8291],
        },
        owner: owner._id,
      },

      {
        title: "Alpine Cabin Retreat",
        description:
          "A peaceful wooden cabin surrounded by the Swiss Alps, perfect for hiking, skiing and relaxing beside a fireplace.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8"
        ),
        price: 22000,
        location: "Zermatt",
        country: "Switzerland",
        category: "Mountains",
        maxGuests: 4,
        geometry: {
          type: "Point",
          coordinates: [7.7491, 46.0207],
        },
        owner: owner._id,
      },

      {
        title: "Luxury Manhattan Penthouse",
        description:
          "Modern penthouse in the heart of Manhattan with panoramic skyline views, private terrace and designer interiors.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c"
        ),
        price: 42000,
        location: "New York City",
        country: "United States",
        category: "Iconic Cities",
        maxGuests: 4,
        geometry: {
          type: "Point",
          coordinates: [-73.9857, 40.7484],
        },
        owner: owner._id,
      },

      {
        title: "Santorini Cliffside Escape",
        description:
          "Whitewashed Greek villa carved into the cliffs with spectacular Aegean Sea views and a private plunge pool.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff"
        ),
        price: 28000,
        location: "Oia, Santorini",
        country: "Greece",
        category: "Pools",
        maxGuests: 4,
        geometry: {
          type: "Point",
          coordinates: [25.3764, 36.4618],
        },
        owner: owner._id,
      },

      {
        title: "Cozy Parisian Apartment",
        description:
          "Elegant apartment near the Eiffel Tower featuring French balconies, natural light and classic Parisian architecture.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1502602898657-3e91760cbb34"
        ),
        price: 16000,
        location: "Paris",
        country: "France",
        category: "Rooms",
        maxGuests: 3,
        geometry: {
          type: "Point",
          coordinates: [2.2945, 48.8584],
        },
        owner: owner._id,
      },

      {
        title: "Scottish Highland Castle",
        description:
          "Historic stone castle surrounded by dramatic Scottish landscapes, private gardens and centuries of history.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1500534623283-312aade485b7"
        ),
        price: 55000,
        location: "Highlands",
        country: "United Kingdom",
        category: "Castles",
        maxGuests: 10,
        geometry: {
          type: "Point",
          coordinates: [-4.2026, 57.4778],
        },
        owner: owner._id,
      },

      {
        title: "Modern Tokyo Sky Residence",
        description:
          "Minimalist high-rise apartment with breathtaking Tokyo skyline views, smart-home controls and premium amenities.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf"
        ),
        price: 19000,
        location: "Tokyo",
        country: "Japan",
        category: "Iconic Cities",
        maxGuests: 4,
        geometry: {
          type: "Point",
          coordinates: [139.6917, 35.6895],
        },
        owner: owner._id,
      },

      {
        title: "Maldives Private Island Villa",
        description:
          "Private overwater villa with direct access to crystal-clear water, a sun deck and unforgettable sunsets.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1514282401047-d79a71a590e8"
        ),
        price: 48000,
        location: "North Male Atoll",
        country: "Maldives",
        category: "Beach",
        maxGuests: 2,
        geometry: {
          type: "Point",
          coordinates: [73.5093, 4.1755],
        },
        owner: owner._id,
      },

      {
        title: "Banff Mountain Lodge",
        description:
          "Rustic Canadian lodge surrounded by snow-capped mountains, pine forests and scenic hiking trails.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1501785888041-af3ef285b470"
        ),
        price: 24000,
        location: "Banff",
        country: "Canada",
        category: "Mountains",
        maxGuests: 6,
        geometry: {
          type: "Point",
          coordinates: [-115.5708, 51.1784],
        },
        owner: owner._id,
      },

      {
        title: "Amalfi Coast Infinity Villa",
        description:
          "Mediterranean villa overlooking the Amalfi coastline with an infinity pool, terrace and sea-facing bedrooms.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1533104816931-20fa691ff6ca"
        ),
        price: 35000,
        location: "Amalfi",
        country: "Italy",
        category: "Pools",
        maxGuests: 6,
        geometry: {
          type: "Point",
          coordinates: [14.6027, 40.634],
        },
        owner: owner._id,
      },

      {
        title: "Dubai Marina Luxury Suite",
        description:
          "High-end waterfront apartment with marina views, rooftop pool and access to Dubai's best attractions.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1512453979798-5ea266f8880c"
        ),
        price: 21000,
        location: "Dubai Marina",
        country: "United Arab Emirates",
        category: "Iconic Cities",
        maxGuests: 4,
        geometry: {
          type: "Point",
          coordinates: [55.1396, 25.08],
        },
        owner: owner._id,
      },

      {
        title: "Icelandic Glass Cabin",
        description:
          "Remote glass-roof cabin designed for watching the northern lights while surrounded by Icelandic wilderness.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1504829857797-ddff29c27927"
        ),
        price: 27000,
        location: "Reykjavik",
        country: "Iceland",
        category: "Cabins",
        maxGuests: 2,
        geometry: {
          type: "Point",
          coordinates: [-21.9426, 64.1466],
        },
        owner: owner._id,
      },

      {
        title: "Goa Tropical Pool House",
        description:
          "Relaxed tropical home with a private swimming pool, garden and easy access to Goa's beaches.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1564501049412-61c2a3083791"
        ),
        price: 9500,
        location: "North Goa",
        country: "India",
        category: "Pools",
        maxGuests: 6,
        geometry: {
          type: "Point",
          coordinates: [73.7179, 15.5527],
        },
        owner: owner._id,
      },

      {
        title: "Kyoto Traditional Machiya",
        description:
          "Beautiful traditional Japanese townhouse combining historic architecture with modern comfort.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e"
        ),
        price: 17500,
        location: "Kyoto",
        country: "Japan",
        category: "Rooms",
        maxGuests: 4,
        geometry: {
          type: "Point",
          coordinates: [135.7681, 35.0116],
        },
        owner: owner._id,
      },

      {
        title: "Amazon Jungle Eco Lodge",
        description:
          "Immersive eco lodge deep in the Amazon rainforest offering guided wildlife experiences and peaceful surroundings.",
        image: imageUrl(
          "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5"
        ),
        price: 12500,
        location: "Manaus",
        country: "Brazil",
        category: "Trending",
        maxGuests: 5,
        geometry: {
          type: "Point",
          coordinates: [-60.0217, -3.119],
        },
        owner: owner._id,
      },
    ];

    // --------------------------------
    // 4. Insert listings
    // --------------------------------

    await Listing.insertMany(listings);

    console.log(`${listings.length} listings inserted successfully.`);
  } catch (error) {
    console.error("Database initialization failed:", error);
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  }
};

main()
  .then(initDB)
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });