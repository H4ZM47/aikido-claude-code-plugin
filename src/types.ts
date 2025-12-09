/**
 * Aikido API type definitions
 */

// Issue types
export type IssueType = 'sast' | 'sca' | 'iac' | 'secrets' | 'dast' | 'cspm' | 'container';
export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type IssueStatus = 'open' | 'ignored' | 'fixed';

export interface Issue {
  id: string;
  title: string;
  description?: string;
  severity: Severity;
  issue_type: IssueType;
  status: IssueStatus;
  repository?: string;
  container?: string;
  cloud?: string;
  file_path?: string;
  line_number?: number;
  cve_id?: string;
  created_at: string;
  updated_at: string;
}

export interface IssueGroup {
  id: string;
  title: string;
  description?: string;
  severity: Severity;
  issue_type: IssueType;
  issue_count: number;
  affected_resources: string[];
  first_seen: string;
  last_seen: string;
}

export interface IssueFilters {
  severity?: Severity;
  issue_type?: IssueType;
  repository?: string;
  container?: string;
  cloud?: string;
  status?: IssueStatus;
  limit?: number;
}

// Repository types
export interface Repository {
  id: string;
  name: string;
  full_name: string;
  provider: string;
  default_branch: string;
  last_scan?: string;
  issue_count: number;
}

// Container types
export interface Container {
  id: string;
  name: string;
  registry: string;
  tag?: string;
  last_scan?: string;
  issue_count: number;
}

// Cloud types
export interface Cloud {
  id: string;
  name: string;
  provider: string;
  account_id: string;
  region?: string;
  connected_at: string;
  issue_count: number;
}

// SBOM types
export type SBOMFormat = 'spdx' | 'cyclonedx';

export interface SBOMExport {
  format: SBOMFormat;
  content: string;
  generated_at: string;
}

// Compliance types
export type ComplianceStandard = 'soc2' | 'nis2' | 'iso27001';

export interface ComplianceOverview {
  standard: ComplianceStandard;
  compliance_score: number;
  total_controls: number;
  passing_controls: number;
  failing_controls: number;
  not_applicable: number;
  gaps: ComplianceGap[];
}

export interface ComplianceGap {
  control_id: string;
  control_name: string;
  status: 'failing' | 'partial';
  remediation?: string;
}

// CI Scan types
export interface CIScan {
  id: string;
  repository: string;
  branch: string;
  commit_sha: string;
  status: 'running' | 'completed' | 'failed';
  started_at: string;
  completed_at?: string;
  issue_count: number;
  new_issues: number;
}

// Activity types
export type ActivityAction =
  | 'issue_created'
  | 'issue_fixed'
  | 'issue_ignored'
  | 'scan_completed'
  | 'repo_added'
  | 'repo_removed';

export interface ActivityLogEntry {
  id: string;
  action: ActivityAction;
  resource_type: string;
  resource_id: string;
  user?: string;
  timestamp: string;
  details?: Record<string, unknown>;
}

// Report types
export type ReportType = 'security_overview' | 'compliance' | 'vulnerabilities';

export interface PDFReport {
  url: string;
  expires_at: string;
}

// Domain/DAST types
export interface Domain {
  id: string;
  domain: string;
  status: 'pending' | 'active' | 'scanning' | 'error';
  last_scan?: string;
  issue_count: number;
  created_at: string;
}

export interface DomainScanResult {
  scan_id: string;
  status: 'started' | 'queued';
  message: string;
}

// Custom SAST Rule types
export interface CustomRule {
  id: string;
  name: string;
  description: string;
  pattern: string;
  severity: Severity;
  language: string;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateCustomRuleInput {
  name: string;
  description: string;
  pattern: string;
  severity: Severity;
  language: string;
}

// Task Tracking types
export interface TaskProject {
  id: string;
  name: string;
  provider: 'jira' | 'linear' | 'github' | 'asana';
  connected_at: string;
}

export interface Task {
  id: string;
  external_id: string;
  title: string;
  status: string;
  project_id: string;
  linked_issue_id?: string;
}

export interface TaskLink {
  task_id: string;
  issue_id: string;
  created_at: string;
}

// Team types
export interface Team {
  id: string;
  name: string;
  description?: string;
  member_count: number;
  repository_count: number;
  container_count: number;
  created_at: string;
}

export interface TeamResource {
  team_id: string;
  resource_type: 'repository' | 'container' | 'cloud';
  resource_id: string;
}

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member' | 'viewer';
  teams: string[];
  last_active?: string;
  created_at: string;
}

export interface UserRights {
  role: 'admin' | 'member' | 'viewer';
  teams?: string[];
}

// Virtual Machine types
export interface VirtualMachine {
  id: string;
  name: string;
  provider: string;
  os: string;
  ip_address?: string;
  status: 'running' | 'stopped' | 'unknown';
  last_scan?: string;
  issue_count: number;
}

// Zen App types
export interface ZenApp {
  id: string;
  name: string;
  environment: 'production' | 'staging' | 'development';
  status: 'active' | 'inactive';
  token?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateZenAppInput {
  name: string;
  environment: 'production' | 'staging' | 'development';
}

export interface UpdateZenAppInput {
  name?: string;
  environment?: 'production' | 'staging' | 'development';
  status?: 'active' | 'inactive';
}

// Git Blame types
export interface BlameInfo {
  file_path: string;
  line_start: number;
  line_end: number;
  author: string;
  author_email: string;
  commit_sha: string;
  commit_date: string;
  commit_message: string;
}
