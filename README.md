# SpendWise – Expense Tracker (MERN)

A full-stack expense tracker built with MongoDB, Express.js, React.js and Node.js.
It helps students and individuals record daily spending, filter by category and see where their money goes.

## Features
- **User accounts:** register and log in with JWT authentication and bcrypt-hashed passwords; each user only sees their own expenses
- **Expense CRUD:** add, view, edit and delete expenses (title, amount, category, date, note)
- **Monthly budget:** set a budget and see a progress bar that turns amber at 80% and red when exceeded
- **Search, filters and pagination:** search by title/note, filter by category and date range, paginated list with totals
- **Charts:** last 6 months spending chart (SVG) and spending by category (MongoDB aggregation)
- **CSV export** of the currently filtered expenses
- Server-side and client-side validation, loading/empty states, clear error messages, central error handling
- 20 automated API tests

## Tech stack
MongoDB (Atlas) · Mongoose · Express.js · Node.js · React 18 · Vite · JWT · bcryptjs

## Architecture
```
spendwise/
├── server/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # User + Expense schemas
│   ├── controllers/              # Request handling logic
│   ├── routes/                   # API routes
│   ├── middleware/               # auth (JWT) + errorHandler
│   ├── tests/api.test.js         # API tests
│   └── server.js
└── client/
    └── src/
        ├── api.js                # All backend calls
        ├── App.jsx               # Login state + layout
        └── components/           # Auth, Dashboard, ExpenseForm, ExpenseList, BudgetBar, MonthlyChart
```

### API
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | no | Create account, returns JWT |
| POST | /api/auth/login | no | Log in, returns JWT |
| GET | /api/auth/me | yes | Current user |
| PUT | /api/auth/budget | yes | Set monthly budget |
| GET | /api/expenses?page=&limit=&search=&category=&from=&to= | yes | Paginated, filtered list + totals |
| GET | /api/expenses/summary | yes | Totals, per-category, last 6 months, budget |
| GET | /api/expenses/export | yes | CSV download (same filters) |
| POST | /api/expenses | yes | Create expense |
| PUT | /api/expenses/:id | yes | Update own expense |
| DELETE | /api/expenses/:id | yes | Delete own expense |

## Setup and installation
Prerequisites: Node.js 18+, a MongoDB Atlas free cluster (or local MongoDB).

```bash
git clone <your-repo-url>
cd spendwise

# Backend
cd server
npm install
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm run dev               # runs on http://localhost:5000

# Frontend (new terminal)
cd client
npm install
npm run dev               # runs on http://localhost:5173
```

## Testing
With the server running: `cd server && npm test` (20 API tests covering register/login, auth protection, validation, search, date filter, pagination, summary, budget, CSV export, update, invalid/unknown IDs and delete).
Manual UI workflows tested: add, edit, delete, filter, validation errors, server-down message.

## Screenshots
_Add 2-3 screenshots here (main page, edit mode, validation error)._

## Known limitations
- No password reset or email verification
- JWT is stored in localStorage (simple, but not the most secure option)
- Monthly totals use UTC dates
- Currency is fixed to INR
- API tests run against the real database (each run leaves one test user behind)

## AI development experience – Code0
_Write this section yourself, based on what you really did. Use 3–5 entries in this format:_

### 1. <Task, e.g. Reviewing the Mongoose schema>
- **What I asked Code0:** 
- **What it suggested:** 
- **What I verified myself:** 
- **Outcome:** 
