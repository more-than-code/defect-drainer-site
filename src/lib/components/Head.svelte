<!-- The link-preview and description tags every public page carries. -->
<script>
  import { page } from '$app/state';
  import { OG_ALT, SITE_ORIGIN } from '$lib/site.js';

  /** @type {{ title: string, description: string }} */
  let { title, description } = $props();
  const url = $derived(`${SITE_ORIGIN}${page.url.pathname}`);
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Defect Drainer" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content="{SITE_ORIGIN}/og.png" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={OG_ALT} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content="{SITE_ORIGIN}/og.png" />
  <meta name="twitter:image:alt" content={OG_ALT} />
</svelte:head>
