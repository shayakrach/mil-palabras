#!/usr/bin/env node
// Checks the rules in CLAUDE.md that used to be checked only by memory.
// Run: node tools/check.js               (the files as they are)
//      node tools/check.js --base main   (also: app files changed since main => version must change)
// Exits with 1 and lists every problem if anything is wrong. Needs only Node, no packages.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const problems = [];
const fail = msg => problems.push(msg);
const CODE_FILES = ['css/app.css', 'data/words.js', 'data/examples.js', 'data/topics.js', 'data/hooks.js', 'data/real.js', 'data/usage.js', 'data/confusions.js', 'js/config.js', 'js/state.js', 'js/engine.js', 'js/store.js', 'js/ui.js', 'js/stories.js', 'js/confusions.js', 'js/share.js'];
const APP_FILES = ['index.html', ...CODE_FILES, 'sw.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png'];

// Version numbers in the three places: <title>, the .ver badge, sw.js VERSION.
function versions(html, sw) {
  const m = (re, s) => (s.match(re) || [])[1] || null;
  return {
    title: m(/<title>Mil palabras (v\d+\.\d+\.\d+)<\/title>/, html),
    badge: m(/<span class="ver">(v\d+\.\d+\.\d+)<\/span>/, html),
    sw: m(/const VERSION = 'mp-(v\d+\.\d+\.\d+)';/, sw),
  };
}

const html = read('index.html');
const wordsJs = read('data/words.js'), examplesJs = read('data/examples.js');
const sw = read('sw.js');

// 1. Word list: exactly 1,000 "spanish|english" entries, no duplicate Spanish words.
const rawLine = wordsJs.match(/const RAW=(\[.*?\]);/);
if (!rawLine) fail('data/words.js: could not find the RAW word list (const RAW=[...];).');
else {
  let raw;
  try { raw = JSON.parse(rawLine[1]); } catch (e) { fail('data/words.js: RAW is not a plain list of strings: ' + e.message); }
  if (raw) {
    if (raw.length !== 1000) fail(`data/words.js: RAW has ${raw.length} words, it must have exactly 1,000.`);
    const seen = new Map();
    raw.forEach((entry, i) => {
      const parts = typeof entry === 'string' ? entry.split('|') : [];
      if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) { fail(`data/words.js: RAW entry ${i + 1} is not "spanish|english": ${JSON.stringify(entry)}`); return; }
      const es = parts[0].trim().toLowerCase();
      if (seen.has(es)) fail(`data/words.js: "${parts[0]}" appears twice in RAW (entries ${seen.get(es) + 1} and ${i + 1}).`);
      else seen.set(es, i);
    });
  }
}

