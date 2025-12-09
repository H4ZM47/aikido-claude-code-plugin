/**
 * Aikido API client
 * Provides typed methods for all Aikido API endpoints
 */

import { AikidoAuth } from './auth.js';
import type {
  Issue,
  IssueGroup,
  IssueFilters,
  Repository,
  Container,
  Cloud,
  SBOMExport,
  SBOMFormat,
  ComplianceOverview,
  ComplianceStandard,
  CIScan,
  ActivityLogEntry,
  ActivityAction,
  PDFReport,
  ReportType,
  Domain,
  DomainScanResult,
  CustomRule,
  CreateCustomRuleInput,
  TaskProject,
  Task,
  TaskLink,
  Team,
  TeamResource,
  User,
  UserRights,
  VirtualMachine,
  ZenApp,
  CreateZenAppInput,
  UpdateZenAppInput,
} from './types.js';

export interface AikidoClientConfig {
  auth: AikidoAuth;
  baseUrl?: string;
}

export class AikidoClient {
  private auth: AikidoAuth;
  private baseUrl: string;

  constructor(config: AikidoClientConfig) {
    this.auth = config.auth;
    this.baseUrl = config.baseUrl ?? 'https://app.aikido.dev/api/public/v1';
  }

  /**
   * Create client from environment variables
   */
  static fromEnv(): AikidoClient {
    return new AikidoClient({
      auth: AikidoAuth.fromEnv(),
      baseUrl: process.env.AIKIDO_API_URL,
    });
  }

