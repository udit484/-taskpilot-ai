# Kubernetes starter

Before applying:
1. Build and push frontend/backend images to your registry.
2. Replace `YOUR_REGISTRY/...` image references.
3. Create `taskpilot-secrets` in the `taskpilot` namespace with a `database-url` key.
4. Provision PostgreSQL and Redis separately (or add suitable manifests/Helm charts).
5. Configure frontend API URL for in-cluster ingress/service routing.
6. Add Ingress, TLS, NetworkPolicy, PodDisruptionBudget, autoscaling and non-root security context before production.

Apply namespace and manifests:
```bash
kubectl apply -f namespace.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f frontend-deployment.yaml
```
