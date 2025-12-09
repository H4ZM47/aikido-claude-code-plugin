/**
 * Git blame utilities for vulnerability attribution
 */

import { execFileSync } from 'child_process';
import { configLoader } from './config.js';
import { cacheManager, type BlameEntry } from './cache.js';
import type { BlameInfo } from './types.js';

/**
 * Get current HEAD commit SHA
 */
function getHeadSha(): string | null {
  try {
    const projectRoot = configLoader.getProjectRoot();
    if (!projectRoot) return null;

    return execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: projectRoot,
      encoding: 'utf-8',
    }).trim();
  } catch {
    return null;
  }
}

/**
 * Parse git blame output for a line
 */
function parseBlameOutput(output: string): BlameInfo | null {
  // Git blame porcelain format:
  // <sha> <orig-line> <final-line> <num-lines>
  // author <name>
  // author-mail <email>
  // author-time <unix-timestamp>
  // ...
  // filename <path>
  // \t<code>

  const lines = output.split('\n');
  if (lines.length < 10) return null;

  const [firstLine] = lines;
  const sha = firstLine.split(' ')[0];

  let author = '';
  let authorEmail = '';
  let commitDate = '';
  let commitMessage = '';
  let filePath = '';

  for (const line of lines) {
    if (line.startsWith('author ')) {
      author = line.substring(7);
    } else if (line.startsWith('author-mail ')) {
      authorEmail = line.substring(12).replace(/[<>]/g, '');
    } else if (line.startsWith('author-time ')) {
      const timestamp = parseInt(line.substring(12), 10);
      commitDate = new Date(timestamp * 1000).toISOString();
    } else if (line.startsWith('summary ')) {
      commitMessage = line.substring(8);
    } else if (line.startsWith('filename ')) {
      filePath = line.substring(9);
    }
  }

  return {
    file_path: filePath,
    line_start: 0,
    line_end: 0,
    author,
    author_email: authorEmail,
    commit_sha: sha,
    commit_date: commitDate,
    commit_message: commitMessage,
  };
}

/**
 * Run git blame for a file and line range
 */
export async function blameLines(
  filePath: string,
  lineStart: number,
  lineEnd: number
): Promise<BlameInfo | null> {
  const projectRoot = configLoader.getProjectRoot();
  if (!projectRoot) {
    throw new Error('Not in a git repository');
  }

  const headSha = getHeadSha();
  if (!headSha) {
    throw new Error('Failed to get HEAD commit');
  }

  // Check cache first
  const cached = cacheManager.getBlameEntry(filePath, lineStart, lineEnd);
  if (cached) {
    return {
      file_path: cached.file_path,
      line_start: cached.line_start,
      line_end: cached.line_end,
      author: cached.author,
      author_email: cached.author_email,
      commit_sha: cached.commit_sha,
      commit_date: cached.commit_date,
      commit_message: cached.commit_message,
    };
  }

  try {
    // Run git blame with porcelain output for the specific line range
    // Using execFileSync for security (prevents shell injection)
    const output = execFileSync(
      'git',
      ['blame', '-L', `${lineStart},${lineEnd}`, '--porcelain', filePath],
      {
        cwd: projectRoot,
        encoding: 'utf-8',
      }
    );

    const blameInfo = parseBlameOutput(output);
    if (!blameInfo) return null;

    blameInfo.file_path = filePath;
    blameInfo.line_start = lineStart;
    blameInfo.line_end = lineEnd;

    // Cache the result
    const cacheEntry: BlameEntry = {
      file_path: blameInfo.file_path,
      line_start: blameInfo.line_start,
      line_end: blameInfo.line_end,
      commit_sha: blameInfo.commit_sha,
      author: blameInfo.author,
      author_email: blameInfo.author_email,
      commit_date: blameInfo.commit_date,
      commit_message: blameInfo.commit_message,
    };
    cacheManager.setBlameEntry(cacheEntry, headSha);

    return blameInfo;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Git blame failed: ${message}`);
  }
}

/**
 * Get blame info for an issue's affected code
 */
export async function blameIssue(
  filePath: string,
  lineNumber?: number
): Promise<BlameInfo | null> {
  // If no line number, blame line 1 (header) - not ideal but safe
  const line = lineNumber || 1;
  return blameLines(filePath, line, line);
}
