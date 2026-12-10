# InsureHub Backend
Node.js + Express + MongoDB (Mongoose) + JWT. Runs WITHOUT MongoDB in in-memory/sample mode serving the 18 seed plans.
## Run
```
cp .env.example .env   # optional; no MongoDB needed for demo
npm install
npm start              # node src/server.js, PORT default 5000
npm run dev            # nodemon
npm run seed           # seeds MongoDB when MONGO_URI is set
```
## Demo accounts (work with no DB)
- customer: demo@insurehub.in / Demo1234
- admin: admin@insurehub.in / Admin1234
- agent: agent@insurehub.in / Agent1234
## Notes
- Razorpay is a TEST-mode stub (fake orders, no real charge). Nodemailer logs to console when SMTP is unset. Cloudinary falls back to local file path when unconfigured. Policy PDFs are marked "SAMPLE / DEMO POLICY — NOT REAL INSURANCE".
- Health: GET /api/health -> {status:'ok', mode:'in-memory'|'mongodb', timestamp}