// 1b. One example sentence per word (EX), same order as RAW, each "spanish|english" and containing its word.
const exLine = examplesJs.match(/const EX=(\[.*?\]);/);
if (!exLine) fail('data/examples.js: could not find the example sentences (const EX=[...];).');
else {
  let ex, raw2;
  try { ex = JSON.parse(exLine[1]); raw2 = JSON.parse(rawLine[1]); } catch (e) { fail('data: EX or RAW is not a plain list of strings: ' + e.message); }
  if (ex && raw2) {
    if (ex.length !== raw2.length) fail(`data/examples.js: EX has ${ex.length} sentences, it must have one per word (${raw2.length}).`);
    const toks = t => ' ' + t.toLowerCase().replace(/[¿?¡!.,;:"()]/g, ' ').split(/\s+/).filter(Boolean).join(' ') + ' ';
    ex.forEach((line, i) => {
      const p = typeof line === 'string' ? line.split('|') : [];
      if (p.length !== 2 || !p[0].trim() || !p[1].trim()) { fail(`data/examples.js: EX entry ${i + 1} is not "spanish|english": ${JSON.stringify(line)}`); return; }
      const w = raw2[i].split('|')[0].toLowerCase();
      if (!toks(p[0]).includes(' ' + w + ' ')) fail(`data/examples.js: EX entry ${i + 1} ("${p[0]}") does not contain its word "${w}".`);
    });
  }
}

// 1c. Topics: unique ids, every word number is a real word, at least 5 words each.
try {
  const T = new vm.Script(read('data/topics.js') + ';TOPICS', { filename: 'data/topics.js' }).runInNewContext({});
  const ids = new Set();
  T.forEach(t => {
    if (ids.has(t.id)) fail(`data/topics.js: topic id "${t.id}" appears twice.`); ids.add(t.id);
    if (t.i.length < 5) fail(`data/topics.js: topic "${t.n}" has only ${t.i.length} words (minimum 5).`);
    t.i.forEach(i => { if (!Number.isInteger(i) || i < 0 || i > 999) fail(`data/topics.js: topic "${t.n}" has an invalid word number ${i}.`); });
    if (new Set(t.i).size !== t.i.length) fail(`data/topics.js: topic "${t.n}" lists a word twice.`);
  });
} catch (e) { fail('data/topics.js: ' + e.message); }

// 1d. Story files: listed in stories/index.json, each story has a title, text and multiple-choice questions with a valid answer.
try {
  const idx = JSON.parse(read('stories/index.json'));
  const sids = new Set();
  (idx.files || []).forEach(name => {
    let d; try { d = JSON.parse(read('stories/' + name)); } catch (e) { fail(`stories/${name}: ${e.message}`); return; }
    (d.stories || []).forEach(s => {
      if (sids.has(s.id)) fail(`stories/${name}: story id "${s.id}" appears twice.`); sids.add(s.id);
      if (!s.title || !Array.isArray(s.es) || !s.es.length) fail(`stories/${name}: story ${s.id} needs a title and text.`);
      if (!Array.isArray(s.questions) || !s.questions.length) fail(`stories/${name}: story ${s.id} needs questions.`);
      (s.questions || []).forEach((q, k) => { if (!q.q || !Array.isArray(q.options) || q.options.length < 2 || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.options.length) fail(`stories/${name}: story ${s.id} question ${k + 1} is not valid (needs q, options, and a valid answer index a).`); });
    });
  });
} catch (e) { fail('stories/index.json: ' + e.message); }

// 1f. Confusion groups (data/confusions.js): >= 2 words each, every example contains its word.
{
  const vmc = require('vm'), ctx = {}; try { vmc.runInNewContext(read('data/confusions.js') + ';this.CONF=CONF', ctx); } catch (e) { fail('data/confusions.js does not run: ' + e.message); }
  const ids = new Set();
  for (const g of ctx.CONF || []) {
    if (!g.id || ids.has(g.id)) fail('data/confusions.js: missing or duplicate id ' + g.id); ids.add(g.id);
    if (!Array.isArray(g.w) || g.w.length < 2) fail('data/confusions.js: group ' + g.id + ' needs at least 2 words');
    for (const x of g.w || []) {
      if (!x.es || !x.en) fail('data/confusions.js: ' + g.id + ' has a word without es/en');
      if (x.ex && !x.ex.toLowerCase().includes(String(x.es).toLowerCase())) fail('data/confusions.js: example of ' + x.es + ' does not contain it');
    }
  }
}
// 1g. Usage scores (data/usage.js): a number between 1 and 9 for each of the 1,000 words. Data only.
{
  const um = read('data/usage.js').match(/const USE=(\{[\s\S]*?\});/);
  let use = null, rl = null;
  try { use = JSON.parse(um[1]); rl = JSON.parse(read('data/words.js').match(/const RAW=(\[[\s\S]*?\]);/)[1]); } catch (e) { fail('data/usage.js: could not read const USE={...}: ' + e.message); }
  if (use && rl) {
    rl.forEach(x => { const es = x.split('|')[0]; const z = use[es]; if (typeof z !== 'number' || z < 1 || z > 9) fail(`data/usage.js: "${es}" needs a usage score between 1 and 9.`); });
  }
}
// 1e. "Real" tag data (data/real.js): only words and counts, no conversation text. Conversation files must never be committed.
{
  const realJs = read('data/real.js');
  const rm = realJs.match(/const REAL=(\{.*?\});/s), xm = realJs.match(/const REALX=(\[.*?\]);/s);
  if (!rm || !xm) fail('data/real.js: could not find const REAL={...}; and const REALX=[...];');
  else {
    let real, realx, rawList;
    try { real = JSON.parse(rm[1]); realx = JSON.parse(xm[1]); rawList = JSON.parse(rawLine[1]); } catch (e) { fail('data/real.js: REAL / REALX are not plain JSON: ' + e.message); }
    if (real && realx && rawList) {
      const known = new Set(rawList.map(s => s.split('|')[0]));
      const word = /^[a-záéíóúüñ]{1,25}$/;
      realx.forEach((s, i) => {
        const [es, en, ...rest] = String(s).split('|');
        if (rest.length || !es || !en || !word.test(es)) fail(`data/real.js: REALX entry ${i + 1} must be "spanish|english" with one lowercase Spanish word.`);
        else if (known.has(es)) fail(`data/real.js: "${es}" is already in the 1,000 words, put it in REAL only.`);
        else if (en.length > 60) fail(`data/real.js: REALX entry ${i + 1} has a long English meaning (only a short meaning, never conversation text).`);
        known.add(es);
      });
      for (const [k, n] of Object.entries(real)) {
        if (!word.test(k)) fail(`data/real.js: REAL key "${k}" must be one lowercase Spanish word (no phrases).`);
        else if (!known.has(k)) fail(`data/real.js: REAL word "${k}" is in neither RAW nor REALX.`);
        if (!Number.isInteger(n) || n < 1) fail(`data/real.js: REAL count for "${k}" must be a whole number of at least 1.`);
      }
    }
  }
  if (fs.existsSync(path.join(root, 'last-scanned-conversation.txt')) && !/^\d{4}-\d{2}-\d{2}-\d{4}\s*$/.test(read('last-scanned-conversation.txt')))
    fail('last-scanned-conversation.txt must contain only a timestamp like 2026-12-16-1817.');
  try {
    const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n');
    tracked.filter(f => /(^|\/)conversation-\d|^conversations\//i.test(f)).forEach(f => fail(`${f}: conversation files are private and must never be committed.`));
  } catch (e) { /* not a git checkout */ }
}

// 2. The three version numbers agree.
const v = versions(html, sw);
if (!v.title) fail('index.html: <title> must be "Mil palabras vX.Y.Z".');
if (!v.badge) fail('index.html: header badge must be <span class="ver">vX.Y.Z</span>.');
if (!v.sw) fail("sw.js: must contain const VERSION = 'mp-vX.Y.Z';");
if (v.title && v.badge && v.sw && !(v.title === v.badge && v.badge === v.sw))
  fail(`Versions disagree: <title> ${v.title}, badge ${v.badge}, sw.js ${v.sw}. Bump all three together.`);

// 3. The JavaScript parses (inline scripts in index.html, and sw.js), and manifest.json is valid JSON.
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)];
if (!scripts.length) fail('index.html: no inline <script> found.');
scripts.forEach((s, i) => {
  const line = html.slice(0, s.index).split('\n').length;
  try { new vm.Script(s[1], { filename: `index.html (script ${i + 1}, from line ${line})` }); }
  catch (e) { fail(`index.html: script ${i + 1} (from line ${line}) does not parse: ${e.message}`); }
});
CODE_FILES.filter(f => f.endsWith('.js')).forEach(f => { try { new vm.Script(read(f), { filename: f }); } catch (e) { fail(`${f} does not parse: ${e.message}`); } });
try { new vm.Script(sw, { filename: 'sw.js' }); } catch (e) { fail('sw.js does not parse: ' + e.message); }
try { JSON.parse(read('manifest.json')); } catch (e) { fail('manifest.json is not valid JSON: ' + e.message); }

// 3b. index.html loads every code file, and sw.js caches them (offline).
for (const f of CODE_FILES) {
  if (!html.includes(f)) fail(`index.html does not load ${f}.`);
  if (!sw.includes(`'${f}'`)) fail(`sw.js CORE does not cache ${f}, so the app would break offline.`);
}

// 4. With --base <ref>: if app files changed since that ref, the version must have changed too.
const bi = process.argv.indexOf('--base');
if (bi !== -1) {
  const base = process.argv[bi + 1];
  if (!base) fail('--base needs a git ref, e.g. --base origin/main');
  else {
    const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    try {
      const mergeBase = git('merge-base', base, 'HEAD').trim();
      const changed = git('diff', '--name-only', mergeBase, 'HEAD').split('\n').filter(f => APP_FILES.includes(f));
      if (changed.length) {
        const old = versions(git('show', `${mergeBase}:index.html`), git('show', `${mergeBase}:sw.js`));
        if (old.sw && v.sw && old.sw === v.sw)
          fail(`App files changed (${changed.join(', ')}) but the version is still ${v.sw}. Bump it in <title>, the badge and sw.js (MINOR for a feature, PATCH for a fix).`);
        else console.log(`App files changed (${changed.join(', ')}); version ${old.sw} -> ${v.sw}.`);
      } else console.log('No app files changed, so no version bump needed.');
    } catch (e) { fail(`Could not compare with ${base}: ${e.message.split('\n')[0]}`); }
  }
}

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  problems.forEach(p => console.error('  ✗ ' + p));
  process.exit(1);
}
console.log(`All checks passed (1,000 words, no duplicates, version ${v.sw} in all three places, scripts parse).`);
