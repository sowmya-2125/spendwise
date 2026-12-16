# SpendWise – Expense Tracker (MERN)

A full-stack expense tracker built with MongoDB, Express.js, React.js and Node.js.
It helps students and individuals record daily spending, set a monthly budget, and see where their money goes.

## Features
- **User accounts:** register and log in with JWT authentication and bcrypt-hashed passwords; each user only sees their own expenses
- **Expense CRUD:** add, view, edit and delete expenses (title, amount, category, date, note)
- **Monthly budget:** set a budget and see a progress bar that turns amber at 80% and red when exceeded
- **Search, filters and pagination:** search by title/note, filter by category and date range, paginated list with totals
- **Charts:** last 6 months spending chart (SVG) and spending by category (MongoDB aggregation)
- **CSV export** of the currently filtered expenses
- Server-side and client-side validation, loading/empty states, clear error messages, central error handling
- 25 automated API tests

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
git clone https://github.com/sowmya-2125/spendwise.git
cd spendwise

# Backend
cd server
npm install
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm run dev               # runs on http://localhost:5000

# Frontend (open a new terminal)
cd client
npm install
npm run dev               # runs on http://localhost:5173
```

Environment variables (`server/.env`):
- `PORT` – server port (5000)
- `MONGO_URI` – your MongoDB Atlas connection string, ending with `/spendwise`
- `JWT_SECRET` – a long random string. Generate one with:
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## How to use
1. Open http://localhost:5173 and create an account.
2. Add expenses using the form. Edit or delete them from the list.
3. Set a monthly budget in the budget panel.
4. Use search, category and date filters, then export the results as CSV.

## Testing
With the server running: `cd server && npm test`.
The 25 API tests cover register/login, auth protection, validation (empty body, missing fields, amount limits, invalid category, long title), search, date filter, pagination, summary, budget, CSV export, update, invalid/unknown IDs, delete, and ownership (another user cannot delete my expense).

Manual UI workflows tested: register, login, logout, add, edit, delete, filter, search, pagination, budget warning, CSV export, validation errors, expired/removed token.

## Screenshots
![Login page](screenshots/login.png)
![Dashboard with chart, budget and expenses](screenshots/dashboard.png)
![Budget warning when over budget](screenshots/budget-warning.png)
![Search, filters and pagination](screenshots/filters-pagination.png)
![Validation error](screenshots/validation-error.png)

## Known limitations
- No password reset or email verification
- No rate limiting on login; CORS is open to all origins (acceptable for development)
- JWT is stored in localStorage (simple, but not the most secure option)
- Monthly totals use UTC dates
- Currency is fixed to INR
- API tests run against the real database (each run leaves test users behind)

## AI development experience – Code0

I used Code0 (CodeZero) inside VS Code to understand, test and review my project. Code0 searched and read my repository files to answer my questions. I did not copy its answers blindly: for each task I checked the answer against my code or the running app, and I found and corrected mistakes in some of its answers.

### 1. Understanding the login and JWT flow
- **What I asked:** How login and JWT authentication work in this project and which files are involved.
- **What Code0 suggested:** It traced the flow from client/src/api.js through authRoutes.js and authController.js to middleware/auth.js, and explained that the token is signed with JWT_SECRET, expires in 7 days and is sent in the Authorization header.
- **What I verified myself:** I found the token in Local Storage, decoded it in the browser console and confirmed it expires 7 days after it is issued. I saw the Authorization header in the Network tab and confirmed that deleting the token sends me back to the login page. Codse0 did not mention that all /api/expenses routes are protected and that every query is filtered by the logged-in user, so I checked expenseRoutes.js and expenseController.js myself.
- **Outcome:** I can explain how registration, login, token storage and route protection work.

![Code0 login answer](screenshots/code0-login.png)
![Token in Local Storage](screenshots/check-token.png)

### 2. Tracing the monthly budget feature
- **What I asked:** Which files implement the monthly budget feature and how they connect.
- **What Code0 suggested:** It listed BudgetBar.jsx, Dashboard.jsx, api.js, authRoutes.js, authController.js and User.js, and described the flow from the Save budget form to the PUT /api/auth/budget request and the database.
- **What I verified myself:** I searched Dashboard.jsx for saveBudget and checked in the Network tab that the PUT request succeeds. Code0 said App.jsx wires saveBudget, but it is defined in Dashboard.jsx, so I corrected that.
- **Outcome:** I can explain the budget flow from the UI to the database.

![Code0 budget answer](screenshots/code0-budget.png)
![Budget request in Network tab](screenshots/check-budget-request.png)

### 3. Understanding the summary aggregation
- **What I asked:** What getSummary returns and how the $group aggregation works.
- **What Code0 suggested:** It explained the byCategory and monthly aggregations, $match, $sum and the response shape.
- **What I verified myself:** I compared its description with the real response in the Network tab. Its example showed a Rent category and months listed newest first, but my app has no Rent category and the monthly array is ordered oldest first with the current month last. It also called the chart a line chart, but it is an SVG column chart.
- **Outcome:** I understand $match, $group and $sum, and why the server fills empty months with 0 so the chart always has 6 columns.

![Code0 summary answer](screenshots/code0-summary.png)
![Summary response](screenshots/check-summary-response.png)

### 4. Edge cases for validation tests
- **What I asked:** Which edge cases I should test for expense validation and suggested tests for api.test.js.
- **What Code0 suggested:** A long list of cases grouped by create, update, delete, summary, CSV and authentication.
- **What I verified myself:** I compared each case with my schema and controllers. Several were wrong: it said amount 0.001 would be accepted, but my minimum is 0.01 so it returns 400; it said a missing category fails, but it defaults to "Other"; and its example tests passed false to my call() helper, which sends no token, so they would return 401. I wrote corrected tests and ran them.
- **Outcome:** I added 7 new tests (maximum amount, title longer than 100 characters, empty body, amount below minimum, non-numeric amount, default category, and an ownership test with a second user). All 25 tests pass.

![Code0 tests answer](screenshots/code0-tests.png)
![npm test result](screenshots/npm-test.png)

### 5. Code review and one improvement
- **What I asked:** A review of Expense.js and Dashboard.jsx for bugs, security issues and improvements.
- **What Code0 suggested:** Add a maximum amount, validate dates, add an index, add rate limiting, and some UI changes.
- **What I verified myself:** I checked each point against the code. Some were wrong: ExpenseForm.jsx already validates the title and amount and shows the server's real error message, and the categories list is duplicated in the client rather than imported. The maximum amount, rate limiting and future dates were valid points.
- **Outcome:** I added a maximum amount (10,000,000) in Expense.js, wrote a test for it, and confirmed in the app that a huge amount is rejected. I listed rate limiting and open CORS under known limitations.

![Code0 review answer](screenshots/code0-review.png)