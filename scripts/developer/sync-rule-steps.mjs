// Copies opero-back's export of the rule steps a package may use into the committed snapshot
// content/developer/data/package-rule-steps.json, which generate-rule-steps.mjs renders into the
// Extensions step reference. Run it after the export changes in opero-back:
//   OPERO_BACK_DIR=../opero-back pnpm run docs:sync-rule-steps
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const SUPPORTED_FORMAT_VERSION = 1;
export const SNAPSHOT_PATH = 'content/developer/data/package-rule-steps.json';
export const EXPORT_PATH = 'docs/rules/package-rule-steps.json';

/** Throws unless the export has the shape the generator renders. */
export function validateExport(data) {
  if (!data || typeof data !== 'object') throw new Error('The export is not a JSON object.');
  if (data.formatVersion !== SUPPORTED_FORMAT_VERSION)
    throw new Error(`Unsupported formatVersion ${JSON.stringify(data.formatVersion)}; this site renders version ${SUPPORTED_FORMAT_VERSION}.`);
  if (!Array.isArray(data.steps) || data.steps.length === 0) throw new Error('The export has no steps.');
  const seen = new Set();
  for (const step of data.steps) {
    if (typeof step?.type !== 'string' || !step.type) throw new Error('A step has no type.');
    if (seen.has(step.type)) throw new Error(`Step ${step.type} is listed twice.`);
    seen.add(step.type);
    if (step.kind !== 'control' && step.kind !== 'data') throw new Error(`Step ${step.type} has kind ${JSON.stringify(step.kind)}.`);
    if (typeof step.label?.en !== 'string' || typeof step.label?.pl !== 'string') throw new Error(`Step ${step.type} needs an en and a pl label.`);
    if (!step.configSchema || typeof step.configSchema !== 'object') throw new Error(`Step ${step.type} has no configSchema.`);
  }
  return data;
}

export function syncRuleSteps({ root = process.cwd(), operoBackDir = process.env.OPERO_BACK_DIR ?? '../opero-back' } = {}) {
  const source = path.resolve(root, operoBackDir, EXPORT_PATH);
  if (!existsSync(source)) throw new Error(`No export at ${source}. Set OPERO_BACK_DIR to the opero-back checkout.`);
  const data = validateExport(JSON.parse(readFileSync(source, 'utf8')));
  const target = path.join(root, SNAPSHOT_PATH);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(data, null, 2)}\n`);
  return { source, target, steps: data.steps.length };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const { source, target, steps } = syncRuleSteps();
    console.log(`[developer] copied ${steps} rule steps from ${source} to ${path.relative(process.cwd(), target)}.`);
  } catch (error) {
    console.error(`[developer] ${error.message}`);
    process.exit(1);
  }
}
