# Isolated C++ Runner Infrastructure

## Production (Docker + Piston)
1. Start the isolated Piston sandbox + broker:
   ```bash
   docker compose -f infra/runner/docker-compose.yml up -d
   ```
2. Install the GCC/C++ package inside Piston:
   ```bash
   curl -X POST http://127.0.0.1:2000/api/v2/packages -H 'Content-Type: application/json' -d '{"language":"cpp","version":"*"}'
   ```
3. Do not expose Piston port `2000` publicly; only expose the broker behind TLS + rate limiting.

## Local Development (MSYS2 / System `g++`)
For local workstation development without Docker, run:
```bash
npm run dev:runner
```
This starts `server/local-cpp-runner.mjs` (strictly bound to `127.0.0.1:2000`, `LOCAL_DEV_RUNNER=true`) alongside `server/runner-broker.mjs` (`127.0.0.1:8787`). It is for local development only and is not a multi-tenant production sandbox.
