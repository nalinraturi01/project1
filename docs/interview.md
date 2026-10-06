# StayScape Interview Guide

## 1. Project Elevator Pitch
StayScape is a robust, full-stack geo-based property discovery and booking platform. It empowers users to explore unique properties globally, view them on interactive Mapbox-powered maps, and securely book them using a concurrency-safe backend architecture. 

## 2. Architecture Explanation
The application employs an MVC (Model-View-Controller) architecture using Node.js and Express.js on the backend. 
- **Models:** Mongoose schemas enforce data integrity in a MongoDB database.
- **Views:** Server-side rendered EJS templates combined with responsive UI frameworks.
- **Controllers:** Business logic decoupled from routing to ensure maintainability and testability.
- **Services:** External services like Mapbox (geocoding and maps) and Cloudinary (image hosting) handle specialized tasks.

## 3. Why MongoDB?
MongoDB was chosen for its flexibility in handling unstructured data and its native support for geospatial queries. With properties varying wildly in attributes, a NoSQL document database allows for rapid schema evolution. Crucially, MongoDB's 2dsphere indexes enable efficient `$geoNear` and `$geoWithin` queries, which are the backbone of our location-based property discovery.

## 4. Why Passport?
Passport.js is a proven, modular authentication middleware for Node.js. It abstracts the complexities of session management and password hashing (via `passport-local-mongoose` and `bcrypt`). 

## 5. How Authentication Works
1. A user submits credentials to the `/login` route.
2. Passport's local strategy verifies the username and password hash against the MongoDB database.
3. Upon success, a secure, HTTP-only session cookie is established via `express-session` and `connect-mongo`.
4. Subsequent requests include this cookie, which Passport deserializes into `req.user`.

## 6. How Authorization Works
Custom middleware functions (`isLoggedIn`, `isOwner`, `isReviewAuthor`) intercept requests before they reach the controller. They check if `req.user` exists and if the user's ID matches the owner ID of the requested resource. If not, the request is blocked, preventing IDOR (Insecure Direct Object Reference) attacks.

## 7. How Booking Concurrency is Handled
To prevent double bookings in high-traffic scenarios (race conditions), we utilize **MongoDB Transactions**. When a user attempts to book, a session is started. The application queries for overlapping confirmed bookings *within* the transaction. If the dates are clear, the booking is created, and the transaction is committed atomically. If two users request the same dates simultaneously, the transaction ensures consistency and prevents double-booking.

## 8. How Geospatial Search Works
Listings store their coordinates in GeoJSON format. We created a `2dsphere` index on this field. When a user searches a location, Mapbox geocoding converts the query to coordinates. We then perform a MongoDB `$geoNear` aggregation or `$near` query to efficiently retrieve and sort listings by proximity, returning only the most relevant results.

## 9. How MongoDB Indexes are Used
Besides the `2dsphere` index for location, we use standard indexes on frequently queried fields like `listing.owner` and `booking.listing` to prevent full collection scans (O(N) complexity) and reduce query execution times to O(log N).

## 10. Security Decisions
- **Helmet:** Sets secure HTTP headers (CSP, HSTS).
- **Express-Rate-Limit:** Protects against brute-force and DDoS attacks.
- **Mongo-Sanitize:** Prevents NoSQL injection attacks by stripping `$` and `.` operators from `req.body` and `req.query`.
- **Validation:** Joi schema validation ensures all incoming payloads are strictly validated before hitting the database.
- **Cookies:** Session cookies are set to `httpOnly`, `secure` (in prod), and `sameSite: 'lax'`.

## 11. Biggest Technical Challenge
Implementing a race-condition-free booking system. Initially, simple `findOne` checks were vulnerable to simultaneous requests bypassing the check. Upgrading the logic to use MongoDB transactions required carefully handling database sessions, aborting transactions on failure, and maintaining a solid user experience despite concurrent access attempts.

## 12. Scalability Strategy
- **Database:** MongoDB's document model allows for horizontal sharding as the dataset grows.
- **Session:** Sessions are stored centrally in MongoDB (via `connect-mongo`), making the Node.js instances stateless and horizontally scalable behind a load balancer.
- **Assets:** Media is offloaded to Cloudinary CDN, reducing server bandwidth and disk I/O.

## 13. Failure Scenarios
- **DB Disconnect:** Mongoose handles auto-reconnection. The global error handler catches queries that fail during downtime, sending a graceful 500 error page rather than crashing the process.
- **Third-Party API Outage:** If Mapbox or Cloudinary fail, the `try-catch` blocks in controllers catch the exceptions, log them centrally, and inform the user without exposing stack traces.

## 14. What happens when two users book simultaneously?
The first transaction to obtain the write lock on the overlapping check will succeed. The second transaction will either block and then observe the new booking (failing the overlap check), or abort with a write conflict. The second user receives a graceful "Dates already booked" error message.

## 15. How the application handles malicious input?
Malicious input (e.g., `<script>`) is mitigated on multiple layers: Joi validates strict types and formats; `mongo-sanitize` prevents query injection; EJS automatically escapes HTML during server-side rendering to prevent XSS; Helmet's Content Security Policy blocks inline script execution.

## 16. How the application could scale to 100,000+ listings?
At 100,000 listings, the `2dsphere` index remains highly performant. However, we would need to implement robust cursor-based pagination to prevent large payloads. Caching (e.g., Redis) for frequently accessed listings and search results would dramatically reduce database load.

## 17. What would be changed for millions of users?
- Migrate to a microservices architecture (e.g., separate Booking Service, Listing Service, User Service).
- Introduce a message broker (RabbitMQ/Kafka) for asynchronous tasks like sending confirmation emails and generating image thumbnails.
- Use Elasticsearch for advanced, typo-tolerant full-text search combined with geospatial filtering.
- Implement aggressive CDN caching and Redis caching for the read-heavy workloads.
