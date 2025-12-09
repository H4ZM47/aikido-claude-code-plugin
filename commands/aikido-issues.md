---
name: aikido-issues
description: List security issues from Aikido with optional filters
arguments:
  - name: severity
    description: Filter by severity (critical, high, medium, low)
  - name: type
    description: Filter by issue type (sast, sca, iac, secrets, dast, cspm, container)
  - name: repo
    description: Filter by repository name
---

Query Aikido for security issues using the provided filters.

Use the `aikido_list_issues` MCP tool with these parameters:
- severity: $ARGUMENTS.severity (if provided)
- issue_type: $ARGUMENTS.type (if provided)
- repository: $ARGUMENTS.repo (if provided)
- limit: 50

Format the results as a markdown table with columns:
| Severity | Type | Title | Repository | Status |

Group critical and high severity issues at the top.
Include a summary count at the end: "Found X issues (Y critical, Z high)"
