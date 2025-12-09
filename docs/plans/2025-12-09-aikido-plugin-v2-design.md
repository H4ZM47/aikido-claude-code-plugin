# Aikido Plugin v2 - Feature Enhancement Design

**Date:** 2025-12-09
**Status:** Approved
**Version:** 2.0.0

## Overview

Comprehensive enhancement of the Aikido Claude Code plugin focusing on:
1. Configurable alerting modes for active development assistance
2. Full API coverage (18 new tools)
3. Reporting & analytics for periodic review
4. Developer workflow enhancements with auto-remediation
5. Git-based vulnerability analytics

## 1. Configurable Alerting Modes

### Configuration

```json
// .aikido.json (project root or ~/.claude/aikido.json)
{
  "alerting_mode": "passive",
  "git_analytics": {
    "enabled": true,
    "anonymize_authors": false,
    "include_external": false
  }
}
```

### Modes

| Mode | Behavior |
|------|----------|
| **passive** | No automatic checks. Issues only via explicit commands/tools. Default. |
| **contextual** | On session start, loads issues for current repo. Mentions issues when reading affected files. Non-blocking. |
| **proactive** | Hooks on Write/Edit to check vulnerable code paths. Warns on git staging. Suggests fixes before commit. |

### Implementation

- New skill: `aikido-monitor` handles mode logic
- `hooks/hooks.json` with conditional checks based on config
- Local issue cache (refreshed on session start, 5-min TTL)
- Config loader checks project → global → defaults

## 2. Expanded API Coverage

### New MCP Tools (18)

#### Domains/DAST
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `aikido_create_domain` | POST | `/domains` | Add domain for scanning |
| `aikido_start_domain_scan` | POST | `/domains/{id}/scan` | Trigger DAST scan |
| `aikido_remove_domain` | DELETE | `/domains/{id}` | Remove domain |

#### Custom SAST Rules
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `aikido_list_custom_rules` | GET | `/custom-rules` | List custom SAST rules |
| `aikido_get_custom_rule` | GET | `/custom-rules/{id}` | Get rule details |
| `aikido_create_custom_rule` | POST | `/custom-rules` | Create new rule |

#### Task Tracking
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `aikido_list_projects` | GET | `/task-tracking/projects` | List connected projects |
| `aikido_list_tasks` | GET | `/task-tracking/projects/{id}/tasks` | List tasks in project |
| `aikido_link_task_to_issue` | POST | `/task-tracking/link` | Link task to Aikido issue |

#### Teams
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `aikido_list_teams` | GET | `/teams` | List teams |
| `aikido_update_team` | PUT | `/teams/{id}` | Update team settings |
| `aikido_link_resource_to_team` | POST | `/teams/{id}/resources` | Assign repo/container to team |

#### Users
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `aikido_list_users` | GET | `/users` | List workspace users |
| `aikido_get_user` | GET | `/users/{id}` | Get user details |
| `aikido_update_user_rights` | PUT | `/users/{id}/rights` | Update permissions |

#### Virtual Machines
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `aikido_list_vms` | GET | `/virtual-machines` | List VMs |
| `aikido_vm_sbom` | GET | `/virtual-machines/{id}/licenses/export` | Export VM SBOM |

#### Zen Apps
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `aikido_list_zen_apps` | GET | `/zen/apps` | List Zen applications |
| `aikido_create_zen_app` | POST | `/zen/apps` | Create Zen app |
| `aikido_update_zen_app` | PUT | `/zen/apps/{id}` | Update Zen app config |

#### File Context
| Tool | Method | Description |
|------|--------|-------------|
| `aikido_file_issues` | GET | Query issues by file path (filters existing issues endpoint) |

#### Git Analytics
| Tool | Method | Description |
|------|--------|-------------|
| `aikido_blame_issue` | local | Run git blame on issue's affected file/lines |

### Total Tools: 31 (13 existing + 18 new)

## 3. Reporting & Analytics

### New Commands

| Command | Description |
|---------|-------------|
| `/aikido-trends` | Issue trends over time (new, fixed, aging) with weekly/monthly breakdown |
| `/aikido-hotspots` | Repos/files with highest vulnerability density |
| `/aikido-team-report` | Issues by team with ownership and SLA tracking |
| `/aikido-audit` | Compliance report with evidence for SOC2/NIS2/ISO27001 |

### New Agent: `aikido-analyst`

**Purpose:** Comprehensive reporting and trend analysis

**Capabilities:**
- Fetches activity log + issues + compliance data
- Computes derived metrics:
  - Fix velocity (MTTR)
  - Issue aging distribution
  - Week-over-week changes
  - Compliance score trends
- Generates executive summaries
- Outputs markdown tables for visualization

### Local Data Caching

```
.aikido/
├── config.json          # Resolved configuration
├── issue-cache.json     # Current issues (TTL: 5 min)
├── history.json         # Historical snapshots for trends
└── blame-cache.json     # Git blame results (invalidate on new commits)
```

