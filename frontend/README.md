# Frontend (Next.js)

Next.js App Router frontend for the LLM Evaluation Platform.

This UI replaces the legacy Streamlit interface with endpoint-specific views:

- Run Task
- Compare
- Recommendation
- Live Degradation
- Experiments

## Contract-Driven API Integration

The frontend uses `openapi-fetch` for typed requests and keeps API contracts in `src/lib/api/generated/openapi.ts`.

To regenerate contracts from the backend OpenAPI schema:

1. Start the backend API on `http://127.0.0.1:8000`.
2. Run:

```bash
npm run openapi:generate
```

To target a different OpenAPI endpoint, set `OPENAPI_URL` in the shell before running the script.

## Environment

Copy `.env.example` to `.env.local` and adjust values if needed:

- `NEXT_PUBLIC_API_BASE_URL`: Base URL for browser API calls.
- `OPENAPI_URL`: OpenAPI source used by the generation script.

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Quality Checks

```bash
npm run lint
npm run build
```
