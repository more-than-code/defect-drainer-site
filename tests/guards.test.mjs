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
import { BUILD, SITE, buildFails, buildVariant, files } from './lib.mjs';

// Real customer, app, project and infra names that must never appear in the
// site: in file contents, file names or SVG text. Joe approved this list on
// 2026-11-18 ("Approve as proposed"). Matched case-insensitively as words.
const FORBIDDEN_NAMES = ['Tutored', 'ttd', 'Deploybot', 'Skill Forge', 'skill-forge', 'pi1', 'pi4'];

// Hosts a built file may link to. Everything else is a third-party URL.
const SITE_HOSTS = new Set([
  'defectdrainer.com',
  'console.defectdrainer.com',
  'api.defectdrainer.com',
  'mcp.defectdrainer.com',
]);
const WORKER_REPO = 'https://github.com/more-than-code/defect-drainer-worker';
const XML_NAMESPACES = new Set(['http://www.w3.org/2000/svg', 'http://www.sitemaps.org/schemas/sitemap/0.9']);

// Wording each gate controls. Absent from every file while its flag is off.
const GATED = {
  WORKER_LIVE: [/on your (own )?worker/i, /Add a worker/],
  GITHUB_LIVE: [/connect GitHub\b/i, /GitHub App/],
  OSS_RELEASE: [/open[\s-]*source/i, /Apache-2\.0/, /github\.com\/more-than-code/],
};

/** @type {Record<string, string>} */
const outputs = {};

