# Deploy SolarView on Vercel

The repository supports deploying both the Vite/React frontend and the FastAPI backend as a **single Vercel project from the repository root**, or as two separate Vercel projects.

## Option A: Single Vercel project (recommended)

In Vercel, add the Git repository as a project and set:

- **Root Directory:** `.` (repository root — leave empty)
- **Framework preset:** Other (configured by the root `vercel.json`)

The root `vercel.json` builds `Frontend` into `Frontend/dist`, routes `/api/*` and `/health` to the Python serverless entrypoint (`api/index.py`, which loads `Backend/main.py` and `requirements.txt`), and rewrites all other routes to `/index.html` for React Router. Leave `VITE_API_BASE_URL` unset so the frontend uses same-origin `/api/*` requests.

## Option B: Two separate Vercel projects

### 1. Deploy the backend

In Vercel, add the Git repository as a project and set:

- **Project name:** `solarview-api` (or another name you choose)
- **Root Directory:** `Backend`
- **Framework preset:** FastAPI / Python (detected from `main.py`)
- **Build command:** leave the default
- **Install command:** leave the default
- **Output directory:** leave the default

`Backend/main.py` exports the FastAPI object as `app`, and `Backend/requirements.txt` lists the Python dependencies. After the first deployment, copy its production URL, for example `https://solarview-api.vercel.app`.

## 2. Deploy the frontend

Add the same Git repository as a second Vercel project and set:

- **Project name:** `solarview-web` (or another name you choose)
- **Root Directory:** `Frontend`
- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variable:** `VITE_API_BASE_URL` = the backend production URL, with no trailing slash

The included `Frontend/vercel.json` sends client-side routes such as `/map` and `/cesium-viewer` back to the SPA entry page. In local development, leave `VITE_API_BASE_URL` unset; Vite's existing `/api` proxy continues to send calls to `http://127.0.0.1:8000`.

## 3. Set backend CORS

After the frontend has deployed, open the backend Vercel project's Environment Variables and set:

- `CORS_ORIGINS` = the exact production frontend origin, for example `https://solarview-web.vercel.app`
- `CORS_ORIGIN_REGEX` = leave empty for production-only access, or add a regex matching only the frontend's Vercel preview domains if preview deployments need API access

Keep the production origin exact. Do not use `*` for origins. Redeploy the backend after changing environment variables; Vercel applies environment changes to new deployments.

## 4. Confirm deployment

- Open `https://<backend-domain>/health`; it should return `{"status":"ok"}`.
- Open the frontend domain, search for or draw a small area, and test both analysis and the Cesium view.
- Check the browser console and Vercel function logs if an API call fails. A browser CORS message usually means `CORS_ORIGINS` does not exactly match the frontend origin.

## Runtime notes

- PVGIS and OpenStreetMap/Overpass requests need outbound network access. PVGIS failures use the labeled clear-sky fallback; Overpass can still rate-limit or time out.
- Vercel's Python runtime supports FastAPI and installs dependencies from `Backend/requirements.txt`. Native geospatial wheels are part of the dependency install, so the first backend build can take longer than the frontend build.
- Set `REQUEST_TIMEOUT` and `PVGIS_TIMEOUT_SECONDS` in the backend project's environment settings if you need different external-service limits. Keep the PVGIS timeout below the configured function duration.
