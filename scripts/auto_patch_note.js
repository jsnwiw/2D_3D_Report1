// auto_patch_note.js
// Automatically generate patch note entries from git commit history.
// Usage:
//   node scripts/auto_patch_note.js          # Add entry from latest commit (if not yet recorded)
//   node scripts/auto_patch_note.js --sync   # Add entry summarizing all commits since last recorded patch

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const JSON_PATH = path.join(ROOT_DIR, 'patch_notes.json');
const MD_PATH = path.join(ROOT_DIR, '패치내역.md');
const MD_SECTION_MARKER = '## 📝 패치 내역 (Release & Patch Notes)';

function runGit(cmd) {
  try {
    return execSync(cmd, { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
  } catch (e) {
    return '';
  }
}

function today() {
  const d = new Date();
  const pad = n => n.toString().padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function nextVersion(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return 'v1.0.0';
  const last = entries[entries.length - 1];
  const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(String(last.version || ''));
  if (!match) return 'v1.0.0';
  let [, major, minor, patch] = match.map(Number);
  patch += 1;
  return `v${major}.${minor}.${patch}`;
}

function loadEntries() {
  if (!fs.existsSync(JSON_PATH)) return [];
  const raw = fs.readFileSync(JSON_PATH, 'utf8').trim();
  if (!raw) return [];
  const data = JSON.parse(raw);
  if (Array.isArray(data)) return data;
  return data.version ? [data] : [];
}

function insertIntoMarkdown(version, date, notes) {
  const mdBlock = `\n### ✨ ${version} (${date}) - 자동 패치 업데이트\n${notes.map(n => `- ${n}`).join('\n')}\n`;
  if (!fs.existsSync(MD_PATH)) {
    fs.writeFileSync(MD_PATH, `${MD_SECTION_MARKER}\n${mdBlock}`, 'utf8');
    return;
  }
  const existing = fs.readFileSync(MD_PATH, 'utf8');
  const idx = existing.indexOf(MD_SECTION_MARKER);
  if (idx !== -1) {
    const insertPos = idx + MD_SECTION_MARKER.length;
    const updated = existing.slice(0, insertPos) + '\n' + mdBlock.trimStart() + existing.slice(insertPos);
    fs.writeFileSync(MD_PATH, updated, 'utf8');
  } else {
    fs.appendFileSync(MD_PATH, `\n${MD_SECTION_MARKER}\n${mdBlock}`, 'utf8');
  }
}

function isIgnoredSubject(subject) {
  return /^(chore\(patch-notes\)|auto[- ]patch|\[skip ci\])/i.test(subject);
}

function getNewCommitNotes(entries, syncMode) {
  const headSha = runGit('git rev-parse HEAD');
  if (!headSha) return { headSha: '', notes: [] };

  const lastEntry = entries[entries.length - 1];
  if (lastEntry?.commit === headSha) {
    return { headSha, notes: [] };
  }

  if (!syncMode) {
    const raw = runGit('git log -1 --pretty=%B');
    const lines = raw.split('\n').map(l => l.trim()).filter(l => l && !isIgnoredSubject(l));
    return { headSha, notes: lines };
  }

  // --sync: 마지막 기록 커밋(또는 patch_notes.json이 마지막으로 수정된 커밋) 이후의 모든 커밋 수집
  let baseCommit = lastEntry?.commit || runGit('git log -1 --format=%H -- patch_notes.json');
  const range = baseCommit ? `${baseCommit}..HEAD` : '-n 10';
  const logRaw = runGit(`git log ${range} --no-merges --pretty=format:%s`);
  if (!logRaw) return { headSha, notes: [] };

  const existingNotes = new Set(entries.flatMap(e => e.notes || []));
  const notes = [];
  for (const line of logRaw.split('\n')) {
    const cleaned = line.trim();
    if (!cleaned || isIgnoredSubject(cleaned)) continue;
    if (!existingNotes.has(cleaned) && !notes.includes(cleaned)) {
      notes.push(cleaned);
    }
  }
  return { headSha, notes };
}

function main() {
  const syncMode = process.argv.includes('--sync');
  const entries = loadEntries();
  const { headSha, notes } = getNewCommitNotes(entries, syncMode);

  if (!notes.length) {
    console.log('Patch notes are already up to date.');
    return;
  }

  const newVer = nextVersion(entries);
  const newEntry = {
    version: newVer,
    date: today(),
    notes,
    ...(headSha ? { commit: headSha } : {})
  };
  entries.push(newEntry);

  fs.writeFileSync(JSON_PATH, JSON.stringify(entries, null, 2) + '\n', 'utf8');
  insertIntoMarkdown(newVer, newEntry.date, notes);
  console.log(`Auto patch note added: ${newVer} (${notes.length} items)`);
}

main();