before(() => {
  outputs.off = buildVariant('off', {});
  outputs.on = buildVariant('on', { WORKER_LIVE: '1', GITHUB_LIVE: '1', OSS_RELEASE: '1' });
  outputs.launch = buildVariant(
    'launch',
    { WORKER_LIVE: '1', GITHUB_LIVE: '1', OSS_RELEASE: '1', LAUNCH: '1' },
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

describe('forbidden names', () => {
  const patterns = FORBIDDEN_NAMES.map(
    (name) => new RegExp(`(^|[^a-z0-9])${name.replace(/[-\s]/g, '[-\\s_]?')}($|[^a-z0-9])`, 'i'),
  );
  test('no real name in any built or source file, or its file name', () => {
    const hits = [];
    for (const f of [...builtFiles(), ...sourceFiles()]) {
      for (const [i, re] of patterns.entries()) {
        if (re.test(f.rel)) hits.push(`${f.variant}: file name ${f.rel} matches ${FORBIDDEN_NAMES[i]}`);
        if (re.test(f.text)) hits.push(`${f.variant}: ${f.rel} contains ${FORBIDDEN_NAMES[i]}`);
      }
    }
    assert.deepEqual(hits, []);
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

describe('no client JavaScript, no third parties', () => {
  test('zero <script> tags and no .js files', () => {
    const hits = builtFiles()
      .filter((f) => f.rel.endsWith('.js') || /<script\b/i.test(f.text) || /javascript:/i.test(f.text))
      .map((f) => `${f.variant}: ${f.rel}`);
    assert.deepEqual(hits, []);
  });

  test('every URL is ours or the public worker repo', () => {
    const hits = [];
    for (const f of builtFiles()) {
      for (const url of f.text.match(/https?:\/\/[^\s"'<>)`\\]+/g) ?? []) {
        const clean = url.replace(/[.,;]+$/, '');
        if (XML_NAMESPACES.has(clean)) continue;
        if (clean === WORKER_REPO || clean.startsWith(`${WORKER_REPO}/`)) continue;
        const host = new URL(clean).hostname;
        if (clean.startsWith('https://') && SITE_HOSTS.has(host)) continue;
        hits.push(`${f.variant}: ${f.rel}: ${clean}`);
      }
    }
    assert.deepEqual(hits, []);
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
    const video = html.match(/<video\b[\s\S]*?<\/video>/)?.[0] ?? '';
    assert.match(video, /<video\b[^>]*\bcontrols\b/);
    assert.doesNotMatch(video, /\bautoplay\b/);
    const paths = [...video.matchAll(/(?:src|poster)="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(paths.sort(), ['/video/pitch-2.mp4', '/video/pitch-result.jpg', '/video/pitch.vtt']);
    for (const path of paths) assert.ok(existsSync(join(outputs.off, path)), path);
    const spoken = readFileSync(join(SITE, 'static/video/pitch.vtt'), 'utf8')
      .split('\n')
      .filter((line) => line && line !== 'WEBVTT' && !line.includes('-->'))
      .join(' ');
    // Compare words only: the captions punctuate for the voice's pauses.
    const words = (/** @type {string} */ s) => s.toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim();
    const transcript = visibleText(html.match(/<p id="pitch-text"[\s\S]*?<\/p>/)?.[0] ?? '');
    assert.equal(words(transcript.replace(/\s+/g, ' ')), words(spoken));
  });
});

describe('machine-readable files', () => {
  test('robots.txt names the sitemap; llms.txt names the intake address', () => {
    const dir = outputs.off;
    assert.match(readFileSync(join(dir, 'robots.txt'), 'utf8'), /^Sitemap: https:\/\/defectdrainer\.com\/sitemap\.xml$/m);
    assert.match(readFileSync(join(dir, 'llms.txt'), 'utf8'), /https:\/\/api\.defectdrainer\.com\/api\/intake/);
  });

  test('404 is noindex', () => {
    assert.match(readFileSync(join(outputs.off, '404.html'), 'utf8'), /name="robots" content="noindex"/);
  });

  // Pages serves 404.html at the missing address itself, so ./x breaks one folder deep.
  test('every address on the 404 page works at any depth', () => {
    const html = readFileSync(join(outputs.off, '404.html'), 'utf8');
    const urls = [...html.matchAll(/ (?:href|src)="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(urls.some((url) => url.endsWith('.css')));
    assert.deepEqual(urls.filter((url) => !/^(\/|#|https:|mailto:)/.test(url)), []);
  });

  test('home page has canonical, Open Graph and Twitter tags', () => {
    const html = readFileSync(join(outputs.off, 'index.html'), 'utf8');
    assert.match(html, /<link rel="canonical" href="https:\/\/defectdrainer\.com\/"/);
    assert.match(html, /property="og:image" content="https:\/\/defectdrainer\.com\/og\.png"/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.ok(existsSync(join(outputs.off, 'og.png')));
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
      const footer = html.slice(html.indexOf('<footer'));
      assert.deepEqual([...footer.matchAll(/Updated <time datetime="([^"]+)"/g)].map((m) => m[1]), [want], name);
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
    assert.deepEqual([...top.matchAll(/<(video|iframe|figure|img|svg)\b/g)].map((m) => m[1]), ['video']);
  });

  test("the home page's sections match README.md's section ranking table, in order", () => {
    const readme = readFileSync(join(SITE, 'README.md'), 'utf8');
    const table = readme.split('## Section ranking')[1].split('\n## ')[0];
    const want = [...table.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1]);
    const html = readFileSync(join(outputs.off, 'index.html'), 'utf8');
    const got = [...html.matchAll(/<section[^>]*aria-labelledby="([a-z-]+)"/g)].map((m) => m[1]);
    assert.ok(want.length > 0);
    assert.deepEqual(got, want);
  });

  test('no setup detail on the home page: no server address, command or API path', () => {
    for (const dir of [outputs.off, outputs.on]) {
      const html = readFileSync(join(dir, 'index.html'), 'utf8');
      assert.doesNotMatch(html, /mcp\.defectdrainer\.com|api\.defectdrainer\.com|claude mcp|<pre|<code/);
    }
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

  test('every link to an anchor on our pages has its target', () => {
    const dir = outputs.on;
    for (const { name, html } of pages(dir)) {
      for (const [, path, id] of html.matchAll(/href="(\/[a-z]*)?#([a-z-]+)"/g)) {
        const target = !path ? html : readFileSync(join(dir, path === '/' ? 'index.html' : `${path.slice(1)}.html`), 'utf8');
        assert.ok(target.includes(`id="${id}"`), `${name}: ${path ?? ''}#${id}`);
      }
    }
  });

  // Header record: README.md. GitHub is gated by OSS_RELEASE.
  for (const [variant, github] of /** @type {const} */ ([['legal', false], ['launch', true]])) {
    test(`the header on every page (${variant})`, () => {
      const links = ['/#compare', '/docs', ...(github ? [WORKER_REPO] : [])];
      const signIn = 'https://console.defectdrainer.com/signin';
      for (const { name, html } of pages(outputs[variant])) {
        const header = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
        const hrefs = [...header.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
        assert.deepEqual(hrefs, ['/', ...links, signIn, ...links], name);
        assert.match(header, /<a class="brand[^>]*aria-label="Defect Drainer"/, name);
        assert.equal([...header.matchAll(/class="button/g)].length, 1, name);
        if (github) assert.equal([...header.matchAll(/aria-label="[^"]* on GitHub"[^>]*>[\s\S]*?<svg[^>]*aria-hidden="true"[\s\S]*?<\/svg\s*>\s*GitHub/g)].length, 2, name);
      }
    });
  }

  test('every page but the 404 carries the link-preview tags', () => {
    const png = readFileSync(join(outputs.legal, 'og.png'));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
    for (const { name, html } of pages(outputs.legal)) {
      if (name === '404.html') continue;
      for (const tag of ['og:image" content="https://defectdrainer.com/og.png', 'og:image:alt"', 'og:title"', 'og:url" content="https://defectdrainer.com/', 'twitter:card" content="summary_large_image', 'twitter:image" content="https://defectdrainer.com/og.png', 'name="description"']) {
        assert.ok(html.includes(tag), `${name}: ${tag}`);
      }
    }
  });
});
