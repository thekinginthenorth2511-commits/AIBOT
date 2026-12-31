# Nova AI Commerce

A complete responsive e-commerce demonstration built with HTML/CSS/vanilla JavaScript, FastAPI, Pydantic, and Google Gen AI SDK. The backend controls the product catalogue and Gemini context. The browser cart uses localStorage. No real payments or orders are processed.

## Architecture

- Frontend pages call FastAPI over HTTP.
- FastAPI loads `backend/products.json` and serves catalogue endpoints.
- `/api/ai/chat` and `/api/ai/recommend` send a backend-controlled catalogue context to Gemini.
- Gemini responses are parsed as JSON; product IDs are validated against the real catalogue.
- Frontend prices are display-only. Backend product prices remain authoritative.
- A floating assistant communicates only through FastAPI; credentials never reach frontend JavaScript.

## Stack

- HTML5, CSS3, Vanilla JavaScript
- Python 3.12+, FastAPI, Pydantic v2
- SlowAPI rate limiting
- Official `google-genai` SDK
- Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`)
- pytest and TestClient

## Structure

```text
ecommerce-ai/
├── backend/
│   ├── main.py, config.py, ai_service.py, product_service.py
│   ├── security.py, schemas.py, products.json, requirements.txt
├── frontend/
│   ├── index.html, products.html, cart.html, css/style.css
│   └── js/app.js, products.js, cart.js, ai-chat.js
├── tests/test_api.py
├── .env.example, .gitignore, requirements.txt, README.md
```

## Installation (Windows PowerShell)

```powershell
cd C:\Certification_04\project222\ecommerce-ai
py -3.12 -m venv .venv
Set-ExecutionPolicy -Scope Process Bypass
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

If an existing virtual environment is already in use, activate it instead of recreating it.

## Environment

Copy `.env.example` to `.env`. Add your key only to `.env`:

```powershell
Copy-Item .env.example .env
```

The exact model identifier is `gemini-3.1-flash-lite`, confirmed by the current official Google Gemini model list. Do not replace it with another model silently. The application uses the exact configured model and will not fall back.

## Run backend

```powershell
cd C:\Certification_04\project222\ecommerce-ai
.\.venv\Scripts\Activate.ps1
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

API docs: http://127.0.0.1:8000/docs  
Health: http://127.0.0.1:8000/health

## Run frontend

Serve the frontend with a local static server:

```powershell
cd C:\Certification_04\project222\ecommerce-ai\frontend
py -m http.server 5500 --bind 127.0.0.1
```

Open http://127.0.0.1:5500/index.html. CORS allows this origin by default.

## Render deployment

`render.yaml` defines:

- A Python Web Service named `nova-ai-commerce-api`
- A Static Site named `nova-ai-commerce-web`
- Backend start command `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
- Backend Python version pinned to `3.12.3`
- Backend health check `/health`
- Frontend build generation from `API_BASE_URL`

The static-site build runs from `frontend/`, reads `API_BASE_URL`, and generates
`frontend/js/config.js`. The local
`config.js` defaults to `http://127.0.0.1:8000`; production builds replace it with the
Render backend URL. Render must configure `GEMINI_API_KEY` as a secret environment
variable. Never place it in `config.js`, frontend JavaScript, or source control.

## API

- `GET /` service information
- `GET /health` health/configuration status
- `GET /api/products` optional `category`, `search`
- `GET /api/products/{product_id}`
- `GET /api/categories`
- `POST /api/ai/chat` JSON `{message, history}`
- `POST /api/ai/recommend` JSON `{budget, category, intent}`

## AI security and limits

- Strong backend system prompt and untrusted customer input handling
- Catalogue-only context from `products.json`
- Exact product ID validation after Gemini output
- Prices are always read from backend catalogue
- Empty messages rejected; 1000-character message limit
- Six-message history limit
- 300-token output limit, temperature 0.2
- Configurable 3000-character context limit
- 10/minute AI limit and 60/minute product limit per IP
- Timeout, quota, network, invalid response, and empty response handling
- Internal error details are not exposed; user-facing generic errors are returned
- API key and system prompt remain backend-only

## Testing

```powershell
cd C:\Certification_04\project222\ecommerce-ai
.\.venv\Scripts\Activate.ps1
python -m pytest tests/test_api.py -q
```

Tests mock Gemini calls and never consume API quota.

## Troubleshooting

- **AI unavailable:** add a valid key to `.env`. The app still serves products without a key.
- **Gemini quota exhausted:** wait for quota reset or use a project with available quota.
- **CORS error:** ensure frontend origin is listed in `FRONTEND_ORIGIN`.
- **Port in use:** stop the process using the port or change backend port and `API` in `frontend/js/app.js`.
- **Frontend cannot reach backend:** verify backend is running at `http://127.0.0.1:8000`.
- **Model unavailable:** verify the exact model identifier in official Google model documentation and update `.env` only when intentionally changing models.
