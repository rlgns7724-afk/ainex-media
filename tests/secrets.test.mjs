import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SKIP_DIRS = new Set(['node_modules', '.git', '.wrangler', 'coverage']);
const SCAN_EXTENSIONS = new Set(['.js', '.mjs', '.cjs', '.html', '.css', '.md', '.sql', '.toml', '.json', '.example', '.yml', '.yaml']);
const PLACEHOLDERS = ['example', 'placeholder', 'your-key', 'dummy', 'changeme', 'unit-test'];

async function collectFiles(dir, out = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectFiles(full, out);
    } else if (entry.isFile()) {
      if (entry.name === 'secrets.test.mjs' || entry.name === 'package-lock.json') continue;
      if (entry.name.startsWith('.env') && entry.name !== '.env.example') {
        out.push({ full, force: true, binary: false });
        continue;
      }
      const ext = path.extname(entry.name);
      if (SCAN_EXTENSIONS.has(ext) || entry.name === '.gitignore') {
        out.push({ full, force: false });
      }
    }
  }
  return out;
}

function isPlaceholder(value) {
  const lower = value.toLowerCase();
  return PLACEHOLDERS.some((token) => lower.includes(token));
}

test('repository contains no committed env files, private keys, real API keys, JWTs, or phone numbers', async () => {
  const files = await collectFiles(ROOT);
  assert.ok(files.length > 10, 'expected repository files to scan');

  const findings = [];
  for (const file of files) {
    const relative = path.relative(ROOT, file.full);
    if (relative === '.env.example') {
      const example = await readFile(file.full, 'utf8');
      assert.match(example, /AI_PROVIDER=mock/);
      continue;
    }
    if (file.force) {
      findings.push(`${relative}: real env file must not exist in the repository`);
      continue;
    }
    const text = await readFile(file.full, 'utf8');

    if (/-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/.test(text)) {
      findings.push(`${relative}: private key block`);
    }

    const keyPattern = /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}\b/g;
    for (const match of text.matchAll(keyPattern)) {
      const token = match[0];
      if (isPlaceholder(token)) continue;
      // A "real" key usually has a long run without spaces and is not a test fixture name.
      if (token.length >= 32) findings.push(`${relative}: possible API key (${token.slice(0, 8)}…)`);
    }

    const jwtPattern = /\beyJ[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{8,}\b/g;
    for (const match of text.matchAll(jwtPattern)) {
      if (!isPlaceholder(match[0])) findings.push(`${relative}: possible committed JWT`);
    }

    const serviceKeyPattern = /SUPABASE_SERVICE_ROLE_KEY\s*[=:]\s*["']?([^\s"']+)/g;
    for (const match of text.matchAll(serviceKeyPattern)) {
      if (!isPlaceholder(match[1])) findings.push(`${relative}: possible service role key assignment`);
    }

    const phonePattern = /\b01[016789][- ]?\d{3,4}[- ]?\d{4}\b/g;
    for (const match of text.matchAll(phonePattern)) {
      findings.push(`${relative}: Korean mobile phone number (${match[0]})`);
    }
  }

  assert.deepEqual(findings, []);
});
