<script>
  import { SiteFooter, SiteHeader } from '@more-than-code/product-kit-site';
  import { FAMILY } from '$lib/family.js';
  import { IDENTITY, SIGN_IN_URL, SITE_REPO_URL, SUPPORT_EMAIL, WORKER_REPO_URL } from '$lib/site.js';

  let { data, children } = $props();

  // Header record: README.md. Page links in ranking order.
  /** @type {import('@more-than-code/product-kit-site').SiteHeaderLink[]} */
  const LINKS = [
    { href: '/#compare', label: 'Compare', icon: 'compare' },
    { href: '/docs', label: 'Docs', icon: 'docs' },
  ];
</script>

<a class="skip" href="#main">Skip to content</a>

<SiteHeader
  name={IDENTITY.name}
  text={IDENTITY.name}
  links={LINKS}
  github={data.flags.OSS_RELEASE ? { href: WORKER_REPO_URL, label: 'Defect Drainer worker on GitHub' } : undefined}
  signIn={{ href: SIGN_IN_URL }}
>
  {#snippet logo()}<img src="/favicon.svg" alt="" width="32" height="32" />{/snippet}
</SiteHeader>

<main id="main">
  {@render children()}
</main>

<SiteFooter
  privacy={data.legal.includes('privacy') ? '/privacy' : null}
  terms={data.legal.includes('terms') ? '/terms' : null}
  source={SITE_REPO_URL}
  email={SUPPORT_EMAIL}
  family={FAMILY}
  updated={data.updated}
/>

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
    scroll-padding-top: 32px;
  }
  /* The header stays at the top on small screens only. */
  @media (max-width: 640px) {
    :global(html) {
      scroll-padding-top: 72px;
    }
  }
  :global(body) {
    /* The look of Product Kit's header, footer and video. */
    --site-bg: var(--bg);
    --site-fg: var(--text);
    --site-muted: var(--muted);
    --site-border: var(--border);
    --site-primary: var(--brand);
    --site-on-primary: var(--on-brand);
    --site-radius: 999px;
    --site-width: 1080px;
    --site-footer-bg: var(--bg-soft);
    /* The free part of the video's cover, above its words. */
    --site-play-place: start;
    --site-play-margin: 8% 0 0 5.8%;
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
    z-index: 30; /* over the header */
  }
</style>
