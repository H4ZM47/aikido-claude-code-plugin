# Aikido Security Plugin for Claude Code (v2.0)

Claude Code plugin for integrating with the [Aikido Security API](https://apidocs.aikido.dev/) - comprehensive security tooling including vulnerability tracking, auto-remediation, compliance reporting, and git-based analytics.

## Features

- **34 MCP Tools** - Full API coverage for security operations
- **15 Slash Commands** - Quick access to common workflows
- **6 Specialized Agents** - Security review, remediation, and analytics
- **3 Alerting Modes** - Passive, contextual, and proactive security awareness
- **Git Integration** - Vulnerability attribution and detection lag analysis
- **Local Caching** - Issue cache with TTL, blame cache, historical snapshots

## Installation

### 1. Get Aikido API Credentials

1. Go to your Aikido workspace settings
2. Navigate to Integrations
3. Create new API credentials
4. Save the Client ID and Client Secret

### 2. Set Environment Variables

```bash
export AIKIDO_CLIENT_ID=your-client-id
export AIKIDO_CLIENT_SECRET=your-client-secret
```

### 3. Install the Plugin

```bash
# From the plugin directory
npm install
npm run build

# Add to Claude Code
claude plugin add /path/to/aikido-claude-code-plugin
```

## Configuration

Create `.aikido.json` in your project root or `~/.claude/aikido.json` globally:

```json
{
  "alerting_mode": "passive",
  "git_analytics": {
    "enabled": true,
    "anonymize_authors": false,
    "include_external": false
  },
  "cache": {
    "issue_ttl": 300,
    "blame_cache_enabled": true,
    "history_retention_days": 90
  }
}
```

### Alerting Modes

| Mode | Behavior |
|------|----------|
| **passive** | No automatic checks. Issues only via explicit commands/tools. Default. |
| **contextual** | On session start, loads issues for current repo. Mentions issues when reading affected files. |
| **proactive** | Hooks on Write/Edit to check vulnerable code paths. Warns before editing files with known issues. |

## MCP Tools (34 total)

### Core Security Tools (12)
| Tool | Description |
|------|-------------|
| `aikido_list_issues` | List security issues with filters (severity, type, repo, container, cloud) |
| `aikido_get_issue` | Get issue group details |
| `aikido_list_repos` | List connected code repositories |
| `aikido_export_sbom` | Export SBOM for a repository |
| `aikido_list_containers` | List container repositories |
| `aikido_get_container` | Get container details |
| `aikido_container_sbom` | Export container SBOM |
| `aikido_compliance` | Get compliance overview (SOC2, NIS2, ISO27001) |
| `aikido_list_clouds` | List connected cloud accounts |
| `aikido_list_ci_scans` | List CI scan results |
| `aikido_activity_log` | Get activity log |
| `aikido_export_pdf` | Generate PDF security report |

### Configuration & Cache Tools (4)
| Tool | Description |
|------|-------------|
| `aikido_get_config` | Get current plugin configuration |
| `aikido_set_alerting_mode` | Set alerting mode (passive/contextual/proactive) |
| `aikido_cache_status` | Get cache status and statistics |
| `aikido_clear_cache` | Clear cached data (issues, blame, or all) |

### Domains/DAST Tools (4)
| Tool | Description |
|------|-------------|
| `aikido_list_domains` | List domains configured for DAST scanning |
| `aikido_create_domain` | Add a domain for DAST scanning |
| `aikido_start_domain_scan` | Trigger a DAST scan |
| `aikido_remove_domain` | Remove a domain |

### Custom SAST Rules Tools (3)
| Tool | Description |
|------|-------------|
| `aikido_list_custom_rules` | List custom SAST rules |
| `aikido_get_custom_rule` | Get rule details |
| `aikido_create_custom_rule` | Create a custom SAST rule |

### Task Tracking Tools (3)
| Tool | Description |
|------|-------------|
| `aikido_list_projects` | List connected task tracking projects |
| `aikido_list_tasks` | List tasks in a project |
| `aikido_link_task_to_issue` | Link task to Aikido issue |

### Team Tools (3)
| Tool | Description |
|------|-------------|
| `aikido_list_teams` | List teams |
| `aikido_update_team` | Update team settings |
| `aikido_link_resource_to_team` | Assign resource to team |

### User Tools (3)
| Tool | Description |
|------|-------------|
| `aikido_list_users` | List workspace users |
| `aikido_get_user` | Get user details |
| `aikido_update_user_rights` | Update user permissions |

### VM Tools (2)
| Tool | Description |
|------|-------------|
| `aikido_list_vms` | List virtual machines |
| `aikido_vm_sbom` | Export VM SBOM |

### Zen Apps Tools (3)
| Tool | Description |
|------|-------------|
| `aikido_list_zen_apps` | List Zen applications |
| `aikido_create_zen_app` | Create Zen app |
| `aikido_update_zen_app` | Update Zen app |

### File & Git Tools (2)
| Tool | Description |
|------|-------------|
| `aikido_file_issues` | Get issues affecting a specific file |
| `aikido_blame_issue` | Git blame for vulnerability attribution |

## Slash Commands (15 total)

### Core Commands
| Command | Description |
|---------|-------------|
| `/aikido-issues [severity] [type] [repo]` | List security issues with optional filters |
| `/aikido-sbom <target> [format]` | Export SBOM for repo/container |
| `/aikido-status [scope]` | Security dashboard overview |

### Reporting Commands
| Command | Description |
|---------|-------------|
| `/aikido-trends [period]` | Issue trends over time (new, fixed, aging) |
| `/aikido-hotspots [scope]` | Repos/files with highest vulnerability density |
| `/aikido-team-report [team]` | Issues by team with SLA tracking |
| `/aikido-audit [standard]` | Compliance report with evidence for audits |

### Developer Workflow Commands
| Command | Description |
|---------|-------------|
| `/aikido-fix <issue-id>` | Auto-remediate a security issue |
| `/aikido-pr-summary` | Generate security section for PR description |
| `/aikido-scan-file <path>` | All issues affecting a specific file |
| `/aikido-create-task <issue-id>` | Create task in Jira/Linear/GitHub |

### Git Analytics Commands
| Command | Description |
|---------|-------------|
| `/aikido-who-introduced <issue-id>` | Git blame to find who introduced vulnerability |
| `/aikido-author-stats` | Issues introduced per author with fix rates |
| `/aikido-timeline` | Detection lag analysis (commit to detection time) |
| `/aikido-commit-risk` | Analyze recent commits for security risk |

## Agents (6 total)

### Security Review Agents
| Agent | Description |
|-------|-------------|
| **aikido-security-reviewer** | Reviews repo against Aikido findings, cross-refs with changed files |
| **aikido-dependency-auditor** | Analyzes SBOM for vulnerable dependencies |
| **aikido-compliance-reporter** | Generates compliance summaries for SOC2/NIS2/ISO27001 |

### Reporting & Analytics Agent
| Agent | Description |
|-------|-------------|
| **aikido-analyst** | Comprehensive reporting, trend analysis, and executive summaries |

### Developer Workflow Agent
| Agent | Description |
|-------|-------------|
| **aikido-fixer** | Analyzes vulnerable code and generates secure patches |

### Git Analytics Agent
| Agent | Description |
|-------|-------------|
| **aikido-git-analyst** | Cross-references issues with git history for attribution |

## Skills

| Skill | Description |
|-------|-------------|
| **aikido-monitor** | Manages alerting modes and contextual security awareness |

## Usage Examples

### List Critical Issues
```
/aikido-issues critical
```
Or use the tool directly:
```
Use aikido_list_issues with severity: "critical"
```

### Get Compliance Status
```
/aikido-audit soc2
```

### Auto-Fix a Vulnerability
```
/aikido-fix ISSUE-123
```

### Check File for Issues
```
/aikido-scan-file src/auth/login.ts
```

### Analyze Security Trends
```
/aikido-trends 30d
```

### Find Who Introduced a Vulnerability
```
/aikido-who-introduced ISSUE-123
```

## Local Cache Structure

The plugin maintains a local cache in `.aikido/`:

```
.aikido/
├── config.json          # Resolved configuration
├── issue-cache.json     # Current issues (TTL: 5 min default)
├── history.json         # Historical snapshots for trends
└── blame-cache.json     # Git blame results (invalidates on HEAD change)
```

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Type check
npm run typecheck

# Watch mode
npm run dev
```

## Architecture

```
src/
├── index.ts          # MCP server with 34 tools
├── client.ts         # Aikido API client
├── auth.ts           # OAuth 2.0 authentication
├── config.ts         # Configuration loader
├── cache.ts          # Cache manager
├── git-blame.ts      # Git blame utilities
├── types.ts          # TypeScript definitions
└── hooks/            # Hook scripts for alerting modes
    ├── utils.ts
    ├── session-start.ts
    ├── post-read.ts
    └── pre-edit.ts

commands/             # 15 slash command definitions
agents/               # 6 agent definitions
skills/               # Skill definitions
hooks/                # Hook configuration
```

## License

MIT
