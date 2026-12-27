// Guards for the landing site (docs/hosting-and-landing.md §4.4 and §5.7).
// They build three variants into .test-out/ and check every file in each,
// plus `build/` when `pnpm build` made one (as a plain `pnpm build` does):
//   off    every flag 0: the build Ops uploads before launch
//   on     WORKER_LIVE, GITHUB_LIVE, OSS_RELEASE = 1, LAUNCH = 0
//   launch every flag 1, with placeholder (non-legal) Privacy/Terms fixtures
//   legal  every flag 0, with the repo's own src/content/ text (drafts render)
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { before, describe, test } from 'node:test';
import { checkSite } from '@more-than-code/product-kit-site-check';
import settings, { settingsFor } from '../site-check.config.mjs';
import { readFlags } from '../src/lib/flags.js';
import { FAMILY } from '../src/lib/family.js';
import { BUILD, SITE, buildFails, buildVariant, files } from './lib.mjs';

// Real customer, app, project and infra names that must never appear in the
// site: in file contents, file names or SVG text. Joe approved this list on
// 2026-11-18 ("Approve as proposed"). Matched case-insensitively as words.
// The one place that names sister products is the footer's family list
// (src/lib/family.js), which its own test checks.
const FORBIDDEN_NAMES = ['Tutored', 'ttd', 'Deploybot', 'Skill Forge', 'skill-forge', 'pi1', 'pi4'];

// Wording each gate controls. Absent from every file while its flag is off.
const GATED = {
  WORKER_LIVE: [/on your (own )?worker/i, /Add a worker/],
  GITHUB_LIVE: [/connect GitHub\b/i, /GitHub App/],
  OSS_RELEASE: [/open[\s-]*source/i, /Apache-2\.0/, /github\.com\/more-than-code\/defect-drainer-worker/],
};

/** @type {Record<string, string>} */
const outputs = {};

/** What the `on` and `launch` variants turn on. */
const ALL_LIVE = { WORKER_LIVE: '1', GITHUB_LIVE: '1', OSS_RELEASE: '1' };

before(() => {
  outputs.off = buildVariant('off', {});
  outputs.on = buildVariant('on', ALL_LIVE);
  outputs.launch = buildVariant(
    'launch',
    { ...ALL_LIVE, LAUNCH: '1' },
    { legal: 'fixtures' },
  );
  outputs.legal = buildVariant('legal', {}, { legal: 'repo' });
  if (existsSync(BUILD)) outputs.build = BUILD;
});

/** Built files of every variant. */
function builtFiles() {
  return Object.entries(outputs).flatMap(([variant, dir]) => files(dir).map((f) => ({ ...f, variant })));
}

/** Hand-written sources that end up in, or produce, the output. */
function sourceFiles() {
  return ['src', 'static', 'og'].flatMap((d) =>
    files(join(SITE, d)).map((f) => ({ ...f, rel: `${d}/${f.rel}`, variant: 'source' })),
  );
}

