# Security scanning

- SonarQube: static code quality/security analysis in Jenkins.
- Trivy filesystem scan: dependency/configuration vulnerability scanning.
- Trivy image scan: container image vulnerability scanning.

The starter pipeline fails on HIGH/CRITICAL findings. Review findings before changing the gate; do not blindly suppress vulnerabilities. Add secret scanning and IaC scanning (for example Gitleaks and Checkov) as Terraform is introduced.
