# ConstructIQ — AI-Powered Multimodal Construction Management & Intelligence System

**Team Name:** InfraMind  
**Team Lead:** V. Hasini  
**Team Members:**
1. V. Hasini – Team Lead
2. Keerthi
3. Kanchana
4. Moditha Kruthi
5. Medha
6. Manju Bhargavi

A responsive React + Vite construction management SaaS dashboard featuring **Indian Rupee (INR / ₹)** financial formatting, live synchronized cost & task planning, printable project report export, CSV export, clearly labelled simulated inspection modules, and a secure backend-ready AI Copilot.

## Modules (All 6 Sidebar Pages)

1. **Dashboard** — KPI cards (Total Projects, Active Projects, Budget Overview in INR, Project Completion), Project Progress Chart, Budget Overview Trend (`₹ Crores`), Recent Activities, Safety Alerts, **Team InfraMind** roster card, and **Download Report** (printable HTML/PDF).
2. **Safety Monitoring** — Drag-and-drop site image upload (JPG/JPEG/PNG/WEBP), preview, replace/remove, loading state, sample PPE & safety observations, recommendations, and explicit **Simulated Results Only** disclaimer.
3. **Crack Detection** — Wall/building image upload, surface selector (`Concrete Wall`, `Brick Masonry`, `Column / Beam`, `Ceiling / Slab`), severity rating bar, indicators, recommendations, and **Structural Engineer Verification Required** disclaimer.
4. **Cost Estimation (INR)** — Material calculator (`Line Total = Quantity × Unit Price`), inline quantity editing, adjustable contingency slider (`0–25%`), Subtotal/Contingency/Grand Total, category donut chart, **Export CSV**, and `localStorage` persistence.
5. **Project Planning** — Create tasks assigned to Team InfraMind members, set priorities & deadlines, update status inline (`To Do` / `In Progress` / `Completed`), filter views, overdue flags, and live progress bar (`localStorage` persisted).
6. **ConstructIQ Copilot (AI Assistant)** — Multi-turn chat with clear `Live AI` vs `Demo Fallback` badges, backend API health check (`Check API`), structured answers with headings/bullets/comparison tables, live INR cost & task context, follow-up chips, and honest out-of-scope handling.

## Local Development

### 1. Frontend (React + Vite)
```powershell
npm install
npm.cmd run dev
```
Open `http://localhost:5173`. (In Command Prompt, use `npm run dev`.)

### 2. Optional Backend (for Live Google Gemini AI Chat)
Add your Google Gemini API key to `src/backend/.env` (see `src/backend/.env.example`; never expose keys in frontend `VITE_*` variables):
```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=5000
```
Then run:
```powershell
cd src\backend
npm install
npm start
```
The Vite dev server automatically proxies `/api/*` to `http://localhost:5000`.

## Deploying the Frontend to Vercel

1. Push your repository to **GitHub** (confirm `src/backend/.env` is NOT committed — it is listed in `.gitignore`).
2. Go to [vercel.com](https://vercel.com), sign in, and click **Add New → Project**.
3. Import your GitHub repository.
4. Confirm settings (auto-detected via `vercel.json`):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. *(Optional — only if you separately host `src/backend/` on Render/Railway/etc.)* Add environment variable:
   - `VITE_API_BASE_URL` = `https://your-backend-url.example.com` (public backend URL only — **never** add `OPENAI_API_KEY` as a `VITE_` variable).
6. Click **Deploy**.

## Current Limitations (Honest Status)
- **Safety Monitoring & Crack Detection** run in clearly labelled **Simulated Demo Mode** (no live computer-vision model connected in the frontend).
- **ConstructIQ Copilot** runs in **Demo Fallback Mode** until `src/backend/` is running with a valid `GEMINI_API_KEY` (and hosted separately when deployed to Vercel). Live web search is not attached, so Gemini cannot verify real-time market prices or breaking government updates.
- **Cost & Task Persistence** uses browser `localStorage` (not a shared cloud database).
- **Illustrative Data:** Sample KPIs, budgets, and material unit rates are for college project demonstration only.
