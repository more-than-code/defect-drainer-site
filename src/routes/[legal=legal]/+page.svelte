<script>
  import { SiteHead } from '@more-than-code/product-kit-site';
  import { page } from '$app/state';
  import { IDENTITY } from '$lib/site.js';

  let { data } = $props();
</script>

<SiteHead
  site={IDENTITY}
  title="{data.title} · Defect Drainer"
  description="{data.title} of Defect Drainer."
  path={page.url.pathname}
/>

<article class="wrap legal">
  <!-- Approved legal text, committed by hand to src/content/; never user input. -->
  {@html data.html}
</article>

<style>
  .legal {
    max-width: 760px;
    padding-top: 48px;
    padding-bottom: 56px;
  }
</style>
