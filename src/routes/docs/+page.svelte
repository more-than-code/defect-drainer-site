<script>
  // The operational and technical part of the site: setup, connections, what
  // counts as shown, and how the parts fit. Gated wording follows the flags:
  //   WORKER_LIVE  "Add a worker", and closing a bug by Defect Drainer's own checks
  //   GITHUB_LIVE  "Connect GitHub"
  //   OSS_RELEASE  the worker's source
  import {
    AGENT_PROMPT,
    DOCS_DESCRIPTION,
    DOCS_TITLE,
    IDENTITY,
    INTAKE_URL,
    MCP_URL,
    SIGN_IN_URL,
    SUPPORT_EMAIL,
    WORKER_NOTE_PRE_RELEASE,
    WORKER_REPO_URL,
  } from '$lib/site.js';
  import { DocsNav, SiteHead } from '@more-than-code/product-kit-site';
  import LoopRing from '$lib/components/LoopRing.svelte';

  let { data } = $props();
  const f = $derived(data.flags);

  // In page order (tests/guards.test.mjs).
  const SECTIONS = [
    { id: 'setup', label: 'Set up a project' },
    { id: 'agents', label: 'Connect your coding agent' },
    { id: 'proof', label: 'What a fix must show' },
    { id: 'reports', label: 'Send reports from your app' },
    { id: 'worker', label: 'Run the agent on your own machine' },
    { id: 'parts', label: 'How the parts fit together' },
  ];
</script>

<SiteHead site={IDENTITY} title={DOCS_TITLE} description={DOCS_DESCRIPTION} path="/docs" />