**Snapshot strategy:**
- Auto-snapshot on `/aikido-status` runs
- Store: date, issue counts by severity, compliance scores
- Retain 90 days of daily snapshots

### Output Formats

- **Markdown** (default) - Displays in Claude
- **JSON** - For programmatic use
- **PDF** - Via `aikido_export_pdf` for formal reports

## 4. Developer Workflow Enhancements

### Auto-Remediation

| Feature | Description |
|---------|-------------|
| `/aikido-fix <issue-id>` | Fetch issue, suggest code fix, apply with confirmation |
| `aikido-fixer` agent | Analyzes vulnerable code, generates patches using CVE/CWE context |
| Inline suggestions | In contextual/proactive mode, shows fix availability |

**`aikido-fixer` agent workflow:**
1. Fetch issue details from Aikido
2. Read affected file(s)
3. Research CVE/CWE for remediation patterns
4. Generate minimal patch
5. Present diff for approval
6. Apply fix on confirmation

### Task Tracker Integration

| Feature | Description |
|---------|-------------|
| `/aikido-create-task <issue-id>` | Create task in Jira/Linear/GitHub Issues |
| `/aikido-link-task <issue-id> <task-url>` | Link existing task to issue |
| Auto-sync | Optionally update task status when issue closed |

### Git Workflow Integration

| Feature | Description |
|---------|-------------|
| Pre-commit hook | Warn if committing files with critical/high issues |
| `/aikido-pr-summary` | Generate security section for PR description |
| Branch comparison | Show new issues in current branch vs main |

### File-Level Context

| Feature | Description |
|---------|-------------|
| `/aikido-scan-file <path>` | All issues affecting a specific file |
| Contextual mentions | When reading files, agent mentions known issues |

## 5. Git-Based Vulnerability Analytics

### Commands

| Command | Description |
|---------|-------------|
| `/aikido-who-introduced <issue-id>` | Git blame to find author, commit, date of vulnerable code |
| `/aikido-author-stats` | Issues introduced per author, fix rate, time-to-fix |
| `/aikido-commit-risk` | Analyze commits for security impact |
| `/aikido-timeline` | Detection lag analysis (commit date vs detection date) |

### New Agent: `aikido-git-analyst`

**Purpose:** Cross-reference Aikido issues with git history

**Metrics computed:**
- **Introduction rate**: New vulns per commit/week/author
- **Detection lag**: Time between commit and Aikido detection
- **Fix velocity**: Time from detection to remediation
- **Hotspot authors**: Who touches high-risk files most
- **Recidivism**: Authors repeatedly introducing similar issues

**Privacy controls:**
```json
{
  "git_analytics": {
    "enabled": true,
    "anonymize_authors": false,
    "include_external": false
  }
}
```

### Blame Caching

- Cache in `.aikido/blame-cache.json`
- Key: `{file_path}:{line_range}:{commit_sha}`
- Invalidate when HEAD changes
- Reduces repeated git blame calls

## 6. Implementation Phases

### Phase 1: Core Infrastructure
- [ ] Config system (`.aikido.json` loader)
- [ ] Local cache directory setup
- [ ] Issue cache with TTL

### Phase 2: Alerting Modes
- [ ] `aikido-monitor` skill
- [ ] `hooks.json` for proactive mode
- [ ] Contextual file checking

### Phase 3: API Expansion
- [ ] Domains/DAST tools (3)
- [ ] Custom SAST tools (3)
- [ ] Task tracking tools (3)
- [ ] Teams tools (3)
- [ ] Users tools (3)
- [ ] VM tools (2)
- [ ] Zen tools (3)

### Phase 4: Reporting
- [ ] `/aikido-trends` command
- [ ] `/aikido-hotspots` command
- [ ] `/aikido-team-report` command
- [ ] `/aikido-audit` command
- [ ] `aikido-analyst` agent
- [ ] Historical snapshot system

### Phase 5: Developer Workflow
- [ ] `/aikido-fix` command
- [ ] `aikido-fixer` agent
- [ ] Task tracker commands
- [ ] `/aikido-pr-summary` command
- [ ] `/aikido-scan-file` command
- [ ] `aikido_file_issues` tool

### Phase 6: Git Analytics
- [ ] `aikido_blame_issue` tool
- [ ] `/aikido-who-introduced` command
- [ ] `/aikido-author-stats` command
- [ ] `/aikido-timeline` command
- [ ] `/aikido-commit-risk` command
- [ ] `aikido-git-analyst` agent
- [ ] Blame cache system

## 7. Summary

| Category | Items |
|----------|-------|
| Alerting Modes | 3 (passive, contextual, proactive) |
| New MCP Tools | 18 (→ 31 total) |
| New Commands | 13 |
| New Agents | 3 |
| New Skills | 1 |
| Config Files | `.aikido.json` |
| Cache Directory | `.aikido/` |

## 8. Success Criteria

- All 31 MCP tools tested against live API
- Alerting modes configurable and functional
- Trend analysis shows meaningful data after 1 week of snapshots
- Git blame correctly attributes 95%+ of issues
- Fix suggestions applicable without manual editing for common CVEs
