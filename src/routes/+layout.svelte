<script>
  import { page } from '$app/state';
  import { SIGN_IN_URL, SITE_ORIGIN, SUPPORT_EMAIL, WORKER_REPO_URL } from '$lib/site.js';

  let { data, children } = $props();

  // Header record: README.md. Page links in ranking order.
  const LINKS = [
    { href: '/#compare', label: 'Compare' },
    { href: '/docs', label: 'Docs' },
  ];

  const updatedText = $derived(
    new Date(data.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  );
  const canonical = $derived(`${SITE_ORIGIN}${page.url.pathname === '/' ? '/' : page.url.pathname}`);
</script>

<svelte:head>
  <link rel="canonical" href={canonical} />
</svelte:head>

<a class="skip" href="#main">Skip to content</a>

{#snippet github()}
  <!-- Octicons mark-github, MIT, Copyright GitHub Inc. (static/licenses/octicons.txt) -->
  <svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false"
    ><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" /></svg
  > GitHub
{/snippet}

<header class="site-header">
  <div class="wrap header-row">
    <a class="brand" href="/" aria-label="Defect Drainer">
      <img src="/favicon.svg" alt="" width="32" height="32" />
      <span>Defect Drainer</span>
    </a>
    <nav aria-label="Main">
      {#each LINKS as link (link.href)}
        <a class="nav-link wide-only" href={link.href}>{link.label}</a>
      {/each}
      {#if data.flags.OSS_RELEASE}
        <a class="nav-link wide-only github" href={WORKER_REPO_URL} aria-label="Defect Drainer worker on GitHub">{@render github()}</a>
      {/if}
      <a class="button small" href={SIGN_IN_URL}>Sign in</a>
      <details class="menu">
        <summary>Menu</summary>
        <ul>
          {#each LINKS as link (link.href)}
            <li><a href={link.href}>{link.label}</a></li>
          {/each}
          {#if data.flags.OSS_RELEASE}
            <li><a class="github" href={WORKER_REPO_URL} aria-label="Defect Drainer worker on GitHub">{@render github()}</a></li>
          {/if}
        </ul>
      </details>
    </nav>
  </div>
</header>

<main id="main">
  {@render children()}
</main>

<footer class="site-footer">
  <div class="wrap footer-row">
    <p class="updated">Updated <time datetime={data.updated}>{updatedText}</time></p>
    <ul class="footer-links">
      <li><a href="/docs">Docs</a></li>
      <li><a href="/llms.txt">For AI agents: llms.txt</a></li>
      {#if data.legal.includes('privacy')}<li><a href="/privacy">Privacy</a></li>{/if}
      {#if data.legal.includes('terms')}<li><a href="/terms">Terms</a></li>{/if}
      <li><a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a></li>
    </ul>
  </div>
</footer>

<style>
  :global(:root) {
    --bg: #ffffff;
    --bg-soft: #f4f7f6;
    --card: #ffffff;
    --text: #14201c;
    --muted: #4d5c57;
    --border: #d6e0dc;
    --brand: #0f6e56;
    --brand-text: #0b5a46;
    --on-brand: #ffffff;
    --ok: #0b6b3a;
    --danger: #b42318;
    --warn: #8a5300;
    --info: #1d5fb8;
    --code-bg: #eef3f1;
    --radius: 12px;
    --font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }
  @media (prefers-color-scheme: dark) {
    :global(:root) {
      --bg: #0e1513;
      --bg-soft: #141d1a;
      --card: #18231f;
      --text: #e6efeb;
      --muted: #a7b7b1;
      --border: #2b3a35;
      --brand: #5dcaa5;
      --brand-text: #7fd8b9;
      --on-brand: #06231b;
      --ok: #6fd69c;
      --danger: #f97066;
      --warn: #f5b94a;
      --info: #84adff;
      --code-bg: #101a17;
    }
  }
  :global(*, *::before, *::after) {
    box-sizing: border-box;
  }
  :global(html) {
    -webkit-text-size-adjust: 100%;
    scroll-behavior: smooth;
    scroll-padding-top: 72px;
  }
  :global(body) {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font);
    font-size: 1rem;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  :global(a) {
    color: var(--brand-text);
  }
  :global(.wrap) {
    width: 100%;
    max-width: 1080px;
    margin: 0 auto;
    padding: 0 16px;
  }
  :global(.button) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    min-width: 44px;
    padding: 10px 20px;
    border-radius: 999px;
    border: 1px solid var(--brand);
    background: var(--brand);
    color: var(--on-brand);
    font-weight: 600;
    text-decoration: none;
  }
  :global(.button.secondary) {
    background: transparent;
    color: var(--brand-text);
  }
  :global(.button.small) {
    flex: none;
    padding: 8px 16px;
    white-space: nowrap;
  }
  :global(:focus-visible) {
    outline: 3px solid var(--brand);
    outline-offset: 2px;
  }

  .skip {
    position: absolute;
    left: -999px;
    top: 8px;
  }
  .skip:focus {
    left: 8px;
    padding: 8px 12px;
    background: var(--card);
    z-index: 10;
  }
  .site-header {
    border-bottom: 1px solid var(--border);
    background: var(--bg);
  }
  .header-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 64px;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    color: var(--text);
    font-weight: 700;
    text-decoration: none;
  }
  nav {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .nav-link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    padding: 0 8px;
    color: var(--muted);
    text-decoration: none;
  }
  .nav-link:hover {
    color: var(--text);
  }
  .github {
    gap: 6px;
  }
  .menu {
    display: none;
  }
  .menu summary {
    display: flex;
    align-items: center;
    min-height: 44px;
    padding: 0 8px;
    cursor: pointer;
    font-weight: 600;
    white-space: nowrap;
    list-style: none;
  }
  .menu summary::-webkit-details-marker {
    display: none;
  }
  .menu ul {
    position: absolute;
    inset: 100% 0 auto;
    margin: 0;
    padding: 8px 16px;
    border-bottom: 1px solid var(--border);
    background: var(--bg);
    list-style: none;
  }
  .menu a {
    display: flex;
    align-items: center;
    min-height: 44px;
    color: var(--text);
    text-decoration: none;
  }
  @media (max-width: 640px) {
    .site-header {
      position: sticky;
      top: 0;
      z-index: 5;
    }
    .wide-only {
      display: none;
    }
    .menu {
      display: block;
    }
  }
  @media (max-width: 359px) {
    .header-row,
    .brand,
    nav {
      gap: 6px;
    }
  }
  .site-footer {
    border-top: 1px solid var(--border);
    background: var(--bg-soft);
    color: var(--muted);
    font-size: 0.9rem;
  }
  .footer-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0 24px;
    padding-top: 16px;
    padding-bottom: 16px;
  }
  .updated {
    margin: 0;
  }
  .footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 16px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .footer-links a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
</style>
