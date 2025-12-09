# Aikido Claude Code Plugin - Design Document

**Date:** 2025-12-09
**Status:** Approved
**Epic:** aikido-e69

## Overview

Claude Code plugin for integrating with the Aikido Security API to perform code security checks and ingest security findings for software repositories.

## Architecture

```
aikido-claude-code-plugin/
├── .claude-plugin/
│   └── plugin.json           # Plugin manifest
├── src/
│   ├── index.ts              # MCP server entry point
│   ├── auth.ts               # OAuth token management
│   ├── client.ts             # Aikido API client
│   └── tools/                # MCP tool implementations
│       ├── issues.ts
│       ├── repositories.ts
│       ├── containers.ts
│       ├── compliance.ts
│       ├── clouds.ts
│       ├── ci-scans.ts
│       └── reports.ts
├── commands/                  # Slash commands
│   ├── aikido-issues.md
│   ├── aikido-sbom.md
│   └── aikido-status.md
├── agents/                    # Specialized agents
│   ├── aikido-security-reviewer.md
│   ├── aikido-dependency-auditor.md
│   └── aikido-compliance-reporter.md
├── package.json
├── tsconfig.json
└── .mcp.json                  # MCP server config
```

## MCP Tools (13 read-only)

### Issues
| Tool | Description | Parameters |
|------|-------------|------------|
| `aikido_list_issues` | Query security vulnerabilities | `severity`, `issue_type`, `repository`, `container`, `cloud`, `limit` |
| `aikido_get_issue` | Get issue group details | `issue_id` |

**Issue types:** `sast`, `sca`, `iac`, `secrets`, `dast`, `cspm`, `container`

### Repositories
| Tool | Description | Parameters |
|------|-------------|------------|
| `aikido_list_repos` | List connected repositories | `limit` |
| `aikido_export_sbom` | Generate SBOM for repo | `repo_id`, `format` |

### Containers
| Tool | Description | Parameters |
|------|-------------|------------|
| `aikido_list_containers` | List container repositories | `limit` |
| `aikido_get_container` | Get container details | `container_id` |
| `aikido_container_sbom` | Export container SBOM | `container_id`, `format` |

### Compliance
| Tool | Description | Parameters |
|------|-------------|------------|
| `aikido_compliance` | Get compliance overview | `standard` (soc2/nis2/iso27001) |

### Cloud
| Tool | Description | Parameters |
|------|-------------|------------|
| `aikido_list_clouds` | List connected cloud accounts | `limit` |

### CI/CD & Activity
| Tool | Description | Parameters |
|------|-------------|------------|
| `aikido_list_ci_scans` | List CI scan results | `repo`, `limit` |
| `aikido_activity_log` | Get activity log | `limit`, `action_type` |

### Reports
| Tool | Description | Parameters |
|------|-------------|------------|
| `aikido_export_pdf` | Generate PDF security report | `report_type` |

## Slash Commands

### /aikido-issues
List security issues with filters. Displays as formatted table with ID, Severity, Title, Repository, Status.

### /aikido-sbom
Export SBOM for a repository or container. Supports SPDX and CycloneDX formats.

### /aikido-status
Quick overview dashboard: issue counts by severity, recent scans, compliance scores.

## Agents

### aikido-security-reviewer
Reviews current repository against Aikido findings:
1. Identifies repo from git remote
2. Queries open issues for that repo
3. Cross-references with staged/changed files
4. Highlights relevant vulnerabilities with remediation suggestions

### aikido-dependency-auditor
Analyzes SBOM data for the current project:
1. Exports SBOM for current repo
2. Identifies vulnerable dependencies
3. Suggests version upgrades or alternatives

### aikido-compliance-reporter
Generates compliance summaries:
1. Fetches SOC2/NIS2/ISO27001 compliance data
2. Formats as executive summary
3. Highlights gaps and remediation priorities

## Authentication

OAuth 2.0 Client Credentials flow:
1. Exchange `AIKIDO_CLIENT_ID` + `AIKIDO_CLIENT_SECRET` for access token
2. Cache token in memory (3600s expiry)
3. Auto-refresh on 401 response

**Endpoint:** `POST https://app.aikido.dev/api/oauth/token`

## Environment Variables

```bash
AIKIDO_CLIENT_ID=<client-id>       # Required
AIKIDO_CLIENT_SECRET=<secret>      # Required
```

## Error Handling

| Code | Action |
|------|--------|
| 401 | Refresh token, retry once |
| 4xx | Return error message to Claude |
| 5xx | Return "Aikido API unavailable" |

## Implementation Order

1. `aikido-1dx` - TypeScript scaffold
2. `aikido-b0w` - OAuth auth module
3. `aikido-c6h` - API client
4. `aikido-2ji` - MCP server + tools
5. `aikido-pvz` - Slash commands
6. `aikido-fws` - Agents
7. `aikido-xle` - Plugin manifest + MCP config

## Tech Stack

- TypeScript 5.x
- @modelcontextprotocol/sdk
- Node.js fetch API
- ESM modules
