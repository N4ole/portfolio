// Génère les notes de release à partir des commits (Conventional Commits) entre
// le tag précédent et le tag courant. Usage : node tools/changelog.mjs v1.2.0 > notes.md
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args).toString().trim();
const tag = process.argv[2] || git('describe', '--tags', '--abbrev=0');
let previous = '';
try { previous = git('describe', '--tags', '--abbrev=0', `${tag}^`); } catch { /* premier tag */ }
const range = previous ? `${previous}..${tag}` : tag;
const log = git('log', range, '--no-merges', '--format=%H%x1f%s');

const SECTIONS = {
  feat: '✨ Nouveautés', fix: '🐛 Corrections', perf: '⚡ Performances', style: '🎨 Style',
  refactor: '♻️ Refactorisation', docs: '📝 Documentation', ci: '🤖 CI / automatisation',
  build: '📦 Build', chore: '🔧 Maintenance', test: '✅ Tests',
};
const groups = {};
const breaking = [];
for (const line of log.split('\n').filter(Boolean)) {
  const [hash, subject] = line.split('\x1f');
  const m = subject.match(/^(\w+)(?:\(([^)]+)\))?(!)?:\s*(.+)$/);
  const type = m && SECTIONS[m[1]] ? m[1] : 'other';
  const text = m ? `${m[2] ? `**${m[2]}** : ` : ''}${m[4]}` : subject;
  const entry = `- ${text} (${hash.slice(0, 7)})`;
  (groups[type] ||= []).push(entry);
  if (m && m[3]) breaking.push(entry);
}

let out = `## ${tag}\n\n`;
if (breaking.length) out += `### ⚠️ Changements majeurs\n\n${breaking.join('\n')}\n\n`;
for (const [type, title] of Object.entries({ ...SECTIONS, other: '📌 Autres' })) {
  if (groups[type]) out += `### ${title}\n\n${groups[type].join('\n')}\n\n`;
}
if (previous) out += `**Comparaison** : ${previous}...${tag}\n`;
process.stdout.write(out);
