<script>
  import Head from '$lib/components/Head.svelte';

  let { data } = $props();
</script>

<Head title="{data.title} · Defect Drainer" description="{data.title} of Defect Drainer." />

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