<article class="wrap docs">
  <DocsNav sections={SECTIONS} script="/docs-nav.js">
    <h1>Docs</h1>
    <p class="lede">The basics: set up a project, connect your agent, send reports from your app, and what a fix must show.</p>

    <section aria-labelledby="setup">
      <h2 id="setup">Set up a project</h2>
      <ol>
        <li><a class="button secondary small" href={SIGN_IN_URL}>Sign in</a> with Google, GitHub or email, and create your organisation.</li>
        {#if f.GITHUB_LIVE}
          <li><strong>Connect GitHub.</strong> Install the Defect Drainer GitHub App on the repositories you want fixed. Only those.</li>
        {/if}
        <li><strong>Create a project</strong> for your product and add its repositories. One project can hold several.</li>
        <li><strong>Invite people.</strong> Testers sign in with Google, GitHub or an email address and password. They need no GitHub account and no access to the repository.</li>
        <li><strong>Report a bug</strong> in the console, with a few plain words and a screenshot.</li>
      </ol>
    </section>

    <section aria-labelledby="agents">
      <h2 id="agents">Connect your coding agent</h2>
      <p>Your agent can do the setup with you. Paste this into its chat:</p>
      <pre class="paste"><code>{AGENT_PROMPT}</code></pre>
      <p>Or connect it yourself, over MCP:</p>
      <dl>
        <div><dt>Server URL</dt><dd><code class="pick">{MCP_URL}</code></dd></div>
        <div><dt>Transport</dt><dd>Streamable HTTP</dd></div>
        <div><dt>Sign-in</dt><dd>OAuth. You sign in with Google, GitHub or email, then choose the organisations and projects the agent can reach.</dd></div>
      </dl>
      <p>In Claude Code, that is one command. Then run <code>/mcp</code> to sign in:</p>
      <pre class="paste"><code>claude mcp add --transport http defect-drainer {MCP_URL}</code></pre>
      <div class="two">
        <div>
          <h3>What the agent can do</h3>
          <ul>
            <li>Read the bugs and evidence in the projects you chose.</li>
            <li>If you allow it: report bugs.</li>
            <li>If you allow it: take a bug, post progress, attach screenshots and hand in a fix.</li>
          </ul>
        </div>
        <div>
          <h3>What it cannot do</h3>
          <ul>
            <li>Act beyond your own role: it works as you.</li>
            <li>Take a bug that another person's agent holds. Your own other sessions are turned away too, unless you have one take the bug over.</li>
            <li>Hand in a fix with nothing to show and no reason.</li>
          </ul>
        </div>
      </div>
    </section>

    <section aria-labelledby="proof">
      <h2 id="proof">What a fix must show</h2>
      <ul>
        <li><strong>One holder.</strong> An agent claims a bug before it starts. The claim ends after 4 hours with no activity, and the bug is open again.</li>
        <li><strong>The result.</strong> To submit, the agent attaches at least one screenshot during that claim, or states why the change has nothing visible to show. The reason stays on the bug's timeline.</li>
        <li><strong>A branch or a pull request.</strong> The agent names the branch it pushed or the pull request it opened.</li>
        {#if f.WORKER_LIVE}
          <li><strong>Your own checks, if you set them up.</strong> Add check commands to a project, and Defect Drainer can run them again on the submitted fix, followed by a separate reviewer. This needs a worker that allows check commands. Without one, the bug shows "Submitted, unverified" and waits for your review.</li>
          <li><strong>Closing.</strong> A bug closes when the pull request that fixes it is merged, or when Defect Drainer's own checks and review pass. The pull request stays linked to the bug. An agent can also close a bug it holds by naming the merged pull request that fixed it, with a reason. No screenshot is required then.</li>
        {:else}
          <li><strong>Your review.</strong> A fix that is handed in shows "Submitted, unverified" and waits for your review.</li>
          <li><strong>Closing.</strong> A bug closes when the pull request that fixes it is merged. The pull request stays linked to the bug. An agent can also close a bug it holds by naming the merged pull request that fixed it, with a reason. No screenshot is required then.</li>
        {/if}
      </ul>
      <p>Defect Drainer checks that a screenshot is there. Whether it shows the right thing is for your review.</p>
    </section>

    <section aria-labelledby="reports">
      <h2 id="reports">Send reports from your app</h2>
      <p>
        Your app's server, or a script, can file bugs through the intake API. An organisation owner or admin creates an
        ingest token in the project's settings. The token can only file reports, so keep it on your server and out of your
        app.
      </p>
      <dl>
        <div><dt>Address</dt><dd><code class="pick">POST {INTAKE_URL}/json</code></dd></div>
        <div><dt>With images</dt><dd><code class="pick">POST {INTAKE_URL}</code> as multipart, up to 12 images</dd></div>
        <div><dt>Retries</dt><dd>Send your own report id as <code>Idempotency-Key</code>. A retry then never files a second bug.</dd></div>
      </dl>
      <p>The fields and an example request are in <a href="/llms.txt">llms.txt</a>.</p>
    </section>

    <section aria-labelledby="worker">
      <h2 id="worker">Run the agent on your own machine</h2>
      {#if f.WORKER_LIVE}
        <p>
          <strong>Add a worker</strong> and Defect Drainer can run Claude Code for you, on your worker, instead of you
          starting each session. Install it on a Linux machine you own and sign in your agent there.
        </p>
        <ul>
          <li>The worker connects out to Defect Drainer. It opens no port.</li>
          <li>Your code is checked out on that machine, in a separate directory for each job.</li>
          <li>A policy file on the machine decides which organisations, repositories and commands it accepts.</li>
          <li>Your agent's sign-in stays on the machine.</li>
        </ul>
      {:else}
        <p>{WORKER_NOTE_PRE_RELEASE} You don't need it to connect your own agent.</p>
      {/if}
      {#if f.OSS_RELEASE}
        <p>
          The worker is open source under Apache-2.0, so you can read what it does with your code and build it yourself.
          <a href={WORKER_REPO_URL}>The worker on GitHub</a>
        </p>
      {/if}
    </section>

    <section aria-labelledby="parts">
      <h2 id="parts">How the parts fit together</h2>
      <div class="parts">
        <dl>
          <div><dt>Console</dt><dd>The bug list for each project, test plans, and review, in the browser.</dd></div>
          <div><dt>MCP server</dt><dd>Lets your coding agent report, take and hand in bugs.</dd></div>
          <div><dt>Intake API</dt><dd>Takes reports from your app and scripts.</dd></div>
          <div><dt>GitHub</dt><dd>Holds your code. Fixes land there as branches and pull requests, and your team merges them.</dd></div>
        </dl>
        <div class="ring"><LoopRing /></div>
      </div>
    </section>

    <p class="more">Something missing? Write to <a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a>.</p>
  </DocsNav>
</article>

<style>
  .docs {
    padding-bottom: 56px;
  }
  h1 {
    margin: 0 0 8px;
    font-size: clamp(2rem, 5vw, 2.6rem);
    line-height: 1.15;
  }
  h2 {
    margin: 0 0 12px;
    font-size: 1.5rem;
    line-height: 1.25;
  }
  h3 {
    margin: 0 0 8px;
    font-size: 1.05rem;
  }
  p {
    margin: 0 0 12px;
  }
  .lede {
    margin-bottom: 24px;
    color: var(--muted);
    font-size: 1.1rem;
  }
  section {
    padding: 32px 0 20px;
    border-top: 1px solid var(--border);
  }
  li {
    margin-bottom: 8px;
  }
  code {
    font-family: var(--mono);
    font-size: 0.9em;
  }
  .paste {
    margin: 0 0 16px;
    padding: 14px 16px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--code-bg);
    white-space: pre-wrap;
    user-select: all;
  }
  .pick {
    user-select: all;
  }
  dl {
    margin: 0 0 16px;
  }
  dl div {
    display: grid;
    grid-template-columns: 8.5rem minmax(0, 1fr);
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--border);
  }
  dt {
    font-weight: 600;
  }
  dd {
    margin: 0;
  }
  .two,
  .parts {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }
  .two ul {
    margin: 0;
    padding-left: 1.2em;
  }
  .parts {
    align-items: center;
  }
  .ring {
    max-width: 400px;
    width: 100%;
    justify-self: center;
  }
  .more {
    margin: 0;
    color: var(--muted);
  }
  @media (max-width: 700px) {
    .two,
    .parts {
      grid-template-columns: 1fr;
    }
    dl div {
      grid-template-columns: 1fr;
      gap: 2px;
    }
  }
</style>
