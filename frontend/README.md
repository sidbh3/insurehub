# InsureHub — Frontend

React + Vite (JavaScript) insurance marketplace frontend. Works fully offline in demo mode — when the backend at `VITE_API_URL` is unreachable, every read falls back to the fictional sample data in `src/data/samplePlans.js`.

## Setup

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
npm run preview  # preview the production build
```

Copy `.env.example` to `.env` to point at a backend:

```
VITE_API_URL=http://localhost:5000/api
```

## Demo accounts (work without a backend)

| Role | Email | Password |
| --- | --- | --- |
| Customer | demo@insurehub.in | Demo1234 |
| Admin | admin@insurehub.in | Admin1234 |
| Agent | agent@insurehub.in | Agent1234 |

One-click fill buttons are on the login page. Any other email + a 6+ character password also signs in as a demo customer.

## Routes

- `/` Home — hero, quick quote, categories, popular plans, provider comparison, calculators, FAQ
- `/quote/:category` — dynamic multi-step quote forms (health, car, bike, life, travel, family-health, business)
- `/compare` and `/plans` — plan cards, filters, compare up to 3 plans side by side
- `/login`, `/register`, `/forgot-password`
- `/dashboard` — customer dashboard (Overview / Policies / Renewals / Claims / Quotations / Profile)
- `/purchase/:planId` — 5-step checkout, Razorpay TEST MODE stub, sample policy PDF
- `/claim/new` — redirects into the dashboard claim flow
- `/admin` — admin analytics, customers, providers, plans CRUD, quotations, policies, claims, agents
- `/agent` — assigned leads, status updates, conversions, quotation history
- `/about`, `/contact`, `*` — 404

## Notes

- All providers, plans, premiums, claim-settlement ratios and ratings are **fictional sample data** — every plan card and the compare page carry a visible "Sample data — not a live offer" badge.
- Policy PDFs are clearly marked "SAMPLE / DEMO POLICY — NOT REAL INSURANCE".
- Auth, policies, claims and quotations persist to `localStorage` so the demo survives refreshes.