/** @param {string} html */
function visibleText(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/** The footer's sister products, or '' when a page has none. @param {string} html */
function familyBlock(html) {
  return html.match(/<div class="family\b[\s\S]*?<\/div>/)?.[0] ?? '';
}

/** A file's text without the family list. @param {{ rel: string, text: string }} f */
function withoutFamily({ rel, text }) {
  if (rel === 'src/lib/family.js') return '';
  return rel.endsWith('.html') ? text.replace(familyBlock(text), '') : text;
}

describe('forbidden names', () => {
  const patterns = FORBIDDEN_NAMES.map(
    (name) => new RegExp(`(^|[^a-z0-9])${name.replace(/[-\s]/g, '[-\\s_]?')}($|[^a-z0-9])`, 'i'),
  );
  test('no real name in any built or source file, or its file name', () => {
    const hits = [];
    for (const f of [...builtFiles(), ...sourceFiles()]) {
      for (const [i, re] of patterns.entries()) {
        if (re.test(f.rel)) hits.push(`${f.variant}: file name ${f.rel} matches ${FORBIDDEN_NAMES[i]}`);
        if (re.test(withoutFamily(f))) hits.push(`${f.variant}: ${f.rel} contains ${FORBIDDEN_NAMES[i]}`);
      }
    }
    assert.deepEqual(hits, []);
  });

  test('every footer lists the two sister products and nothing else', () => {
    assert.deepEqual(FAMILY.map(({ name }) => name), ['Deploybot', 'Skill Forge']);
    const want = FAMILY.map(({ name, href, line }) => `${href} ${name} ${line}`);
    for (const { name, html } of pages(outputs.legal)) {
      if (name === 'video/player.html') continue;
      const items = [...familyBlock(html).matchAll(/<li\b[\s\S]*?<\/li>/g)].map(([li]) => {
        const text = visibleText(li).replace(/\s+/g, ' ').trim();
        return `${li.match(/href="([^"]+)"/)?.[1]} ${text}`;
      });
      assert.deepEqual(items, want, name);
    }
  });
});

describe('wording', () => {
  test('"open source" only ever describes the worker', () => {
    const hits = [];
    for (const f of builtFiles()) {
      if (!/\.(html|txt|xml)$/.test(f.rel)) continue;
      const text = f.rel.endsWith('.html') ? visibleText(f.text) : f.text;
      for (const sentence of text.split(/(?<=[.!?:])\s+|\n+/)) {
        if (/open[\s-]*source/i.test(sentence) && !/\bworker\b/i.test(sentence)) {
          hits.push(`${f.variant}: ${f.rel}: "${sentence.trim()}"`);
        }
      }
    }
    assert.deepEqual(hits, []);
  });

  test('the pre-release worker sentence shows in Docs and llms.txt only while WORKER_LIVE=0', () => {
    const pre = 'through the Defect Drainer worker, which arrives with its first release.';
    const docs = (dir) => visibleText(readFileSync(join(dir, 'docs.html'), 'utf8')).replace(/\s+/g, ' ');
    const llms = (dir) => readFileSync(join(dir, 'llms.txt'), 'utf8');
    assert.ok(docs(outputs.off).includes(pre), 'off: docs');
    assert.ok(llms(outputs.off).includes(pre), 'off: llms.txt');
    for (const variant of ['on', 'launch']) {
      assert.ok(!docs(outputs[variant]).includes('arrives with its first release'), `${variant}: docs`);
      assert.ok(!llms(outputs[variant]).includes('arrives with its first release'), `${variant}: llms.txt`);
    }
  });

  test("closing a bug by Defect Drainer's own checks shows only while WORKER_LIVE=1 (25a5)", () => {
    const own = /or when (Defect Drainer's own|those) checks/;
    for (const page of ['docs.html', 'llms.txt']) {
      const read = (/** @type {string} */ dir) => visibleText(readFileSync(join(dir, page), 'utf8')).replace(/\s+/g, ' ');
      assert.doesNotMatch(read(outputs.off), own, `off: ${page}`);
      assert.match(read(outputs.on), own, `on: ${page}`);
    }
  });

  // Claims that were on the page and are not true of what ships (f53y).
  test('no claim that only proven fixes close a bug, or that an agent holds at most 5', () => {
    const hits = builtFiles()
      .filter((f) => /\.(html|txt)$/.test(f.rel))
      .filter((f) => /at most 5 open|only proven|closes only when|closed means fixed|verified fixes/i.test(visibleText(f.text)))
      .map((f) => `${f.variant}: ${f.rel}`);
    assert.deepEqual(hits, []);
  });

  test('no registered-trademark sign anywhere', () => {
    const hits = [...builtFiles(), ...sourceFiles()]
      .filter((f) => /®|&reg;|&#174;|&#xae;/i.test(f.text))
      .map((f) => `${f.variant}: ${f.rel}`);
    assert.deepEqual(hits, []);
  });

  // Joe, 2026-11-27: no trademark is registered, so the site makes no
  // trademark claim at all.
  test('the footer carries the support address and no trademark claim', () => {
    const html = readFileSync(join(outputs.off, 'index.html'), 'utf8');
    assert.match(html, /support@defectdrainer\.com/);
    const hits = builtFiles()
      .filter((f) => /\.(html|txt|xml)$/.test(f.rel) && /trademark|™/i.test(f.text))
      .map((f) => `${f.variant}: ${f.rel}`);
    assert.deepEqual(hits, []);
  });
});

// Product Kit's check: no script but the visit counter and the Docs navigation's, no address outside
// site-check.config.mjs, no dead link, link previews, the shared header, footer and video, the home page's
// sections, sitemap and robots.txt, on the pages as Pages serves them.
describe('site-check', () => {
  test('every build variant passes', () => {
    // `build/` was made with this environment's flags, the others with their own.
    const live = settingsFor(readFlags(ALL_LIVE));
    const off = settingsFor(readFlags({}));
    const problems = Object.entries(outputs).flatMap(([variant, dir]) => {
      const own = variant === 'build' ? settings : ['on', 'launch'].includes(variant) ? live : off;
      return checkSite(dir, own).problems.map((problem) => `${variant}: ${problem}`);
    });
    assert.deepEqual(problems, []);
  });
});

describe('gate flags', () => {
  for (const [flag, patterns] of Object.entries(GATED)) {
    test(`${flag} off: its wording is absent from every file`, () => {
      const hits = [];
      for (const f of files(outputs.off)) {
        for (const re of patterns) if (re.test(f.text)) hits.push(`${f.rel} matches ${re}`);
      }
      assert.deepEqual(hits, []);
    });

    test(`${flag} on: its wording is in Docs`, () => {
      const html = readFileSync(join(outputs.on, 'docs.html'), 'utf8');
      for (const re of patterns) assert.match(html, re);
    });
  }

  test('a flag that is not 0 or 1 fails the build', () => {
    assert.match(buildFails({ WORKER_LIVE: 'true' }), /WORKER_LIVE must be 0 or 1/);
  });
});

describe('launch', () => {
  test('no build writes _redirects: the apex serves only the site (H9 as amended)', () => {
    for (const [variant, dir] of Object.entries(outputs)) {
      assert.equal(existsSync(join(dir, '_redirects')), false, variant);
    }
  });

  test('no legal text: /privacy and /terms are not built, nor linked or in the sitemap', () => {
    for (const variant of ['off', 'on']) {
      const dir = outputs[variant];
      assert.equal(existsSync(join(dir, 'privacy.html')), false);
      assert.equal(existsSync(join(dir, 'terms.html')), false);
      assert.doesNotMatch(readFileSync(join(dir, 'index.html'), 'utf8'), /href="\/(privacy|terms)"/);
      assert.doesNotMatch(readFileSync(join(dir, 'sitemap.xml'), 'utf8'), /privacy|terms/);
    }
  });

  test('with approved text: /privacy and /terms are built, linked and in the sitemap', () => {
    const dir = outputs.launch;
    assert.match(readFileSync(join(dir, 'privacy.html'), 'utf8'), /TEST FIXTURE privacy/);
    assert.match(readFileSync(join(dir, 'terms.html'), 'utf8'), /TEST FIXTURE terms/);
    assert.match(readFileSync(join(dir, 'index.html'), 'utf8'), /href="\/privacy"[\s\S]*href="\/terms"/);
    const sitemap = readFileSync(join(dir, 'sitemap.xml'), 'utf8');
    assert.match(sitemap, /defectdrainer\.com\/privacy/);
    assert.match(sitemap, /defectdrainer\.com\/terms/);
  });

  test("the repo's legal text builds into /privacy and /terms, linked from the footer", () => {
    const dir = outputs.legal;
    assert.match(readFileSync(join(dir, 'privacy.html'), 'utf8'), /<h1>Privacy Policy<\/h1>/);
    assert.match(readFileSync(join(dir, 'terms.html'), 'utf8'), /<h1>Terms of Service<\/h1>/);
    assert.match(readFileSync(join(dir, 'index.html'), 'utf8'), /href="\/privacy"[\s\S]*href="\/terms"/);
  });

  test('the privacy page names the visit counter that every page loads', () => {
    const privacy = visibleText(readFileSync(join(outputs.legal, 'privacy.html'), 'utf8'));
    assert.equal([...privacy.matchAll(/GoatCounter/g)].length > 0, settings.goatcounter !== undefined);
  });

  test('a draft blank in legal text fails the production and LAUNCH builds', () => {
    const prod = buildFails({ CF_PAGES_BRANCH: 'main' }, { legal: 'draft' });
    assert.match(prod, /draft legal text can't be published: src\/content\/privacy\.html/);
    const launch = buildFails(
      { WORKER_LIVE: '1', GITHUB_LIVE: '1', OSS_RELEASE: '1', LAUNCH: '1' },
      { legal: 'draft' },
    );
    assert.match(launch, /draft legal text can't be published/);
  });

  test('LAUNCH=1 fails without approved legal text or live gates', () => {
    const out = buildFails({ LAUNCH: '1' });
    assert.match(out, /LAUNCH=1 is not ready/);
    assert.match(out, /missing approved text src\/content\/privacy\.html/);
    assert.match(out, /WORKER_LIVE=1 is required/);
    assert.match(out, /GITHUB_LIVE=1 is required/);
  });
});

describe('pitch video', () => {
  test('the visitor starts it, its files are built, and the page says what it says', () => {
    const html = readFileSync(join(outputs.off, 'index.html'), 'utf8');
    const block = html.slice(html.indexOf('data-site-video'), html.indexOf('id="value"'));
    // The film is on a page of its own, in a frame that is closed until the visitor opens it.
    assert.match(block, /<details class="player\b(?![^>]*\bopen\b)[^>]*>[\s\S]*?<iframe src="\/video\/player"/);
    const player = readFileSync(join(outputs.off, 'video/player.html'), 'utf8');
    const video = player.match(/<video\b[\s\S]*?<\/video>/)?.[0] ?? '';
    assert.match(video, /<video\b[^>]*\bcontrols\b/);
    const cover = block.match(/<img src="([^"]+)"/)?.[1];
    assert.equal(video.match(/poster="([^"]+)"/)?.[1], cover);
    const paths = [...video.matchAll(/(?:src|poster)="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(paths.sort(), ['/video/pitch-2.mp4', '/video/pitch-result.jpg', '/video/pitch.vtt']);
    for (const path of paths) assert.ok(existsSync(join(outputs.off, path)), path);
    const spoken = readFileSync(join(SITE, 'static/video/pitch.vtt'), 'utf8')
      .split('\n')
      .filter((line) => line && line !== 'WEBVTT' && !line.includes('-->'))
      .join(' ');
    // Compare words only: the captions punctuate for the voice's pauses.
    const words = (/** @type {string} */ s) => s.toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
    const transcript = visibleText(block.match(/<div class="words\b[\s\S]*?<\/div>/)?.[0] ?? '');
    assert.equal(words(transcript.replace(/\s+/g, ' ')), words(spoken));
  });
});

describe('machine-readable files', () => {
  test('llms.txt names the intake address', () => {
    assert.match(readFileSync(join(outputs.off, 'llms.txt'), 'utf8'), /https:\/\/api\.defectdrainer\.com\/api\/intake/);
  });

  test('404 is noindex', () => {
    assert.match(readFileSync(join(outputs.off, '404.html'), 'utf8'), /name="robots" content="noindex"/);
  });
});

/** Every built page of a variant, as { name, html }. @param {string} dir */
function pages(dir) {
  return files(dir)
    .filter((f) => f.rel.endsWith('.html'))
    .map((f) => ({ name: f.rel, html: f.text }));
}

describe('Updated date', () => {
  test('every page shows one real date from git history, and the sitemap has the same', () => {
    const want = execFileSync(
      'git',
      ['log', '-1', '-M100%', '--diff-filter=AMD', '--date=format-local:%Y-%m-%d', '--format=%cd', '--', 'src/routes', 'src/lib', 'src/content', 'static'],
      { cwd: SITE, encoding: 'utf8', env: { ...process.env, TZ: 'UTC' } },
    ).trim();
    assert.match(want, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(want <= new Date().toISOString().slice(0, 10), `${want} is in the future`);
    for (const { name, html } of pages(outputs.legal)) {
      if (name === 'video/player.html') continue;
      assert.deepEqual([...html.matchAll(/<time datetime="([^"]+)" data-site-updated/g)].map((m) => m[1]), [want], name);
    }
    const sitemap = readFileSync(join(outputs.legal, 'sitemap.xml'), 'utf8');
    const dates = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
    assert.deepEqual(dates, dates.map(() => want));
    assert.equal(dates.length, [...sitemap.matchAll(/<loc>/g)].length);
  });
});

describe('page structure', () => {
  test('the hero has one picture, the video, before the value cards', () => {
    const html = readFileSync(join(outputs.off, 'index.html'), 'utf8');
    const top = html.slice(html.indexOf('<main'), html.indexOf('id="value"'));
    assert.equal(top.split('data-site-video').length, 2);
    const [hero, video] = top.split('data-site-video');
    const pictures = (/** @type {string} */ part) => [...part.matchAll(/<(video|iframe|figure|img|svg)\b/g)].map((m) => m[1]);
    assert.deepEqual(pictures(hero), []);
    assert.deepEqual(pictures(video), ['img', 'svg', 'iframe']); // cover, play sign, film
  });

  // site-check compares the built page with the settings; this keeps the settings and README.md the same.
  test("site-check's section list is README.md's section ranking table", () => {
    const readme = readFileSync(join(SITE, 'README.md'), 'utf8');
    const table = readme.split('## Section ranking')[1].split('\n## ')[0];
    const want = [...table.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
    assert.deepEqual(settings.frame?.sections, want);
  });

  test('no setup detail on the home page: no server address, command or API path', () => {
    for (const dir of [outputs.off, outputs.on]) {
      const html = readFileSync(join(dir, 'index.html'), 'utf8');
      assert.doesNotMatch(html, /mcp\.defectdrainer\.com|api\.defectdrainer\.com|claude mcp|<pre|<code/);
    }
  });

  // site-check fails on a link to a missing section, not on a section the navigation leaves out.
  test("the Docs navigation lists the page's sections, in order and in the headings' words", () => {
    const html = readFileSync(join(outputs.on, 'docs.html'), 'utf8');
    const nav = html.match(/<nav\b[^>]*data-site-docs-nav[\s\S]*?<\/nav>/)?.[0] ?? '';
    const lists = [...nav.matchAll(/<ul class="sections[\s\S]*?<\/ul>/g)].map(([list]) =>
      [...list.matchAll(/<a href="#([a-z-]+)"[^>]*>([^<]+)</g)].map((m) => `${m[1]} ${m[2]}`),
    );
    const want = [...html.matchAll(/<h2 id="([a-z-]+)"[^>]*>([^<]+)</g)].map((m) => `${m[1]} ${m[2]}`);
    assert.ok(want.length > 0);
    assert.deepEqual(lists, [want, want]); // the bar on a computer, and "On this page" on a phone
  });

  test('Docs and llms.txt give the same MCP address, prompt and intake address', () => {
    const docs = visibleText(readFileSync(join(outputs.off, 'docs.html'), 'utf8'));
    const llms = readFileSync(join(outputs.off, 'llms.txt'), 'utf8');
    for (const text of [docs, llms]) {
      assert.ok(text.includes('https://mcp.defectdrainer.com/mcp'));
      assert.ok(text.includes('https://api.defectdrainer.com/api/intake'));
    }
    assert.ok(docs.includes('Read https://defectdrainer.com/llms.txt and help me set up Defect Drainer.'));
  });
});
