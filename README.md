# Tast-Trek (CRUD App)

Quick setup:

1. Copy `.env.example` to `.env` and update values.
2. Install dependencies:

```bash
npm install
```

3. (Optional) Install dev dependencies if not installed automatically:

```bash
npm install --save-dev nodemon
```

4. Start the app:

```bash
npm run dev    # for development with nodemon
npm start      # for production
```

By default the app connects to `MONGODB_URI` from `.env` and uses `JWT_SECRET` for signing tokens.
