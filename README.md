# MysteryTable — Project Overview

## What This Project Is

**MysteryTable** is a full-stack restaurant booking platform with a unique twist: users book a table *without knowing which restaurant* they'll be dining at. They pick a date, time, and party size — and only AFTER booking is the restaurant revealed. It's a "surprise dining experience" concept.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18.2 + React Router DOM 6, Vite 5 (build tool), Axios (HTTP client) |
| **Backend** | Express 4.18 |
| **Database** | SQLite via Sequelize 6.35 ORM |
| **Auth** | JWT (jsonwebtoken 9.0) + bcryptjs 2.4 for password hashing |
| **Dev Orchestration** | concurrently (runs server + client simultaneously) |
| **Styling** | Plain CSS with CSS custom properties (no CSS framework) |

---

## Project Structure

```
C:\Users\micky\testing\
├── client/                      # React frontend (Vite)
│   ├── package.json
│   ├── vite.config.js          # Dev server on port 5173, proxies /api to :3000
│   ├── index.html
│   └── src/
│       ├── main.jsx             # React entry point
│       ├── App.jsx              # Root component, routing, auth state
│       ├── api.js              # Axios instance with JWT interceptor
│       ├── index.css
│       ├── components/
│       │   └── Navbar.jsx
│       └── pages/
│           ├── Home.jsx        # Landing page
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── Browse.jsx      # Search → book → reveal restaurant
│           ├── MyBookings.jsx  # User's bookings, cancel option
│           └── AdminPanel.jsx # Admin: manage restaurants + view all bookings
├── server/                      # Express backend
│   ├── index.js                # App entry, CORS, routes, DB sync, seed
│   ├── db.js                   # Sequelize SQLite setup
│   ├── models/
│   │   ├── User.js
│   │   ├── Restaurant.js
│   │   ├── TimeSlot.js
│   │   └── Booking.js
│   ├── middleware/
│   │   └── auth.js             # authJWT middleware, adminOnly middleware
│   └── routes/
│       ├── auth.js             # /api/auth
│       ├── restaurants.js      # /api/restaurants
│       ├── slots.js            # /api/slots
│       ├── bookings.js         # /api/bookings
│       └── admin.js            # /api/admin/bookings
├── package.json                # Root: runs both with concurrently
└── package-lock.json
```

---

## Database Schema

### User
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | PK, auto-increment |
| name | STRING | NOT NULL |
| email | STRING | UNIQUE, NOT NULL |
| passwordHash | STRING | NOT NULL |
| role | ENUM | 'customer' (default) or 'admin' |

### Restaurant
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | PK |
| name | STRING | NOT NULL |
| cuisine | STRING | NOT NULL |
| address | STRING | NOT NULL |
| description | TEXT | |
| imageUrl | STRING | |
| capacity | INTEGER | default 20 |
| adminId | INTEGER | FK to User (set during seed) |

### TimeSlot
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | PK |
| restaurantId | INTEGER | FK to Restaurant |
| date | DATEONLY | e.g. "2026-04-19" |
| time | STRING | e.g. "18:00" |
| available | BOOLEAN | default true |

### Booking
| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | PK |
| userId | INTEGER | FK to User |
| restaurantId | INTEGER | FK to Restaurant |
| timeSlotId | INTEGER | FK to TimeSlot |
| partySize | INTEGER | NOT NULL |
| status | ENUM | confirmed / cancelled / completed |

**Relationships:**
- Restaurant → TimeSlot (1:many)
- Restaurant → Booking (1:many)
- User → Booking (1:many)
- TimeSlot → Booking (1:many)

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/register` | No | Create user → returns user + JWT |
| POST | `/login` | No | Login → returns user + JWT |
| GET | `/me` | JWT | Get current user info |

### Restaurants (`/api/restaurants`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | No | List all restaurants with time slots |
| POST | `/` | JWT + Admin | Create restaurant |
| PUT | `/:id` | JWT + Admin | Update restaurant |
| DELETE | `/:id` | JWT + Admin | Delete restaurant |

### Slots (`/api/slots`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | No | Search: `?date=&time=&partySize=` — returns ONLY slot count, NOT restaurant names |

### Bookings (`/api/bookings`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | JWT | Get current user's bookings |
| POST | `/` | JWT | Create booking (marks slot unavailable, **reveals restaurant**) |
| DELETE | `/:id` | JWT | Cancel booking (marks slot available again) |

### Admin (`/api/admin`)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/bookings` | JWT + Admin | Get ALL bookings across all users |

