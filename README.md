# MysteryTable

Ever been stuck in the endless loop of "where should we eat?" Yeah, us too. That's why we built MysteryTable — a restaurant booking app that flips the whole thing on its head. Instead of scrolling through endless reviews and menus, you just pick when you want to eat and how many of you are going. We pick the restaurant. You find out where after you commit.

The idea came from wanting to bring back a bit of spontaneity to dining out. Remember when you'd just show up somewhere and it was actually good? That's the vibe we're going for, except now you can actually get a table on a Saturday night.

# What This Actually Is

It's a full-stack web app with a React frontend and an Express backend talking to each other through a SQLite database. Nothing exotic on the stack — we wanted to keep it straightforward so the concept could do the heavy lifting.

The frontend is React with Vite as the build tool, which keeps things snappy during development. No Redux or anything fancy for state management — just React Router for navigation and a bit of local state in the main App component. We used plain CSS with custom properties, so theming is easy if someone wants to skin it later.

On the backend, Express handles the API routes. We went with Sequelize as the ORM because it makes working with SQLite feel less tedious, and the model associations actually read pretty cleanly once you set them up. Authentication is JWT-based — tokens go in localStorage and get attached to every request through an Axios interceptor so we don't have to think about it after the initial setup.

# The Core Flow

Here's how it works from a user perspective. You land on the browse page, tell us what date you want, what time, and how big your group is. The backend checks all our restaurants and time slots, but here's the thing — it only tells you how many tables are available, not which restaurants have them. You're essentially blind-ordering a dining experience.

You pick a slot and confirm the booking. That's when we show you everything — the restaurant name, what kind of food they serve, where it is, even a picture. Either you love the surprise or you don't, but hey, you already booked it.

If you need to change plans, you can cancel from the My Bookings page. That frees the slot back up for someone else.

# Backend Architecture

The server is pretty standard Express setup. We split it into models, routes, and middleware the way you'd expect.

The models are User, Restaurant, TimeSlot, and Booking. The associations are: a restaurant has many time slots, a user has many bookings, and time slots track whether they're currently booked. Simple stuff.

There's an auth middleware that verifies the JWT token on protected routes, and an admin-only middleware that re-checks the user's role from the database on every admin request. Not the most efficient thing in the world, but it's explicit and hard to mess up.

The seed function runs on startup if there's no admin user in the system. It creates a default admin account, eight pre-loaded restaurants, and then generates two weeks of time slots for each one — seven slots a day from 6 PM to 9 PM. So out of the box there's actually a usable amount of data to play with.

# Frontend Architecture

React app, Vite for dev server and builds. The main App component holds the user state and passes it down through routes. Each page is self-contained — Login, Register, Browse, MyBookings, AdminPanel, and a simple Home landing page.

API calls go through a centralized Axios instance that has the JWT interceptor wired up. So anywhere we call that API, the auth header just works. No extra headers in the component code.

The Browse page is the interesting one — it has the multi-step flow where you search, see slot availability without restaurant details, pick one, and then the booking response hands back the full restaurant info for the reveal.

AdminPanel has two tabs: one for managing the restaurant list (add or remove entries) and one for seeing every booking in the system with user and restaurant details attached.

# Security Stuff Worth Knowing

A few things we'd change before production. The JWT secret has a hardcoded fallback in case the environment variable isn't set — fine for development, but we'd want that in a proper .env file for real deployment. Same thing with the admin credentials — they're in the seed code right now, which is fine for a demo, but you'd want those injected through environment variables in production.

There's no rate limiting on the auth endpoints either, so a determined person could hammer the login route. We'd add express-rate-limit there.

The CORS setup is permissive in development — it just uses the default Express cors middleware with no restrictions. Fine for running locally, but we'd lock that down with specific origins for a real deployment.

# Running It

You'll need Node.js installed. Clone the repo, run npm install from the root, and then npm run dev. That fires up both the Express server on port 3000 and the Vite dev server on port 5173. The Vite config proxies any /api requests to the Express server, so you don't deal with CORS headaches during development.

For production, you'd run npm run build from the client directory to get the static assets, and then either serve those through Express or deploy to a CDN and point Express at it.

The default admin account you'll get on first run is admin@mysterytable.com with the password admin123. You can create regular user accounts through the normal registration flow.

# Why We Built It This Way

We wanted something that felt real but wasn't over-engineered. A lot of tutorial projects end up being a thin wrapper around CRUD with no actual product logic. This one has the reveal mechanic which actually required some thought — the slots endpoint deliberately omits restaurant details, and the booking endpoint is where everything comes together.

It's also a good example of a split frontend/backend setup without going full microservice. The API is RESTful, the auth pattern is standard, and the database is simple enough to reason about but structured enough to show real relationships.