  /**
   * Make an authenticated request to the Aikido API
   */
  private async request<T>(
    method: string,
    path: string,
    params?: Record<string, unknown>
  ): Promise<T> {
    const token = await this.auth.getToken();
    const url = new URL(`${this.baseUrl}${path}`);

    // Add query params for GET requests
    if (params && method === 'GET') {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    const response = await fetch(url.toString(), {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: method !== 'GET' && params ? JSON.stringify(params) : undefined,
    });

    // Handle 401 by refreshing token and retrying once
    if (response.status === 401) {
      const newToken = await this.auth.refreshToken();
      const retryResponse = await fetch(url.toString(), {
        method,
        headers: {
          'Authorization': `Bearer ${newToken}`,
          'Content-Type': 'application/json',
        },
        body: method !== 'GET' && params ? JSON.stringify(params) : undefined,
      });

      if (!retryResponse.ok) {
        throw new Error(`Aikido API error: ${retryResponse.status}`);
      }
      return retryResponse.json() as Promise<T>;
    }

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Aikido API error: ${response.status} ${text}`);
    }

    return response.json() as Promise<T>;
  }

  // ==================== Issues ====================

  /**
   * List security issues with optional filters
   */
  async listIssues(filters?: IssueFilters): Promise<Issue[]> {
    return this.request<Issue[]>('GET', '/issues/export', filters as Record<string, unknown>);
  }

  /**
   * Get open issue groups
   */
  async listIssueGroups(limit?: number): Promise<IssueGroup[]> {
    return this.request<IssueGroup[]>('GET', '/open-issue-groups', { limit });
  }

  /**
   * Get issue group details
   */
  async getIssueGroup(issueId: string): Promise<IssueGroup> {
    return this.request<IssueGroup>('GET', `/issues/groups/${issueId}`);
  }

  // ==================== Repositories ====================

  /**
   * List connected code repositories
   */
  async listRepositories(limit?: number): Promise<Repository[]> {
    return this.request<Repository[]>('GET', '/repositories/code', { limit });
  }

  /**
   * Export SBOM for a repository
   */
  async exportRepositorySBOM(
    repoId: string,
    format: SBOMFormat = 'spdx'
  ): Promise<SBOMExport> {
    return this.request<SBOMExport>('GET', `/repositories/code/${repoId}/licenses/export`, {
      format,
    });
  }

  // ==================== Containers ====================

  /**
   * List container repositories
   */
  async listContainers(limit?: number): Promise<Container[]> {
    return this.request<Container[]>('GET', '/containers', { limit });
  }

  /**
   * Get container details
   */
  async getContainer(containerId: string): Promise<Container> {
    return this.request<Container>('GET', `/containers/${containerId}`);
  }

  /**
   * Export SBOM for a container
   */
  async exportContainerSBOM(
    containerId: string,
    format: SBOMFormat = 'spdx'
  ): Promise<SBOMExport> {
    return this.request<SBOMExport>('GET', `/containers/${containerId}/licenses/export`, {
      format,
    });
  }

  // ==================== Clouds ====================

  /**
   * List connected cloud accounts
   */
  async listClouds(limit?: number): Promise<Cloud[]> {
    return this.request<Cloud[]>('GET', '/clouds', { limit });
  }

  // ==================== Compliance ====================

  /**
   * Get compliance overview for a standard
   */
  async getComplianceOverview(
    standard: ComplianceStandard
  ): Promise<ComplianceOverview> {
    const endpoints: Record<ComplianceStandard, string> = {
      soc2: '/report/soc2/overview',
      nis2: '/report/nis2/overview',
      iso27001: '/report/iso27001/overview',
    };
    return this.request<ComplianceOverview>('GET', endpoints[standard]);
  }

  // ==================== CI/CD ====================

  /**
   * List CI scan results
   */
  async listCIScans(params?: {
    repository?: string;
    limit?: number;
  }): Promise<CIScan[]> {
    return this.request<CIScan[]>('GET', '/report/ciScans', params);
  }

  // ==================== Activity ====================

  /**
   * Get activity log
   */
  async getActivityLog(params?: {
    limit?: number;
    action_type?: ActivityAction;
  }): Promise<ActivityLogEntry[]> {
    return this.request<ActivityLogEntry[]>('GET', '/report/activityLog', params);
  }

  // ==================== Reports ====================

  /**
   * Export PDF report
   */
  async exportPDFReport(reportType: ReportType): Promise<PDFReport> {
    return this.request<PDFReport>('GET', '/report/export/pdf', {
      type: reportType,
    });
  }

  // ==================== Domains/DAST ====================

  /**
   * List domains for DAST scanning
   */
  async listDomains(limit?: number): Promise<Domain[]> {
    return this.request<Domain[]>('GET', '/domains', { limit });
  }

  /**
   * Add a domain for scanning
   */
  async createDomain(domain: string): Promise<Domain> {
    return this.request<Domain>('POST', '/domains', { domain });
  }

  /**
   * Trigger a DAST scan for a domain
   */
  async startDomainScan(domainId: string): Promise<DomainScanResult> {
    return this.request<DomainScanResult>('POST', `/domains/${domainId}/scan`);
  }

  /**
   * Remove a domain
   */
  async removeDomain(domainId: string): Promise<void> {
    return this.request<void>('DELETE', `/domains/${domainId}`);
  }

  // ==================== Custom SAST Rules ====================

  /**
   * List custom SAST rules
   */
  async listCustomRules(limit?: number): Promise<CustomRule[]> {
    return this.request<CustomRule[]>('GET', '/custom-rules', { limit });
  }

  /**
   * Get custom rule details
   */
  async getCustomRule(ruleId: string): Promise<CustomRule> {
    return this.request<CustomRule>('GET', `/custom-rules/${ruleId}`);
  }

  /**
   * Create a custom SAST rule
   */
  async createCustomRule(rule: CreateCustomRuleInput): Promise<CustomRule> {
    return this.request<CustomRule>('POST', '/custom-rules', rule as unknown as Record<string, unknown>);
  }

  // ==================== Task Tracking ====================

  /**
   * List connected task tracking projects
   */
  async listTaskProjects(limit?: number): Promise<TaskProject[]> {
    return this.request<TaskProject[]>('GET', '/task-tracking/projects', { limit });
  }

  /**
   * List tasks in a project
   */
  async listTasks(projectId: string, limit?: number): Promise<Task[]> {
    return this.request<Task[]>('GET', `/task-tracking/projects/${projectId}/tasks`, { limit });
  }

  /**
   * Link a task to an Aikido issue
   */
  async linkTaskToIssue(taskId: string, issueId: string): Promise<TaskLink> {
    return this.request<TaskLink>('POST', '/task-tracking/link', {
      task_id: taskId,
      issue_id: issueId,
    });
  }

  // ==================== Teams ====================

  /**
   * List teams
   */
  async listTeams(limit?: number): Promise<Team[]> {
    return this.request<Team[]>('GET', '/teams', { limit });
  }

  /**
   * Update team settings
   */
  async updateTeam(teamId: string, data: { name?: string; description?: string }): Promise<Team> {
    return this.request<Team>('PUT', `/teams/${teamId}`, data);
  }

  /**
   * Link a resource to a team
   */
  async linkResourceToTeam(
    teamId: string,
    resourceType: 'repository' | 'container' | 'cloud',
    resourceId: string
  ): Promise<TeamResource> {
    return this.request<TeamResource>('POST', `/teams/${teamId}/resources`, {
      resource_type: resourceType,
      resource_id: resourceId,
    });
  }

  // ==================== Users ====================

  /**
   * List workspace users
   */
  async listUsers(limit?: number): Promise<User[]> {
    return this.request<User[]>('GET', '/users', { limit });
  }

  /**
   * Get user details
   */
  async getUser(userId: string): Promise<User> {
    return this.request<User>('GET', `/users/${userId}`);
  }

  /**
   * Update user permissions
   */
  async updateUserRights(userId: string, rights: UserRights): Promise<User> {
    return this.request<User>('PUT', `/users/${userId}/rights`, rights as unknown as Record<string, unknown>);
  }

  // ==================== Virtual Machines ====================

  /**
   * List virtual machines
   */
  async listVMs(limit?: number): Promise<VirtualMachine[]> {
    return this.request<VirtualMachine[]>('GET', '/virtual-machines', { limit });
  }

  /**
   * Export SBOM for a VM
   */
  async exportVMSBOM(vmId: string, format: SBOMFormat = 'spdx'): Promise<SBOMExport> {
    return this.request<SBOMExport>('GET', `/virtual-machines/${vmId}/licenses/export`, {
      format,
    });
  }

  // ==================== Zen Apps ====================

  /**
   * List Zen applications
   */
  async listZenApps(limit?: number): Promise<ZenApp[]> {
    return this.request<ZenApp[]>('GET', '/zen/apps', { limit });
  }

  /**
   * Create a Zen app
   */
  async createZenApp(app: CreateZenAppInput): Promise<ZenApp> {
    return this.request<ZenApp>('POST', '/zen/apps', app as unknown as Record<string, unknown>);
  }

  /**
   * Update a Zen app
   */
  async updateZenApp(appId: string, updates: UpdateZenAppInput): Promise<ZenApp> {
    return this.request<ZenApp>('PUT', `/zen/apps/${appId}`, updates as unknown as Record<string, unknown>);
  }
}
