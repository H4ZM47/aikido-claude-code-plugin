---
name: aikido-status
description: Show security overview dashboard from Aikido
arguments:
  - name: scope
    description: Scope of status (all, repos, containers, compliance)
---

Generate a security status dashboard from Aikido.

Gather data using these MCP tools:
1. `aikido_list_issues` - Get issue counts by severity
2. `aikido_list_repos` - Get connected repositories count
3. `aikido_list_containers` - Get container count
4. `aikido_list_ci_scans` with limit=5 - Get recent scan results
5. If scope includes compliance: `aikido_compliance` for soc2, nis2, iso27001

Present a formatted dashboard:

```
## Aikido Security Status

### Issues by Severity
- Critical: X
- High: X
- Medium: X
- Low: X

### Coverage
- Repositories: X connected
- Containers: X monitored
- Cloud Accounts: X linked

### Recent Scans
| Repository | Status | Issues Found | Date |
|------------|--------|--------------|------|

### Compliance Scores (if requested)
- SOC 2: X%
- NIS2: X%
- ISO 27001: X%
```

Highlight any critical issues or compliance gaps that need attention.
