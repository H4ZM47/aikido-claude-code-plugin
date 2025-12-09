# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Claude Code plugin for integrating with the [Aikido Security API](https://apidocs.aikido.dev/) to perform code security checks and ingest security findings for software repositories. The plugin enables developers to access Aikido's security scanning capabilities (SAST, SCA, secrets detection, SBOM generation, vulnerability tracking) directly from Claude Code.

## Plugin Structure

```
aikido-claude-code-plugin/
├── .claude-plugin/
│   └── plugin.json          # Plugin manifest (required)
├── commands/                 # Slash commands (markdown with frontmatter)
├── agents/                   # Specialized security subagents
├── skills/                   # Agent Skills for autonomous invocation
├── hooks/                    # Event handlers (hooks.json)
├── src/                      # TypeScript source code
│   ├── api/                  # Aikido API client
│   ├── mcp/                  # MCP server implementation
│   └── utils/                # Shared utilities
├── .mcp.json                 # MCP server configuration
└── scripts/                  # Build and helper scripts
```

## Development Commands

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run tests
npm test

# Run single test file
npm test -- <test-file-path>

# Lint
npm run lint

# Type check
npm run typecheck

# Local plugin testing
claude /plugin marketplace add .
```

## Aikido API Integration

**Base URL:** `https://apidocs.aikido.dev/`

**Authentication:** Token-based via `AIKIDO_API_TOKEN` environment variable

**Key Endpoints:**
- `/issues` - Security vulnerabilities and findings
- `/repositories` - Connected code repositories
- `/sbom` - Software Bill of Materials export
- `/scans` - CI/CD scan results
- `/domains` - Web domain security scanning
- `/clouds` - Cloud infrastructure connections (AWS)

## Architecture

### MCP Server
The plugin exposes Aikido functionality through an MCP (Model Context Protocol) server, allowing Claude to:
- Query security issues by severity, type, or repository
- Fetch SBOM data for dependency analysis
- Retrieve scan results from CI pipelines
- Trigger domain security scans

### Commands
Slash commands for common operations:
- `/aikido-issues` - List security issues with filters
- `/aikido-scan` - Check scan status or trigger new scans
- `/aikido-sbom` - Generate/export SBOM

### Agents
Specialized subagents for security tasks:
- `security-reviewer` - Analyzes code changes against Aikido findings
- `vulnerability-assessor` - Provides context on CVEs and remediation

## Environment Variables

```bash
AIKIDO_API_TOKEN=<your-api-token>   # Required: API authentication
AIKIDO_WORKSPACE_ID=<workspace-id>  # Optional: Default workspace
```

## Testing

Tests use the Aikido API sandbox or mock responses. Set `AIKIDO_TEST_MODE=true` to use mocked data.

## Resources

- [Aikido API Reference](https://apidocs.aikido.dev/)
- [Aikido Documentation](https://help.aikido.dev)
- [Claude Code Plugins Guide](https://code.claude.com/docs/en/plugins.md)
- [MCP Documentation](https://code.claude.com/docs/en/mcp.md)
