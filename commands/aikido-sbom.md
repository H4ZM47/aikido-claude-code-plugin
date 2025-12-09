---
name: aikido-sbom
description: Export Software Bill of Materials for a repository or container
arguments:
  - name: target
    description: Repository or container name/ID
  - name: format
    description: Output format (spdx or cyclonedx, default spdx)
---

Generate a Software Bill of Materials (SBOM) for the specified target.

First, determine if the target is a repository or container:
1. Use `aikido_list_repos` to check if target matches a repository
2. If not found, use `aikido_list_containers` to check containers

Then export the SBOM:
- For repositories: use `aikido_export_sbom` with repo_id and format
- For containers: use `aikido_container_sbom` with container_id and format

Present a summary of the SBOM including:
- Total number of dependencies
- Dependencies by license type
- Any dependencies with known vulnerabilities (cross-reference with aikido_list_issues if needed)
