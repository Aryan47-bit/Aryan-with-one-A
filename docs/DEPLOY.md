# AryanOS Deployment Guide

## 1. Frontend Deployment on Vercel (`aryanos-dist/`)
`vercel.json` is preconfigured for Vercel:
- **Build Command**: `npm run build`
- **Output Directory**: `aryanos-dist`
- **Install Command**: `npm ci`
- **Static Portfolio Routes**: `/portfolio/`, `/projects/`, `/resume/`, and `/contact/` serve prerendered HTML directly without SPA rewriting, while `/`, `/desktop`, and desktop deep links rewrite to `/index.html`.
- **Node Version**: `package.json` specifies `24.x` (select Node 24 in Vercel Project Settings if not auto-detected).
- **Optional Environment Variable** (if you connect a CodeLab C++ runner):
  - `VITE_RUNNER_API_BASE` = `https://runner.yourdomain.com` (public broker URL only — never put `RUNNER_TOKEN` or secrets in `VITE_*` variables).

Without `VITE_RUNNER_API_BASE`, everything in AryanOS works on Vercel except remote C++ compilation (Python runs locally via Pyodide; C++ shows `Runner offline`).

---

## 2. Code Runner Backend Deployment (Linux VPS + Docker + Piston)
Do **not** deploy the C++ runner inside Vercel Serverless Functions. Run it on an independent Linux VM/VPS (Hetzner, DigitalOcean, AWS EC2, Oracle Cloud, etc.) with Docker & cgroups:

### Step A — Start Piston + Broker on the VPS
```bash
git clone <your-repo-url> aryanos
cd aryanos
ALLOWED_WEB_ORIGIN=https://your-site.vercel.app docker compose -f infra/runner/docker-compose.yml up -d
```

### Step B — Install the C++ Compiler Package Inside Piston
```bash
curl -X POST http://127.0.0.1:2000/api/v2/packages \
  -H "Content-Type: application/json" \
  -d '{"language":"cpp","version":"*"}'
```
Verify it shows up:
```bash
curl http://127.0.0.1:2000/api/v2/runtimes
```

### Step C — Put HTTPS + Rate Limiting in Front of Port `8787`
`docker-compose.yml` binds the broker to `127.0.0.1:8787` and keeps Piston (`2000`) private. Use Caddy (or Nginx) on the VPS to expose `https://runner.yourdomain.com` over TLS:
```caddyfile
runner.yourdomain.com {
    reverse_proxy 127.0.0.1:8787
}
```

### Step D — Connect Vercel to Your Broker
In Vercel → **Project Settings → Environment Variables**, add:
- `VITE_RUNNER_API_BASE=https://runner.yourdomain.com`
Redeploy Vercel. CodeLab will automatically query `https://runner.yourdomain.com/api/capabilities` and enable C++17/C++20.

### Incident Disable Switch
On the VPS, stop the runner or set `RUNNER_ENABLED=false` in `infra/runner/docker-compose.yml` and restart the broker container:
```bash
docker compose -f infra/runner/docker-compose.yml stop
```
