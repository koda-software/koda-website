import { strict as assert } from 'node:assert';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  LOCALES,
  OUTPUT_DIR,
  allEnumValues,
  code,
  readSnapshot,
  renderRuleStepPages,
  renderStepPage,
  stepSlug,
} from '../generate-rule-steps.mjs';
import { validateExport } from '../sync-rule-steps.mjs';

const repo = process.cwd();
const snapshot = readSnapshot(repo);

test('the snapshot has the format the generator renders', () => {
  assert.doesNotThrow(() => validateExport(snapshot));
  assert.throws(() => validateExport({ ...snapshot, formatVersion: 2 }), /formatVersion/);
});

test('the generator is deterministic, whatever order the export lists the steps in', () => {
  const first = renderRuleStepPages(snapshot);
  const again = renderRuleStepPages(JSON.parse(JSON.stringify(snapshot)));
  const reversed = renderRuleStepPages({ ...snapshot, steps: [...snapshot.steps].reverse() });
  assert.deepEqual([...again], [...first]);
  assert.deepEqual([...reversed], [...first]);
});

test('every step of the snapshot has a page in both languages, listed in the index and meta.json', () => {
  const files = renderRuleStepPages(snapshot);
  for (const locale of LOCALES) {
    const dir = OUTPUT_DIR(locale);
    const index = files.get(`${dir}/index.mdx`);
    const meta = JSON.parse(files.get(`${dir}/meta.json`));
    for (const step of snapshot.steps) {
      const slug = stepSlug(step.type);
      const page = files.get(`${dir}/${slug}.mdx`);
      assert.ok(page, `${locale}: no page for ${step.type}`);
      assert.ok(page.includes(`title: ${JSON.stringify(step.label[locale])}`), `${locale}/${slug}: title`);
      assert.ok(index.includes(`/docs/${locale}/developer/extensions/reference/steps/${slug})`), `${locale}: index links ${slug}`);
      assert.ok(meta.pages.includes(slug), `${locale}: meta.json lists ${slug}`);
    }
  }
});

test('every enum value of every config property appears on the step page', () => {
  for (const step of snapshot.steps) {
    const values = allEnumValues(step.configSchema);
    for (const locale of LOCALES) {
      const page = renderStepPage(step, locale);
      for (const value of values) assert.ok(page.includes(code(value)), `${locale}/${stepSlug(step.type)}: missing ${code(value)}`);
    }
  }
});

test('the committed step pages match the generator output', () => {
  const files = renderRuleStepPages(snapshot);
  const stale = [];
  for (const [relative, content] of files) {
    const file = path.join(repo, relative);
    if (!existsSync(file) || readFileSync(file, 'utf8') !== content) stale.push(relative);
  }
  for (const locale of LOCALES) {
    const dir = path.join(repo, OUTPUT_DIR(locale));
    for (const name of existsSync(dir) ? readdirSync(dir) : [])
      if (!files.has(`${OUTPUT_DIR(locale)}/${name}`)) stale.push(`${OUTPUT_DIR(locale)}/${name} (not generated)`);
  }
  assert.deepEqual(stale, [], 'Run pnpm run docs:generate-rule-steps and commit the result.');
});

test('nested keys are flattened, enums inside anyOf and items are listed, and Liquid fields are marked', () => {
  const step = {
    type: 'DEMO_STEP',
    kind: 'data',
    category: 'demo',
    label: { en: 'Demo', pl: 'Demo' },
    description: { en: 'A demo step.', pl: 'Krok demonstracyjny.' },
    branchKeys: ['default', 'error'],
    supportsContextKey: true,
    configSchema: {
      type: 'object',
      $defs: { leaf: { type: 'object', properties: { op: { enum: ['eq', 'neq'] }, next: { $ref: '#/$defs/leaf' } }, required: ['op'] } },
      properties: {
        target: { type: 'object', properties: { key: { type: 'string', pattern: '^x-' } }, required: ['key'] },
        rows: { type: 'array', items: { type: 'object', properties: { mode: { anyOf: [{ enum: ['a', 'b'] }, { const: 'c' }] } } } },
        tags: { type: 'array', items: { enum: ['red', 'blue'] }, maxItems: 3 },
        limit: { anyOf: [{ type: 'integer', minimum: 1, maximum: 100 }, { type: 'string', pattern: '\\{\\{' }] },
        clause: { $ref: '#/$defs/leaf' },
      },
      required: ['target'],
    },
    configExample: { target: { key: 'x-demo' }, limit: '{{ trigger.data.limit }}' },
    outputSchema: { id: 'string' },
    package: { scope: 'records:read', target: 'a package object', refusedKeys: ['secret'] },
  };
  const page = renderStepPage(step, 'en');
  assert.match(page, /\| `target\.key` \| `string` \| Yes \| matches `\^x-` \|/);
  assert.match(page, /\| `rows\[\]\.mode` \| `string` \| No \| `a`, `b`; `c` \|/);
  assert.match(page, /\| `tags` \| `string\[\]` \| No \| at most 3 items; each item: `red`, `blue` \|/);
  assert.match(page, /\| `limit` \| `integer` \| No \| 1–100; or a Liquid template \|/);
  assert.match(page, /\| `clause\.next` \| `leaf` \| No \|  \| Nested: the same shape as `clause`\. \|/);
  assert.match(page, /  contextKey: result\n  config:\n    target:\n      key: x-demo\n    limit: "\{\{ trigger\.data\.limit \}\}"/);
  assert.match(page, /\*\*Scope:\*\* The package declares `records:read`/);
  assert.match(page, /\*\*Keys a packaged rule may not set:\*\* `secret`/);
  assert.match(renderStepPage(step, 'pl'), /## Konfiguracja \[#config\]/);
});
