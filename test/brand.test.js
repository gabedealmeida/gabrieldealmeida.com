import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Gabe's hard rules, checked on every file a visitor can read.
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'downloads' || e.name === 'fonts' || e.name === 'img' ? [] : walk(full);
    return /\.(html|js|css|md|txt|xml|webmanifest)$/.test(e.name) ? [full] : [];
  });
}

const files = [...walk(path.join(root, 'public')), path.join(root, 'README.md')];
const read = (file) => fs.readFileSync(file, 'utf8');
const home = read(path.join(root, 'public', 'index.html'));
const rel = (file) => path.relative(root, file);

test('no em dashes or en dashes anywhere a visitor can read', () => {
  for (const file of files) {
    assert.ok(!/[–—]/.test(read(file)), `dash in ${rel(file)}`);
  }
});

test('no guru or hype language, wrong terms, or names that must stay private', () => {
  const banned = [
    /\bunlock/i,
    /game[- ]?changer/i,
    /level up/i,
    /side business/i,
    /side gig/i,
    /small bets/i,
    /lambo/i,
    /occuspace/i,
    /content launch/i,
    /\b4\s?am\b/i,
    // AI hype
    /supercharge/i,
    /revolutioni[sz]e/i,
    /skyrocket/i,
    /\b10x\b/i,
    /secret sauce/i,
    /cutting[- ]edge/i,
    /next[- ]gen/i,
    /on autopilot/i,
    /\bhack(s|ed)?\b/i,
  ];
  for (const file of files) {
    const text = read(file);
    for (const re of banned) {
      assert.ok(!re.test(text), `${re} found in ${rel(file)}`);
    }
  }
});

test('no income, savings or results promises anywhere', () => {
  const claims = [/guarantee/i, /quit your job/i, /get rich/i, /passive income/i, /six[- ]figure/i, /replace your (team|staff|employees)/i];
  for (const file of files) {
    if (file.endsWith('brand.test.js')) continue;
    const text = read(file);
    for (const re of claims) {
      assert.ok(!re.test(text), `${re} found in ${rel(file)}`);
    }
  }
});

test('no dollar amounts or hours-saved numbers on the pages', () => {
  // Gabe's income figures live in the archive and are not part of this site. Nothing may
  // promise a number of hours, a percentage or dollars saved or earned.
  const numbers = [/\$\s?\d/, /\b\d[\d,]*\s?(hours?|hrs?|minutes?) (a|per|every) (day|week|month)\b/i, /\bsave[sd]?\b[^.<]{0,40}\d+\s?(hours?|hrs?|%|percent)/i, /\d+\s?%/];
  // Only the words a visitor reads: pages and the README. (Stylesheets are full of percentages.)
  for (const file of files.filter((f) => /\.(html|md|txt)$/.test(f))) {
    const text = read(file);
    for (const re of numbers) {
      assert.ok(!re.test(text), `${re} found in ${rel(file)}`);
    }
  }
});

test('the old names are gone from everything a visitor or a file path can show', () => {
  for (const file of files) {
    const text = read(file);
    assert.ok(!/saturday test/i.test(text), `old name in ${rel(file)}`);
    assert.ok(!/saturday-test/i.test(text), `old file name in ${rel(file)}`);
    if (file.endsWith('README.md')) continue; // the README explains where the old site went
    assert.ok(!/score my side hustle/i.test(text), `old scorecard name in ${rel(file)}`);
    assert.ok(!/skool\.com/i.test(text), `old community link in ${rel(file)}`);
  }
});

test('no company, employer, or product names anywhere a visitor can read', () => {
  // Gabe's call: keep the story general. No names, even for past ventures.
  const names = [
    /booklybox/i, /quarterly/i, /pagehabit/i, /books for africa/i, /occuspace/i,
    /storj/i, /upstream/i, /campion/i, /tempus/i, /beacon hill/i, /bon ?bon/i, /fortuna/i,
  ];
  for (const file of files) {
    const text = read(file);
    for (const re of names) {
      assert.ok(!re.test(text), `${re} found in ${rel(file)}`);
    }
  }
});

test('the home page is a simple introduction: name, picture, software engineer and builder', () => {
  assert.equal((home.match(/<h1\b/g) || []).length, 1, 'exactly one h1');
  assert.match(home, /<h1 class="name">Gabriel De Almeida/);
  assert.match(home, /software engineer and <em>builder\.<\/em>/i, 'the bio says software engineer and builder');
  assert.match(home, /<title>Gabriel De Almeida \| Software engineer and builder<\/title>/);
  assert.equal((home.match(/<img\b/g) || []).length, 1, 'one picture: Gabriel');
});

test('no side hustle or consulting work anywhere a visitor can read', () => {
  // Gabe's call (December 2026): the site introduces him as a software engineer and builder,
  // and says nothing about side hustles or consulting. Both old sites live in archive/.
  const off = [
    /side[- ]?hustle/i, /consult/i, /automat/i, /\bAI\b/, /\bclients?\b/i, /for (your )?business/i,
    /hire me/i, /work with me/i, /services?\b/i, /scorecard/i, /community/i, /skool/i, /\bdads?\b/i,
    /instagram/i, /tiktok/i, /youtube/i,
  ];
  for (const file of files) {
    if (file.endsWith('README.md')) continue; // the README explains where the old sites went
    const text = read(file);
    for (const re of off) {
      assert.ok(!re.test(text), `${re} found in ${rel(file)}`);
    }
  }
});

test('every picture on the home page exists and has alt text', () => {
  for (const [tag] of home.matchAll(/<img\b[^>]*>/g)) {
    const src = tag.match(/src="([^"]+)"/)?.[1];
    assert.ok(src, `img without src: ${tag}`);
    assert.ok(fs.existsSync(path.join(root, 'public', src)), `missing picture ${src}`);
    assert.ok(/\salt="[^"]+"/.test(tag), `img without alt text: ${src}`);
  }
  const og = home.match(/og:image" content="https:\/\/gabrieldealmeida\.com([^"]+)"/)?.[1];
  assert.ok(og && fs.existsSync(path.join(root, 'public', og)), 'share image must exist');
});

test('every link on every page goes somewhere that exists', () => {
  for (const page of ['index.html', 'privacy/index.html', '404.html']) {
    const html = read(path.join(root, 'public', page));
    for (const [, href] of html.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
      if (href.startsWith('#')) {
        assert.ok(new RegExp(`\\sid="${href.slice(1)}"`).test(html), `${page}: ${href} has no target`);
        continue;
      }
      assert.ok(['/', '/privacy'].includes(href), `${page}: unexpected link ${href}`);
    }
  }
});

test('the site collects no email addresses, anywhere', () => {
  const forbidden = [/<form\b/i, /<input\b/i, /type="email"/i, /mailto:/i, /api\/subscribe/i, /flodesk/i, /newsletter/i, /unsubscribe/i, /hello@/i];
  for (const file of files.filter((f) => /\.(html|js)$/.test(f))) {
    const text = read(file);
    for (const re of forbidden) {
      assert.ok(!re.test(text), `${re} found in ${rel(file)}`);
    }
  }
});

test('the site is in the palette: colours are defined once, in :root', () => {
  const css = read(path.join(root, 'public', 'assets', 'css', 'landing.css'));
  const outsideRoot = css.replace(/:root\s*\{[^}]*\}/, '');
  for (const [hex] of outsideRoot.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
    assert.fail(`${hex} in landing.css is outside the :root palette`);
  }
  for (const color of ['#203B92', '#FFF5E6', '#FF9A57']) {
    assert.ok(css.includes(color), `palette colour ${color} missing`);
  }
});
