/**
 * load_context prompt handler for the UI Foundations MCP Server.
 *
 * Returns a prompt template that lists file paths from `docs/context-manifest.json`.
 * A complete `readFirst` sequence defines the base order; legacy or incomplete
 * sequences retain the full priority-ordered contextFiles list. Task-specific
 * contextDirectories are included alongside that base sequence.
 *
 * Requirements: 16.1, 16.2, 16.3, 16.4
 */

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

import type { PromptResponse } from '../types.js';

/** Valid task_type values for the load_context prompt. */
const VALID_TASK_TYPES = [
  'implementation',
  'audit',
  'token-proposal',
  'pattern-discovery',
] as const;

type TaskType = (typeof VALID_TASK_TYPES)[number];

/** Relative path to the context manifest from the repository root. */
const MANIFEST_PATH = 'docs/context-manifest.json';

/** Context files that may be deferred until their rules apply. */
const CONDITIONAL_CONTEXT_FILE_KEYS = new Set(['implementation', 'tokenPipeline']);

/**
 * Maps each task type to the relevant contextDirectory keys from the manifest.
 *
 * Each task type requires different directories in addition to the base contextFiles.
 */
const TASK_TYPE_DIRECTORIES: Record<TaskType, string[]> = {
  'implementation': ['foundations', 'components', 'patterns', 'agentic', 'steering'],
  'audit': ['foundations', 'validation', 'agentic', 'steering'],
  'token-proposal': ['foundations', 'principles', 'validation'],
  'pattern-discovery': ['foundations', 'principles', 'patterns', 'components', 'steering'],
};

/** Structure of a single contextFile entry in the manifest. */
interface ContextFileEntry {
  path: string;
  purpose: string;
  priority: number;
}

/** Structure of a single contextDirectory entry in the manifest. */
interface ContextDirectoryEntry {
  path: string;
  purpose: string;
}

/** Expected top-level structure of the context manifest. */
interface ContextManifest {
  readFirst?: string[];
  contextFiles: Record<string, ContextFileEntry>;
  contextDirectories: Record<string, ContextDirectoryEntry>;
}

/**
 * Handler for the `load_context` prompt.
 *
 * @param args - Prompt arguments (must contain `task_type` string).
 * @param rootPath - Absolute path to the repository root.
 * @returns PromptResponse with messages containing the ordered context file list.
 */
export async function loadContextHandler(
  args: Record<string, string>,
  rootPath: string,
): Promise<PromptResponse> {
  const taskType = args.task_type;

  // Validate task_type argument
  if (!taskType || !VALID_TASK_TYPES.includes(taskType as TaskType)) {
    throw new Error(
      `Invalid task_type: "${taskType ?? ''}". Valid values are: ${VALID_TASK_TYPES.join(', ')}`,
    );
  }

  // Read the context manifest
  let manifest: ContextManifest;
  try {
    const manifestPath = join(rootPath, MANIFEST_PATH);
    const raw = await readFile(manifestPath, 'utf8');
    manifest = JSON.parse(raw) as ContextManifest;
  } catch {
    throw new Error(
      'Context manifest unavailable. Unable to read or parse docs/context-manifest.json.',
    );
  }

  // Validate manifest structure
  if (!manifest.contextFiles || !manifest.contextDirectories) {
    throw new Error(
      'Context manifest unavailable. Unable to read or parse docs/context-manifest.json.',
    );
  }

  // Sort contextFiles by ascending priority for the compatibility fallback.
  const sortedFiles = Object.entries(manifest.contextFiles)
    .map(([key, entry]) => ({ key, ...entry }))
    .sort((a, b) => a.priority - b.priority);

  const readFirstPaths = manifest.readFirst;
  if (
    readFirstPaths !== undefined
    && (readFirstPaths.length === 0 || new Set(readFirstPaths).size !== readFirstPaths.length)
  ) {
    throw new Error('Context manifest unavailable: invalid readFirst sequence');
  }

  const declaredBaseFiles = readFirstPaths === undefined
    ? null
    : readFirstPaths.map(path => {
        const file = sortedFiles.find(entry => entry.path === path);
        if (!file) throw new Error(`Context manifest unavailable: unknown readFirst path ${path}`);
        return file;
      });

  // Older version-2 manifests declared only a navigation subset in readFirst.
  // Use progressive loading only when every non-conditional source is present;
  // otherwise retain the historical full priority-ordered base sequence.
  const mandatoryBasePaths = sortedFiles
    .filter(file => !CONDITIONAL_CONTEXT_FILE_KEYS.has(file.key))
    .map(file => file.path);
  const hasCompleteMandatoryBase = declaredBaseFiles !== null
    && mandatoryBasePaths.every(path => readFirstPaths?.includes(path));
  const baseFiles = hasCompleteMandatoryBase ? declaredBaseFiles : sortedFiles;
  const supplementalFiles = sortedFiles.filter(file => !baseFiles.some(base => base.path === file.path));

  // Get task-type-specific directories
  const directoryKeys = TASK_TYPE_DIRECTORIES[taskType as TaskType];
  const directories = directoryKeys
    .map((key) => {
      const dir = manifest.contextDirectories[key];
      return dir ? { key, ...dir } : null;
    })
    .filter((d): d is { key: string; path: string; purpose: string } => d !== null);

  // Build the prompt content
  const lines: string[] = [
    `# UI Foundations Context Loading Order`,
    ``,
    `Task type: **${taskType}**`,
    ``,
    `## Base Context Files (load in manifest order)`,
    ``,
  ];

  for (const [index, file] of baseFiles.entries()) {
    lines.push(`${index + 1}. \`${file.path}\` — ${file.purpose}`);
  }

  lines.push('');
  if (supplementalFiles.length > 0) {
    lines.push('## Supplemental Context Files (load before applicable work)');
    for (const file of supplementalFiles) {
      lines.push(`- \`${file.path}\` — ${file.purpose}`);
    }
    lines.push('');
  }
  lines.push(`## Task-Specific Context Directories`);
  lines.push('');
  lines.push(`The following directories contain additional context relevant to **${taskType}** tasks:`);
  lines.push('');

  const purposesByPath = new Map<string, Set<string>>();
  for (const dir of directories) {
    const purposes = purposesByPath.get(dir.path) ?? new Set<string>();
    purposes.add(dir.purpose);
    purposesByPath.set(dir.path, purposes);
  }
  for (const [path, purposes] of purposesByPath) {
    lines.push(`- \`${path}\` — ${[...purposes].join('; ')}`);
  }

  lines.push('');
  lines.push(`## Instructions`);
  lines.push('');
  lines.push(`1. Load the base context files in the numbered manifest order above.`);
  lines.push(`2. Before decisions or changes, consult applicable foundations and task-specific guidance. Load the implementation guide for component, CSS, public API or other work governed by it; load the token pipeline guide for token generation, transformation, format, drift or pipeline work. For audits and discovery, load applicable guides. If uncertain, load the guide.`);
  lines.push(`3. All normative sources remain binding; progressive loading changes timing, not authority.`);

  const text = lines.join('\n');

  return {
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text,
        },
      },
    ],
  };
}
