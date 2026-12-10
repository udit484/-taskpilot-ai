# TaskPilot AI

A GitHub-ready starter for an AI-assisted task management platform. This repository is deliberately structured so you can begin with Docker, Jenkins, security scanning, Kubernetes and monitoring while developing the product incrementally.

## Current starter capabilities

- React + Vite dashboard with task list and AI assistant UI (assistant is currently a clearly labelled demo UI).
- Express REST API with health and task CRUD endpoints.
- PostgreSQL + Prisma schema.
- Redis-backed worker foundation.
- Docker Compose for local development.
- Jenkins pipeline stages for install, tests, SonarQube analysis, Trivy scans and Docker image build.
- Prometheus metrics endpoint and Grafana provisioning.
- Kubernetes starter manifests.

**Not yet implemented:** production authentication, real OpenAI tool calling, Google OAuth/Calendar sync, team permissions, email delivery, production-grade secrets management and full cloud Terraform modules. Do not expose this starter publicly with real user data until these are implemented and reviewed.

## Prerequisites

- Docker Desktop with Compose
- Git
- Node.js 20+ (optional if using Docker only)

## Run locally

```bash
cp .env.example .env
docker compose up --build
```

Open:
- Frontend: http://localhost:5173
- API health: http://localhost:4000/health
- API tasks: http://localhost:4000/api/tasks
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001 (default local credentials: admin / admin)

Change the Grafana password before exposing Grafana beyond localhost.

## Useful commands

```bash
docker compose ps
docker compose logs -f backend
docker compose logs -f worker
docker compose down
docker compose down -v   # deletes local database volume
```

## API quick test

```bash
curl http://localhost:4000/health
curl http://localhost:4000/api/tasks
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Build Jenkins pipeline","priority":"high"}'
```

## Repository map

```text
frontend/          React + Vite UI
backend/           Express API, Prisma schema, tests
worker/            Redis/BullMQ background worker
jenkins/           Jenkinsfile
monitoring/        Prometheus and Grafana provisioning
kubernetes/        Kubernetes starter manifests
security/          SonarQube configuration
```

## Jenkins setup notes

1. Create a Jenkins agent with Docker CLI access and Node/Docker build prerequisites.
2. Install/configure SonarQube Scanner and add a Jenkins credential named `sonarqube-token`.
3. Configure the SonarQube server in Jenkins as `sonarqube`.
4. Ensure the Jenkins agent can access the Docker daemon.
5. Configure a registry credential named `docker-registry-creds` if you enable the image-push stage.
6. Set `DOCKER_IMAGE` and `IMAGE_TAG` as Jenkins parameters/environment variables.

The pipeline's image push is intentionally optional. A local build is the default.

## Monitoring notes

Prometheus scrapes `backend:4000/metrics` from the Compose network. Grafana is provisioned with Prometheus as a data source. Add dashboards and alert rules as the API grows.

## Kubernetes notes

The manifests are a starting point, not a production deployment. Update image names, resource limits, probes, ingress, secrets, persistent storage and security policies for your cluster. Never commit real credentials.

## Suggested next steps

1. Get `docker compose up --build` working.
2. Push this repository to GitHub.
3. Configure Jenkins webhook / multibranch pipeline.
4. Add SonarQube and Trivy quality/security gates.
5. Build and push images to Amazon ECR.
6. Deploy to a Kubernetes dev namespace.
7. Add Argo CD and Terraform after the basic pipeline is stable.
