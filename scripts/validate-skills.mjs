import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const SKILLS_DIR = path.join(REPO_ROOT, '.agents', 'skills');
const AGENTS_MD_PATH = path.join(REPO_ROOT, 'AGENTS.md');

const EXPECTED_SKILLS = [
  'insyraa-brand-system',
  'insyraa-ui-ux',
  'react-engineering',
  'threejs-experience',
  'backend-preservation',
  'portfolio-management',
  'technical-expertise',
  'accessibility-audit',
  'seo-optimization',
  'ai-token-optimization',
  'regression-testing',
];

const REQUIRED_SECTIONS = [
  '## Activation',
  '## Execution steps',
  '## Project file references',
  '## Do',
  "## Don't",
  '## Verification checklist',
  '## Commands',
];

const NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return { error: 'File must start with YAML frontmatter delimiter "---" on line 1.' };
  }

  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return { error: 'Missing closing YAML frontmatter delimiter "---".' };
  }

  const block = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5);
  const lines = block.split('\n');
  const fields = {};
  let currentKey = null;
  let multilineStyle = null;
  let buffer = [];

  const flush = () => {
    if (!currentKey) return;
    const joined =
      multilineStyle === '>-' || multilineStyle === '>'
        ? buffer.map((l) => l.trim()).filter(Boolean).join(' ')
        : buffer.join('\n').trim();
    fields[currentKey] = joined;
    currentKey = null;
    multilineStyle = null;
    buffer = [];
  };

  for (const line of lines) {
    const keyMatch = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (keyMatch && !line.startsWith(' ') && !line.startsWith('\t')) {
      flush();
      const [, key, rawVal] = keyMatch;
      const val = rawVal.trim();
      if (val === '>-' || val === '>' || val === '|-' || val === '|') {
        currentKey = key;
        multilineStyle = val;
      } else {
        fields[key] = val.replace(/^['"]|['"]$/g, '');
      }
      continue;
    }

    if (currentKey && (line.startsWith(' ') || line.startsWith('\t') || line.trim() === '')) {
      buffer.push(line);
      continue;
    }

    return { error: `Invalid YAML line in frontmatter: "${line}"` };
  }

  flush();
  return { fields, body };
}

function validateSkill(folderName) {
  const errors = [];
  const skillPath = path.join(SKILLS_DIR, folderName, 'SKILL.md');

  if (!fs.existsSync(skillPath)) {
    return { folderName, ok: false, errors: ['Missing SKILL.md'] };
  }

  const raw = fs.readFileSync(skillPath, 'utf8');
  const parsed = parseFrontmatter(raw);
  if (parsed.error) {
    return { folderName, ok: false, errors: [parsed.error] };
  }

  const { fields, body } = parsed;
  const keys = Object.keys(fields);
  const extraKeys = keys.filter((k) => k !== 'name' && k !== 'description');
  if (extraKeys.length > 0) {
    errors.push(`Unexpected frontmatter keys: ${extraKeys.join(', ')}`);
  }

  if (!fields.name) {
    errors.push('Missing frontmatter "name".');
  } else {
    if (fields.name !== folderName) {
      errors.push(`Frontmatter name "${fields.name}" does not match folder "${folderName}".`);
    }
    if (!NAME_PATTERN.test(fields.name)) {
      errors.push(`Frontmatter name "${fields.name}" fails ${NAME_PATTERN}.`);
    }
  }

  if (!fields.description || fields.description.trim().length === 0) {
    errors.push('Missing frontmatter "description".');
  } else if (fields.description.length >= 1024) {
    errors.push(`Description length ${fields.description.length} must be under 1024 characters.`);
  }

  let lastPos = -1;
  for (const heading of REQUIRED_SECTIONS) {
    const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp(`^${escaped}\\s*$`, 'm').exec(body);
    if (!match) {
      errors.push(`Missing required section: "${heading}".`);
    } else if (match.index <= lastPos) {
      errors.push(`Section "${heading}" is out of required order.`);
    } else {
      lastPos = match.index;
    }
  }

  return {
    folderName,
    ok: errors.length === 0,
    descriptionLength: fields.description ? fields.description.length : 0,
    errors,
  };
}

function main() {
  if (!fs.existsSync(AGENTS_MD_PATH)) {
    console.error('FAIL: Missing root AGENTS.md at', AGENTS_MD_PATH);
    process.exit(1);
  }
  if (!fs.existsSync(SKILLS_DIR)) {
    console.error('FAIL: Missing skills directory at', SKILLS_DIR);
    process.exit(1);
  }

  const entries = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  let hasFailures = false;

  const missing = EXPECTED_SKILLS.filter((s) => !entries.includes(s));
  const extra = entries.filter((s) => !EXPECTED_SKILLS.includes(s));
  if (missing.length > 0) {
    console.error('FAIL: Missing expected skill folders:', missing.join(', '));
    hasFailures = true;
  }
  if (extra.length > 0) {
    console.error('FAIL: Unexpected extra skill folders:', extra.join(', '));
    hasFailures = true;
  }

  console.log(`Validating ${entries.length} skill folders in ${SKILLS_DIR}...\n`);
  for (const folder of entries) {
    const res = validateSkill(folder);
    if (res.ok) {
      console.log(
        `PASS  ${res.folderName} (description: ${res.descriptionLength}/1024 chars, all ${REQUIRED_SECTIONS.length} sections in order)`
      );
    } else {
      hasFailures = true;
      console.error(`FAIL  ${res.folderName}:`);
      for (const err of res.errors) {
        console.error(`      - ${err}`);
      }
    }
  }

  console.log(`\nRoot AGENTS.md present: ${AGENTS_MD_PATH}`);
  if (hasFailures) {
    process.exit(1);
  }
  console.log('ALL SKILL CHECKS PASSED.');
}

main();