---

## Key Architecture Patterns

### Monorepo-style Dev Setup
Root `package.json` uses `concurrently` to run both server and client:
```json
"dev": "concurrently \"npm run server\" \"npm run client\""
```
Server runs on port 3000, client (Vite) on port 5173. Vite proxies `/api/*` to `:3000`.

### The "Mystery" UX Flow (core differentiator)
1. User searches slots by date/time/partySize
2. API returns only **available slot count** — NO restaurant names revealed at this stage
3. User selects a slot and books
4. **Only NOW** is the restaurant revealed (name, cuisine, address, image)
5. The reveal happens in the POST `/api/bookings` response — it returns the full booking object including restaurant details

### JWT Auth Pattern
- Token stored in `localStorage`
- Axios interceptor auto-attaches `Authorization: Bearer <token>` to all requests
- Middleware `authJWT` verifies token on protected routes
- Middleware `adminOnly` re-fetches user from DB to check role on every admin request
- Token expiry: 7 days

### Seed on Startup (`server/index.js`)
On every server start, if no admin exists:
1. Creates admin user: `admin@mysterytable.com` / `admin123`
2. Creates 8 pre-defined restaurants (The Velvet Fork, Sakura Garden, Taco Fiesta, etc.)
3. Generates 14 days × 7 time slots (18:00–21:00) per restaurant

### Sequelize Sync
```javascript
await sequelize.sync({ force: false });
```
Does NOT drop tables on restart — only creates if not exist.

---

## Environment Variables

Only one is used, with a hardcoded fallback:
```
JWT_SECRET=mysterytable-secret-key-change-in-production  # default fallback
PORT=3000                                                 # server port
```

No `.env` file is used — configuration is inline.

---

## Running the Project

```bash
npm install        # install root + client deps
npm run dev        # runs server (:3000) + client (:5173) together
```

To run server alone: `npm run server` or `node server/index.js`
To run client alone: `npm run dev --prefix client`

Production build: `npm run build --prefix client` → outputs to `client/dist`

---

## Notable Code Details

### Admin Middleware (re-fetches user on every call)
```javascript
const adminOnly = async (req, res, next) => {
  const user = await User.findByPk(req.user.id);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};
```

### Slot Search Filters by Capacity
In `routes/slots.js`, the search joins with Restaurant and filters:
```javascript
where: {
  available: true,
  date,
  time,
  '$restaurant.capacity$': { [Op.gte]: partySize }
}
```

### Booking Cancellation Unlocks Slot
```javascript
await TimeSlot.update({ available: true }, { where: { id: booking.timeSlotId } });
await booking.update({ status: 'cancelled' });
```

### Axios Interceptor Auto-Attaches Token
```javascript
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
```

---

## Security Considerations (Interview Points)

1. **JWT secret has hardcoded fallback** — should use `.env` in production
2. **Admin credentials are in source code** — `admin@mysterytable.com` / `admin123` visible in seed
3. **No rate limiting** on auth endpoints (brute-force possible)
4. **No input validation library** — manual checks like `if (!name || !email || !password)`
5. **Admin middleware re-fetches user from DB** on every admin request (performance + potential timing issues)
6. **CORS is wide open** — `app.use(cors())` allows any origin

---

## Testing

**No test framework is configured** — there are no test files in the project.

---

## Interview Talking Points

- **Explain the mystery mechanic**: The slot search deliberately hides restaurant names. The reveal only happens on booking confirmation. This is the product's core differentiator.
- **JWT flow**: Token-based stateless auth, stored in localStorage, attached via Axios interceptor.
- **MVC-like backend**: Models, Routes, Middleware separation.
- **Sequelize ORM**: Defined models with associations, SQLite for simplicity/portability.
- **Seed strategy**: Auto-creates admin + sample data on first startup.
- **Monorepo dev**: Two separate servers (Express + Vite) orchestrated with concurrently, with Vite proxying API calls.
- **State management**: React Router + local auth state in App.jsx (no Redux/Context needed at this scale).
