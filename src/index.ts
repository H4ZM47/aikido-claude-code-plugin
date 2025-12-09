#!/usr/bin/env node
/**
 * Aikido Security MCP Server
 * Exposes Aikido API functionality to Claude Code via Model Context Protocol
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { AikidoClient } from './client.js';
import { configLoader, type AikidoConfig, type AlertingMode } from './config.js';
import { cacheManager } from './cache.js';
import { blameIssue } from './git-blame.js';
import type {
  IssueFilters,
  SBOMFormat,
  ComplianceStandard,
  ActivityAction,
  ReportType,
  Severity,
  CreateZenAppInput,
  UpdateZenAppInput,
} from './types.js';

// Initialize client (will throw if env vars missing)
let client: AikidoClient;
let config: AikidoConfig;

const server = new Server(
  {
    name: 'aikido-security',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Tool definitions
const tools = [
  {
    name: 'aikido_list_issues',
    description: 'List security issues from Aikido with optional filters',
    inputSchema: {
      type: 'object' as const,
      properties: {
        severity: {
          type: 'string',
          enum: ['critical', 'high', 'medium', 'low'],
          description: 'Filter by severity level',
        },
        issue_type: {
          type: 'string',
          enum: ['sast', 'sca', 'iac', 'secrets', 'dast', 'cspm', 'container'],
          description: 'Filter by issue type',
        },
        repository: {
          type: 'string',
          description: 'Filter by repository name',
        },
        container: {
          type: 'string',
          description: 'Filter by container name',
        },
        cloud: {
          type: 'string',
          description: 'Filter by cloud account',
        },
        limit: {
          type: 'number',
          description: 'Maximum results to return',
          default: 50,
        },
      },
    },
  },
  {
    name: 'aikido_get_issue',
    description: 'Get detailed information about a specific issue group',
    inputSchema: {
      type: 'object' as const,
      properties: {
        issue_id: {
          type: 'string',
          description: 'The issue group ID',
        },
      },
      required: ['issue_id'],
    },
  },
  {
    name: 'aikido_list_repos',
    description: 'List connected code repositories',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: {
          type: 'number',
          description: 'Maximum results to return',
          default: 50,
        },
      },
    },
  },
  {
    name: 'aikido_export_sbom',
    description: 'Export Software Bill of Materials (SBOM) for a repository',
    inputSchema: {
      type: 'object' as const,
      properties: {
        repo_id: {
          type: 'string',
          description: 'Repository ID',
        },
        format: {
          type: 'string',
          enum: ['spdx', 'cyclonedx'],
          description: 'SBOM format',
          default: 'spdx',
        },
      },
      required: ['repo_id'],
    },
  },
  {
    name: 'aikido_list_containers',
    description: 'List container repositories',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: {
          type: 'number',
          description: 'Maximum results to return',
          default: 50,
        },
      },
    },
  },
  {
    name: 'aikido_get_container',
    description: 'Get detailed information about a container',
    inputSchema: {
      type: 'object' as const,
      properties: {
        container_id: {
          type: 'string',
          description: 'Container ID',
        },
      },
      required: ['container_id'],
    },
  },
  {
    name: 'aikido_container_sbom',
    description: 'Export SBOM for a container',
    inputSchema: {
      type: 'object' as const,
      properties: {
        container_id: {
          type: 'string',
          description: 'Container ID',
        },
        format: {
          type: 'string',
          enum: ['spdx', 'cyclonedx'],
          description: 'SBOM format',
          default: 'spdx',
        },
      },
      required: ['container_id'],
    },
  },
  {
    name: 'aikido_compliance',
    description: 'Get compliance overview for a standard (SOC2, NIS2, ISO27001)',
    inputSchema: {
      type: 'object' as const,
      properties: {
        standard: {
          type: 'string',
          enum: ['soc2', 'nis2', 'iso27001'],
          description: 'Compliance standard',
        },
      },
      required: ['standard'],
    },
  },
  {
    name: 'aikido_list_clouds',
    description: 'List connected cloud accounts',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: {
          type: 'number',
          description: 'Maximum results to return',
          default: 50,
        },
      },
    },
  },
  {
    name: 'aikido_list_ci_scans',
    description: 'List CI scan results',
    inputSchema: {
      type: 'object' as const,
      properties: {
        repository: {
          type: 'string',
          description: 'Filter by repository name',
        },
        limit: {
          type: 'number',
          description: 'Maximum results to return',
          default: 50,
        },
      },
    },
  },
  {
    name: 'aikido_activity_log',
    description: 'Get activity log entries',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: {
          type: 'number',
          description: 'Maximum results to return',
          default: 50,
        },
        action_type: {
          type: 'string',
          enum: [
            'issue_created',
            'issue_fixed',
            'issue_ignored',
            'scan_completed',
            'repo_added',
            'repo_removed',
          ],
          description: 'Filter by action type',
        },
      },
    },
  },
  {
    name: 'aikido_export_pdf',
    description: 'Generate a PDF security report',
    inputSchema: {
      type: 'object' as const,
      properties: {
        report_type: {
          type: 'string',
          enum: ['security_overview', 'compliance', 'vulnerabilities'],
          description: 'Type of report to generate',
        },
      },
      required: ['report_type'],
    },
  },
  {
    name: 'aikido_get_config',
    description: 'Get current Aikido plugin configuration (alerting mode, cache settings, git analytics)',
    inputSchema: {
      type: 'object' as const,
      properties: {},
    },
  },
  {
    name: 'aikido_set_alerting_mode',
    description: 'Set the alerting mode for the plugin (passive, contextual, or proactive)',
    inputSchema: {
      type: 'object' as const,
      properties: {
        mode: {
          type: 'string',
          enum: ['passive', 'contextual', 'proactive'],
          description: 'Alerting mode: passive (explicit only), contextual (loads issues on session start), proactive (hooks on file changes)',
        },
      },
      required: ['mode'],
    },
  },
  {
    name: 'aikido_cache_status',
    description: 'Get cache status and statistics',
    inputSchema: {
      type: 'object' as const,
      properties: {},
    },
  },
  {
    name: 'aikido_clear_cache',
    description: 'Clear cached data (issues, blame)',
    inputSchema: {
      type: 'object' as const,
      properties: {
        type: {
          type: 'string',
          enum: ['all', 'issues', 'blame'],
          description: 'Cache type to clear',
          default: 'all',
        },
      },
    },
  },
  // ==================== Domains/DAST Tools ====================
  {
    name: 'aikido_list_domains',
    description: 'List domains configured for DAST scanning',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
    },
  },
  {
    name: 'aikido_create_domain',
    description: 'Add a domain for DAST scanning',
    inputSchema: {
      type: 'object' as const,
      properties: {
        domain: { type: 'string', description: 'Domain to add (e.g., example.com)' },
      },
      required: ['domain'],
    },
  },
  {
    name: 'aikido_start_domain_scan',
    description: 'Trigger a DAST scan for a domain',
    inputSchema: {
      type: 'object' as const,
      properties: {
        domain_id: { type: 'string', description: 'Domain ID' },
      },
      required: ['domain_id'],
    },
  },
  {
    name: 'aikido_remove_domain',
    description: 'Remove a domain from DAST scanning',
    inputSchema: {
      type: 'object' as const,
      properties: {
        domain_id: { type: 'string', description: 'Domain ID to remove' },
      },
      required: ['domain_id'],
    },
  },
  // ==================== Custom SAST Rules Tools ====================
  {
    name: 'aikido_list_custom_rules',
    description: 'List custom SAST rules',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
    },
  },
  {
    name: 'aikido_get_custom_rule',
    description: 'Get details of a custom SAST rule',
    inputSchema: {
      type: 'object' as const,
      properties: {
        rule_id: { type: 'string', description: 'Rule ID' },
      },
      required: ['rule_id'],
    },
  },
  {
    name: 'aikido_create_custom_rule',
    description: 'Create a custom SAST rule',
    inputSchema: {
      type: 'object' as const,
      properties: {
        name: { type: 'string', description: 'Rule name' },
        description: { type: 'string', description: 'Rule description' },
        pattern: { type: 'string', description: 'Regex pattern to match' },
        severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low'], description: 'Severity level' },
        language: { type: 'string', description: 'Programming language (e.g., javascript, python)' },
      },
      required: ['name', 'description', 'pattern', 'severity', 'language'],
    },
  },
  // ==================== Task Tracking Tools ====================
  {
    name: 'aikido_list_projects',
    description: 'List connected task tracking projects (Jira, Linear, GitHub Issues)',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
    },
  },
  {
    name: 'aikido_list_tasks',
    description: 'List tasks in a project',
    inputSchema: {
      type: 'object' as const,
      properties: {
        project_id: { type: 'string', description: 'Project ID' },
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
      required: ['project_id'],
    },
  },
  {
    name: 'aikido_link_task_to_issue',
    description: 'Link a task to an Aikido security issue',
    inputSchema: {
      type: 'object' as const,
      properties: {
        task_id: { type: 'string', description: 'Task ID' },
        issue_id: { type: 'string', description: 'Aikido issue ID' },
      },
      required: ['task_id', 'issue_id'],
    },
  },
  // ==================== Teams Tools ====================
  {
    name: 'aikido_list_teams',
    description: 'List teams in the workspace',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
    },
  },
  {
    name: 'aikido_update_team',
    description: 'Update team settings',
    inputSchema: {
      type: 'object' as const,
      properties: {
        team_id: { type: 'string', description: 'Team ID' },
        name: { type: 'string', description: 'New team name' },
        description: { type: 'string', description: 'New team description' },
      },
      required: ['team_id'],
    },
  },
  {
    name: 'aikido_link_resource_to_team',
    description: 'Assign a repository, container, or cloud account to a team',
    inputSchema: {
      type: 'object' as const,
      properties: {
        team_id: { type: 'string', description: 'Team ID' },
        resource_type: { type: 'string', enum: ['repository', 'container', 'cloud'], description: 'Resource type' },
        resource_id: { type: 'string', description: 'Resource ID' },
      },
      required: ['team_id', 'resource_type', 'resource_id'],
    },
  },
  // ==================== Users Tools ====================
  {
    name: 'aikido_list_users',
    description: 'List workspace users',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
    },
  },
  {
    name: 'aikido_get_user',
    description: 'Get user details',
    inputSchema: {
      type: 'object' as const,
      properties: {
        user_id: { type: 'string', description: 'User ID' },
      },
      required: ['user_id'],
    },
  },
  {
    name: 'aikido_update_user_rights',
    description: 'Update user permissions',
    inputSchema: {
      type: 'object' as const,
      properties: {
        user_id: { type: 'string', description: 'User ID' },
        role: { type: 'string', enum: ['admin', 'member', 'viewer'], description: 'User role' },
        teams: { type: 'array', items: { type: 'string' }, description: 'Team IDs to assign' },
      },
      required: ['user_id', 'role'],
    },
  },
  // ==================== VM Tools ====================
  {
    name: 'aikido_list_vms',
    description: 'List virtual machines',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
    },
  },
  {
    name: 'aikido_vm_sbom',
    description: 'Export SBOM for a virtual machine',
    inputSchema: {
      type: 'object' as const,
      properties: {
        vm_id: { type: 'string', description: 'VM ID' },
        format: { type: 'string', enum: ['spdx', 'cyclonedx'], description: 'SBOM format', default: 'spdx' },
      },
      required: ['vm_id'],
    },
  },
  // ==================== Zen Apps Tools ====================
  {
    name: 'aikido_list_zen_apps',
    description: 'List Zen runtime protection applications',
    inputSchema: {
      type: 'object' as const,
      properties: {
        limit: { type: 'number', description: 'Maximum results', default: 50 },
      },
    },
  },
  {
    name: 'aikido_create_zen_app',
    description: 'Create a Zen application for runtime protection',
    inputSchema: {
      type: 'object' as const,
      properties: {
        name: { type: 'string', description: 'Application name' },
        environment: { type: 'string', enum: ['production', 'staging', 'development'], description: 'Environment' },
      },
      required: ['name', 'environment'],
    },
  },
  {
    name: 'aikido_update_zen_app',
    description: 'Update a Zen application',
    inputSchema: {
      type: 'object' as const,
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        name: { type: 'string', description: 'New name' },
        environment: { type: 'string', enum: ['production', 'staging', 'development'], description: 'Environment' },
        status: { type: 'string', enum: ['active', 'inactive'], description: 'Status' },
      },
      required: ['app_id'],
    },
  },
  // ==================== File & Git Tools ====================
  {
    name: 'aikido_file_issues',
    description: 'Get security issues affecting a specific file',
    inputSchema: {
      type: 'object' as const,
      properties: {
        file_path: { type: 'string', description: 'File path to check' },
      },
      required: ['file_path'],
    },
  },
  {
    name: 'aikido_blame_issue',
    description: 'Run git blame on an issue to find who introduced the vulnerable code',
    inputSchema: {
      type: 'object' as const,
      properties: {
        file_path: { type: 'string', description: 'File path' },
        line_number: { type: 'number', description: 'Line number of the vulnerability' },
      },
      required: ['file_path'],
    },
  },
];

// Register tool list handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Register tool call handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'aikido_list_issues': {
        const filters: IssueFilters = {
          severity: args?.severity as IssueFilters['severity'],
          issue_type: args?.issue_type as IssueFilters['issue_type'],
          repository: args?.repository as string,
          container: args?.container as string,
          cloud: args?.cloud as string,
          limit: args?.limit as number,
        };

        // Check cache first
        let issues = cacheManager.getIssueCache(filters);
        let fromCache = false;

        if (!issues) {
          issues = await client.listIssues(filters);
          cacheManager.setIssueCache(issues, filters);
        } else {
          fromCache = true;
        }

        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              issues,
              meta: {
                count: issues.length,
                from_cache: fromCache,
                cache_ttl_seconds: config.cache.issue_ttl,
              },
            }, null, 2),
          }],
        };
      }

      case 'aikido_get_issue': {
        const issueId = args?.issue_id as string;
        const issue = await client.getIssueGroup(issueId);
        return {
          content: [{ type: 'text', text: JSON.stringify(issue, null, 2) }],
        };
      }

      case 'aikido_list_repos': {
        const repos = await client.listRepositories(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(repos, null, 2) }],
        };
      }

      case 'aikido_export_sbom': {
        const sbom = await client.exportRepositorySBOM(
          args?.repo_id as string,
          (args?.format as SBOMFormat) ?? 'spdx'
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(sbom, null, 2) }],
        };
      }

      case 'aikido_list_containers': {
        const containers = await client.listContainers(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(containers, null, 2) }],
        };
      }

      case 'aikido_get_container': {
        const container = await client.getContainer(args?.container_id as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(container, null, 2) }],
        };
      }

      case 'aikido_container_sbom': {
        const containerSbom = await client.exportContainerSBOM(
          args?.container_id as string,
          (args?.format as SBOMFormat) ?? 'spdx'
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(containerSbom, null, 2) }],
        };
      }

      case 'aikido_compliance': {
        const compliance = await client.getComplianceOverview(
          args?.standard as ComplianceStandard
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(compliance, null, 2) }],
        };
      }

      case 'aikido_list_clouds': {
        const clouds = await client.listClouds(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(clouds, null, 2) }],
        };
      }

      case 'aikido_list_ci_scans': {
        const scans = await client.listCIScans({
          repository: args?.repository as string,
          limit: args?.limit as number,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(scans, null, 2) }],
        };
      }

      case 'aikido_activity_log': {
        const activity = await client.getActivityLog({
          limit: args?.limit as number,
          action_type: args?.action_type as ActivityAction,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(activity, null, 2) }],
        };
      }

      case 'aikido_export_pdf': {
        const report = await client.exportPDFReport(args?.report_type as ReportType);
        return {
          content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
        };
      }

      case 'aikido_get_config': {
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              config,
              project_root: configLoader.getProjectRoot(),
              cache_dir: configLoader.getCacheDir(),
            }, null, 2),
          }],
        };
      }

      case 'aikido_set_alerting_mode': {
        const mode = args?.mode as AlertingMode;
        // Note: This only affects runtime config, not persisted file
        config.alerting_mode = mode;
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              success: true,
              alerting_mode: mode,
              note: 'Runtime config updated. To persist, update .aikido.json',
            }, null, 2),
          }],
        };
      }

      case 'aikido_cache_status': {
        const history = cacheManager.getHistory();
        const cachedIssues = cacheManager.getIssueCache();

        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              cache_dir: configLoader.getCacheDir(),
              issue_cache: {
                has_cached_data: cachedIssues !== null,
                cached_issue_count: cachedIssues?.length ?? 0,
                ttl_seconds: config.cache.issue_ttl,
              },
              blame_cache: {
                enabled: config.cache.blame_cache_enabled,
              },
              history: {
                snapshot_count: history.length,
                retention_days: config.cache.history_retention_days,
                oldest_snapshot: history.length > 0 ? history[history.length - 1].date : null,
                newest_snapshot: history.length > 0 ? history[0].date : null,
              },
            }, null, 2),
          }],
        };
      }

      case 'aikido_clear_cache': {
        const cacheType = (args?.type as string) ?? 'all';

        if (cacheType === 'all' || cacheType === 'issues') {
          cacheManager.invalidateIssueCache();
        }
        if (cacheType === 'all' || cacheType === 'blame') {
          cacheManager.invalidateBlameCache();
        }

        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              success: true,
              cleared: cacheType,
            }, null, 2),
          }],
        };
      }

      // ==================== Domains/DAST Handlers ====================
      case 'aikido_list_domains': {
        const domains = await client.listDomains(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(domains, null, 2) }],
        };
      }

      case 'aikido_create_domain': {
        const domain = await client.createDomain(args?.domain as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(domain, null, 2) }],
        };
      }

      case 'aikido_start_domain_scan': {
        const result = await client.startDomainScan(args?.domain_id as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      }

      case 'aikido_remove_domain': {
        await client.removeDomain(args?.domain_id as string);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, removed: args?.domain_id }, null, 2) }],
        };
      }

      // ==================== Custom SAST Rules Handlers ====================
      case 'aikido_list_custom_rules': {
        const rules = await client.listCustomRules(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(rules, null, 2) }],
        };
      }

      case 'aikido_get_custom_rule': {
        const rule = await client.getCustomRule(args?.rule_id as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(rule, null, 2) }],
        };
      }

      case 'aikido_create_custom_rule': {
        const newRule = await client.createCustomRule({
          name: args?.name as string,
          description: args?.description as string,
          pattern: args?.pattern as string,
          severity: args?.severity as Severity,
          language: args?.language as string,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(newRule, null, 2) }],
        };
      }

      // ==================== Task Tracking Handlers ====================
      case 'aikido_list_projects': {
        const projects = await client.listTaskProjects(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(projects, null, 2) }],
        };
      }

      case 'aikido_list_tasks': {
        const tasks = await client.listTasks(args?.project_id as string, args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(tasks, null, 2) }],
        };
      }

      case 'aikido_link_task_to_issue': {
        const link = await client.linkTaskToIssue(args?.task_id as string, args?.issue_id as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(link, null, 2) }],
        };
      }

      // ==================== Teams Handlers ====================
      case 'aikido_list_teams': {
        const teams = await client.listTeams(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(teams, null, 2) }],
        };
      }

      case 'aikido_update_team': {
        const updatedTeam = await client.updateTeam(args?.team_id as string, {
          name: args?.name as string | undefined,
          description: args?.description as string | undefined,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(updatedTeam, null, 2) }],
        };
      }

      case 'aikido_link_resource_to_team': {
        const teamResource = await client.linkResourceToTeam(
          args?.team_id as string,
          args?.resource_type as 'repository' | 'container' | 'cloud',
          args?.resource_id as string
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(teamResource, null, 2) }],
        };
      }

      // ==================== Users Handlers ====================
      case 'aikido_list_users': {
        const users = await client.listUsers(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(users, null, 2) }],
        };
      }

      case 'aikido_get_user': {
        const user = await client.getUser(args?.user_id as string);
        return {
          content: [{ type: 'text', text: JSON.stringify(user, null, 2) }],
        };
      }

      case 'aikido_update_user_rights': {
        const updatedUser = await client.updateUserRights(args?.user_id as string, {
          role: args?.role as 'admin' | 'member' | 'viewer',
          teams: args?.teams as string[] | undefined,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(updatedUser, null, 2) }],
        };
      }

      // ==================== VM Handlers ====================
      case 'aikido_list_vms': {
        const vms = await client.listVMs(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(vms, null, 2) }],
        };
      }

      case 'aikido_vm_sbom': {
        const vmSbom = await client.exportVMSBOM(
          args?.vm_id as string,
          (args?.format as SBOMFormat) ?? 'spdx'
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(vmSbom, null, 2) }],
        };
      }

      // ==================== Zen Apps Handlers ====================
      case 'aikido_list_zen_apps': {
        const zenApps = await client.listZenApps(args?.limit as number);
        return {
          content: [{ type: 'text', text: JSON.stringify(zenApps, null, 2) }],
        };
      }

      case 'aikido_create_zen_app': {
        const zenApp = await client.createZenApp({
          name: args?.name as string,
          environment: args?.environment as CreateZenAppInput['environment'],
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(zenApp, null, 2) }],
        };
      }

      case 'aikido_update_zen_app': {
        const updatedZenApp = await client.updateZenApp(args?.app_id as string, {
          name: args?.name as string | undefined,
          environment: args?.environment as UpdateZenAppInput['environment'],
          status: args?.status as UpdateZenAppInput['status'],
        });
        return {
          content: [{ type: 'text', text: JSON.stringify(updatedZenApp, null, 2) }],
        };
      }

      // ==================== File & Git Handlers ====================
      case 'aikido_file_issues': {
        const filePath = args?.file_path as string;
        // Get issues from cache or fetch fresh
        let allIssues = cacheManager.getIssueCache();
        if (!allIssues) {
          allIssues = await client.listIssues();
          cacheManager.setIssueCache(allIssues);
        }

        // Filter issues by file path
        const normalizedPath = filePath.replace(/\\/g, '/');
        const fileIssues = allIssues.filter((issue) => {
          if (!issue.file_path) return false;
          const issuePath = issue.file_path.replace(/\\/g, '/');
          return normalizedPath.endsWith(issuePath) || issuePath.endsWith(normalizedPath);
        });

        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              file_path: filePath,
              issue_count: fileIssues.length,
              issues: fileIssues,
            }, null, 2),
          }],
        };
      }

      case 'aikido_blame_issue': {
        const blameInfo = await blameIssue(
          args?.file_path as string,
          args?.line_number as number | undefined
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(blameInfo, null, 2) }],
        };
      }

      default:
        return {
          content: [{ type: 'text', text: `Unknown tool: ${name}` }],
          isError: true,
        };
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: 'text', text: `Error: ${message}` }],
      isError: true,
    };
  }
});

// Start server
async function main() {
  // Initialize configuration
  config = configLoader.getConfig();

  // Initialize cache directory
  cacheManager.initialize();

  try {
    client = AikidoClient.fromEnv();
  } catch (error) {
    console.error('Failed to initialize Aikido client:', error);
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
