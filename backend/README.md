# Vami Backend

Production-hardened backend foundation for a Medium + Instagram style platform.

## What was added

- Resilient startup and graceful shutdown for Mongo/Redis.
- Liveness and readiness endpoints: `/livez`, `/readyz`.
- Prometheus metrics endpoint: `/metrics`.
- Request ID propagation via `x-request-id`.
- BullMQ queue runtime for media/feed/notification fan-out with worker consumers.
- Redis cache helpers for cache-aside flows.
- Docker and Compose setup for local infrastructure.
- Kubernetes manifests for API and worker deployments.
- Vitest + Supertest baseline tests and CI workflow.

## Run locally

```bash
pnpm install
cp .env.example .env.development
pnpm dev
```

## Run worker locally

```bash
pnpm worker:dev
```

## Run with Docker Compose

```bash
docker compose up --build
```

## Endpoints

- `GET /livez`: process liveness.
- `GET /readyz`: dependency readiness and status.
- `GET /metrics`: Prometheus-compatible metrics.

## Kubernetes

Apply manifests in `infrastructure/k8s` in this order:

1. `namespace.yaml`
2. `configmap.yaml`
3. create `vami-backend-secrets` secret with required values
4. `api-deployment.yaml`, `worker-deployment.yaml`, `service.yaml`, `hpa.yaml`, `pdb.yaml`

## Notes

Queue processors are intentionally stubs and must be replaced with real media/feed/notification business logic.
