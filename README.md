# WholesaleERP Starter

## Run

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

pip install -r requirements.txt
uvicorn app.main:app --reload

Here's a simple README you can save as `README.md` in the project root (`D:\shop\WholesaleERP_Starter\README.md`):

```markdown
# Wholesale ERP — Getting Started

## Backend (FastAPI)

1. Open a terminal in `backend/`
2. Install dependencies (only needed once, or after requirements.txt changes):
   ```
   python -m pip install -r requirements.txt
   ```
3. Start the API server:
   ```
   python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
   ```
4. Backend is now running at http://127.0.0.1:8000
   API docs: http://127.0.0.1:8000/docs

## Frontend (React + Vite)

1. Open a terminal in `frontend/`
2. Install dependencies (only needed once, or after package.json changes):
   ```
   npm install
   ```
3. Start the dev server:
   ```
   npm run dev
   ```
4. Frontend is now running at http://localhost:5173 (Vite will pick another port like 5174 if 5173 is busy — check the terminal output).

## Notes

- Run the backend first, then the frontend — the frontend calls the API at the URL set in `frontend/.env` (`VITE_API_URL`, defaults to `http://127.0.0.1:8000`).
- The database is a local SQLite file (`backend/shop.db`) — no separate database server needed.
- To stop either server, press `Ctrl+C` in its terminal.
```

One thing worth noting for accuracy: on this machine the backend was actually run using the global Python 3.13 install (`python` on your PATH) rather than the `backend/venv` folder, since that venv didn't have the required packages installed. If `python -m pip install -r requirements.txt` in step 2 doesn't land in the right environment when you try it, run `python --version` first to confirm it resolves to Python 3.13, or point explicitly at it.
```
