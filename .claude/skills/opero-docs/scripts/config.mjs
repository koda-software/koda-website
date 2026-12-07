// Shared settings for the docs helpers. Everything local-only; nothing here may point at production.
//   OPERO_FRONT        local front URL (default http://localhost:3002)
//   OPERO_ORG          organization id used for $ORG in URLs (required for Manage URLs)
//   OPERO_COMPANY      company slug used for $C in URLs (required for workspace URLs)
//   OPERO_DOCS_EMAIL / OPERO_DOCS_PASSWORD   a LOCAL test account (e.g. the seed admin from
//                      opero-back/prisma/seed-fixtures.ts); only needed when state.json is missing or expired
//   OPERO_FRONT_REPO   opero-front checkout used to resolve Playwright (default ../opero-front next to this repo)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const here = path.dirname(fileURLToPath(import.meta.url));
export const SITE = path.resolve(here, '../../../..');
export const FRONT = process.env.OPERO_FRONT ?? 'http://localhost:3002';
if (!/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(FRONT)) throw new Error('OPERO_FRONT must be a local address');
export const ORG = process.env.OPERO_ORG ?? '';
export const COMPANY = process.env.OPERO_COMPANY ?? '';
const stateDir = path.join(here, '..', '.state'); mkdirSync(stateDir, { recursive: true });
export const STATE = path.join(stateDir, 'state.json');
const frontRepo = process.env.OPERO_FRONT_REPO ?? path.resolve(SITE, '../opero-front');
export const { chromium } = createRequire(path.join(frontRepo, 'package.json'))('@playwright/test');
export const expand = (url) => url.replaceAll('$ORG', ORG).replaceAll('$C', COMPANY);
