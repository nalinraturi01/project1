# StayScape

StayScape is a robust, full-stack geo-based property discovery and booking platform. Built with production-grade engineering practices, it allows users to discover unique properties, view them on interactive maps, and securely book them without double-booking race conditions.

## Key Features

- **Interactive Geo-Search:** Mapbox-powered geospatial discovery for properties.
- **Concurrency-Safe Bookings:** Transaction-based booking system prevents race conditions and double-booking.
- **Secure Authentication:** Passport.js with secure, HTTP-only, encrypted session handling.
- **Media Management:** Cloudinary integration for scalable, optimized image uploads.
- **Robust Security:** Helmet, Express-Rate-Limit, Mongo-Sanitize, and Joi validation protect against XSS, NoSQL Injection, DDoS, and bad payloads.

## Tech Stack

**Backend:** Node.js, Express.js
**Database:** MongoDB (Mongoose)
**Frontend:** EJS (Server-Side Rendering), Bootstrap, Mapbox GL JS
**Authentication:** Passport.js (Local Strategy), express-session, connect-mongo
**Storage & Assets:** Cloudinary, Multer

## Architecture & System Flow

StayScape follows a strict MVC architectural pattern. 
1. The **Router** layer directs traffic and applies middleware (Auth, Rate Limiting).
2. The **Controller** layer handles business logic, interacting with external APIs (Mapbox, Cloudinary).
3. The **Model** layer defines strict MongoDB schemas and handles database transactions.
4. The **View** layer safely renders dynamic content using EJS.

## Database Design & Geospatial Search

The database schema utilizes relationships and indexing for performance:
- `Listings` store GeoJSON `geometry` data, indexed with a MongoDB `2dsphere` index for rapid spatial queries.
- `Bookings` reference both `Users` and `Listings`.
- `Reviews` reference `Users` and `Listings`.

## Security Measures

Security is treated as a first-class citizen:
- **Helmet:** Enforces Content Security Policy (CSP) and HTTP security headers.
- **Rate Limiting:** Prevents brute-force attacks on API endpoints.
- **Sanitization:** `express-mongo-sanitize` prevents NoSQL injection.
- **Joi:** Strict server-side payload validation.
- **AuthZ:** Granular middleware ensures users can only modify their own resources.

## Local Setup

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas cluster (or local instance)
- Cloudinary Account
- Mapbox Account

### Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```
3. Create a `.env` file in the root directory:
```
NODE_ENV=development
PORT=8080
ATLASDB_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/stayscape
SECRET=your_super_secret_session_key
SESSION_STORE_SECRET=your_mongo_session_secret
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
MAPBOX_TOKEN=your_mapbox_public_token
```

4. Run the application:
```bash
node app.js
# Or with nodemon
nodemon app.js
```

## Future Improvements

- Migrate to a microservices architecture for massive scale.
- Implement Redis caching for high-traffic listing views.
- Implement cursor-based pagination for endless scrolling performance.
- Expand test coverage using Jest and Supertest.
- Dockerize the application for consistent deployment environments.
