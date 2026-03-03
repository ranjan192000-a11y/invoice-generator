# Document History API (MongoDB)

Express API that stores document history (Invoice, Agreement, Timeline, Lead Sheet) in MongoDB.

## Setup

1. **MongoDB**
   - Local: install [MongoDB Community](https://www.mongodb.com/try/download/community) and run it, or
   - Cloud: create a free cluster at [MongoDB Atlas](https://cloud.mongodb.com), get the connection string.

2. **Install and run**

   ```bash
   cd server
   cp .env.example .env
   # Edit .env and set MONGODB_URI (e.g. mongodb://127.0.0.1:27017/business-doc-history or your Atlas URI)
   npm install
   npm run dev
   ```

   API runs at `http://localhost:3001` (or `PORT` in `.env`).

3. **Frontend**
   - In the project root, create `.env` with:
     ```env
     VITE_HISTORY_API_URL=http://localhost:3001
     ```
   - Restart the Vite dev server (`npm run dev`). History will use MongoDB instead of localStorage.

## Endpoints

- `GET /api/history/:docType` — list entries (`invoice` | `agreement` | `timeline` | `leadsheet`)
- `GET /api/history/:docType/:id` — get one entry
- `POST /api/history/:docType` — create (body: `{ label, company, data, meta? }`)
- `PATCH /api/history/:docType/:id` — update (e.g. rename; body: `{ label }`)
- `DELETE /api/history/:docType/:id` — delete

## Health

- `GET /health` — returns `{ ok: true }` when server and DB are up.
