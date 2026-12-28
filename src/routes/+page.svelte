<script>
  // The primary page: what a team gets. Setup, protocol and how-it-is-built
  // detail lives on /docs. Section order and weight: README.md, "Section
  // ranking". Claims and their sources: README.md, "Claims ledger".
  import { PitchVideo, SiteHead } from '@more-than-code/product-kit-site';
  import { DESCRIPTION, IDENTITY, SUPPORT_EMAIL, TITLE, VIDEO } from '$lib/site.js';
  import Icon from '$lib/components/Icon.svelte';

  // The voiceover, word for word (static/video/pitch.vtt), so the message is
  // there without playing the video.
  const videoWords = [
    "Your agent says the bug is fixed. Is it? So you open the app and check it yourself. Then you do it again for the next one. Two agents pick up the same bug. A tester's report gets lost in a chat. The more agents you run, the more there is to check. With Defect Drainer, an agent can't just say it's fixed. It shows you the result, or tells you why there's nothing to see. The testers you invite report to one list, with no repository access. And each bug has one agent on it at a time. Agents say it's fixed. Defect Drainer makes them show you.",
  ];

  const values = [
    {
      icon: 'camera',
      tone: 'ok',
      title: 'See the fix, not just the word "fixed"',
      text: 'Look at a screenshot of the result before you read any code. If nothing changed on screen, the agent says why.',
    },
    {
      icon: 'inbox',
      tone: 'info',
      title: 'Every bug in one list',
      text: 'Testers you invite report what they see, and need no GitHub account. Your app can report too.',
    },
    {
      icon: 'claim',
      tone: 'warn',
      title: 'No work done twice',
      text: 'While one agent works on a bug, others are turned away and can take the next one.',
    },
    {
      icon: 'merge',
      tone: 'ok',
      title: 'Your team decides what ships',
      text: 'Agents can offer a fix on GitHub as a pull request: a proposed change that your team reads, then accepts or turns down.',
    },
  ];

  // GitHub and Linear facts: their own docs, checked 2026-12-23 (README.md).
  const compare = [
    {
      topic: 'Who can report a bug?',
      dd: 'Anyone you invite, with a Google or GitHub sign-in. A Google account is enough: no GitHub account and no access to the repository.',
      github: 'On a private repository, people who have access to that repository.',
      linear: 'Your workspace members. People without an account can send requests by Slack, email or web form, depending on your plan.',
    },
    {
      topic: 'Who can fix it?',
      dd: 'Your own coding agent, connected to Defect Drainer.',
      github: 'The people you assign, or an agent such as Copilot, Claude or Codex.',
      linear: 'The person you assign, with an agent added to help.',
    },
    {
      topic: 'What does an agent hand in?',
      dd: 'A branch or pull request, with a screenshot or a note saying why there is none. Without either, the fix is refused.',
      github: "A pull request. Copilot's agent runs your tests and GitHub's security checks first, by default, and it can take screenshots.",
      linear: "A draft pull request. Linear's agent can test the change and take screenshots.",
    },
    {
      topic: 'Can two agents take the same bug?',
      dd: 'No. One holds it at a time.',
      github: 'Yes, if you assign both. You can give one issue to Copilot, Claude and Codex and compare what they do.',
      linear: 'An issue has one responsible person, with an agent added.',
    },
  ];
</script>

<SiteHead site={IDENTITY} title={TITLE} description={DESCRIPTION} path="/" />

<section class="hero">
  <div class="wrap">
    <h1>Agents say it's fixed. <em>Defect Drainer makes them show you.</em></h1>
    <p class="lede">
      Put your bugs in one list for your coding agents. To hand in a fix, an agent must show a
      screenshot, or say why nothing changed on screen.
    </p>
    <div class="actions">
      <a class="button" href="/docs#setup">Get started</a>
      <span class="note">Free during early access</span>
    </div>
  </div>
</section>

<section class="pitch" aria-labelledby="video">
  <div class="wrap">
    <h2 id="video">Watch the video <span>1 minute, with sound</span></h2>
    <PitchVideo
      {...VIDEO}
      length="1:00"
      labels={{ watch: 'Play' }}
      words={videoWords}
      note="Illustrative interface: the shop, bugs and names are made up."
    />
  </div>
</section>

<section class="band" aria-labelledby="value">
  <div class="wrap">
    <h2 id="value">What your team gets</h2>
    <ul class="cards">
      {#each values as v (v.title)}
        <li class="card">
          <span class="card-icon {v.tone}"><Icon name={v.icon} /></span>
          <h3>{v.title}</h3>
          <p>{v.text}</p>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section aria-labelledby="how-it-works">
  <div class="wrap example-grid">
    <div>
      <h2 id="how-it-works">What happens to a bug</h2>
      <ol class="walk">
        <li><span class="walk-icon info"><Icon name="report" size={18} /></span><span><strong>Someone reports it</strong> in plain words, with a screenshot.</span></li>
        <li><span class="walk-icon warn"><Icon name="agent" size={18} /></span><span><strong>One agent takes it</strong> and works on a fix.</span></li>
        <li><span class="walk-icon ok"><Icon name="camera" size={18} /></span><span><strong>The agent shows the result.</strong> The word "fixed" on its own is refused.</span></li>
        <li><span class="walk-icon ok"><Icon name="merge" size={18} /></span><span><strong>The bug closes when the fix is merged,</strong> with a link to its pull request.</span></li>
      </ol>
    </div>
    <figure class="example-art">
      <div class="window">
        <div class="defect">
          <span class="status danger">High</span>
          <h3>Cart total shows NaN after removing a coupon</h3>
          <p>Reported by a tester, with a screenshot</p>
        </div>
        <ol class="talk">
          <li class="from-agent"><span class="who">Coding agent</span><p>Fixed.</p></li>
          <li class="from-dd"><span class="who">Defect Drainer</span><p><span class="status warn">Not accepted</span> Show the result first.</p></li>
          <li class="from-agent">
            <span class="who">Coding agent</span>
            <div class="shot">
              <span>2 items <b>$42.00</b></span><span>Coupon removed <b>$0.00</b></span><span class="total">Total <b>$42.00</b></span>
            </div>
          </li>
          <li class="from-dd"><span class="who">Defect Drainer</span><p><span class="status ok">Handed in</span> Ready for you to review.</p></li>
        </ol>
      </div>
      <figcaption>Illustrative interface, made-up shop app.</figcaption>
    </figure>
  </div>
</section>

<section class="band" aria-labelledby="agents">
  <div class="wrap">
    <h2 id="agents">Use it from your coding agent</h2>
    <p class="section-lede">
      Keep the agent you already use, such as Claude Code. Connect it once, then ask in plain words: "take the next bug
      and fix it", or "report what we just found".
    </p>
    <div class="flow" role="img" aria-label="You and your testers, and your coding agent, both work with Defect Drainer, which holds the bug list. Fixes arrive in your GitHub repository.">
      <div class="flow-col" aria-hidden="true">
        <div class="box"><Icon name="people" /><b>You and your testers</b><span>report and review in the browser</span></div>
        <div class="box"><Icon name="agent" /><b>Your coding agent</b><span>takes bugs and hands in fixes</span></div>
      </div>
      <span class="arrow" aria-hidden="true"></span>
      <div class="box main" aria-hidden="true"><Icon name="inventory" /><b>Defect Drainer</b><span>one list, who is on each bug, and what each fix looks like</span></div>
      <span class="arrow" aria-hidden="true"></span>
      <div class="box" aria-hidden="true"><Icon name="ship" /><b>Your GitHub repository</b><span>where the fixes arrive</span></div>
    </div>
    <p class="after"><a class="button secondary" href="/docs#agents">How to connect your agent</a></p>
  </div>
</section>

<section aria-labelledby="safety">
  <div class="wrap">
    <h2 id="safety">What stays under your control</h2>
    <ul class="limits">
      <li><Icon name="check" /><span><strong>Merging.</strong> Defect Drainer never merges a pull request.</span></li>
      <li><Icon name="check" /><span><strong>Access.</strong> You choose which projects your agent can reach, and whether it can only read or also report and fix.</span></li>
    </ul>
  </div>
</section>

<section class="band" aria-labelledby="compare">
  <div class="wrap">
    <h2 id="compare">How it compares with GitHub Issues and Linear</h2>
    <p class="section-lede">
      Both can give a bug to a coding agent, and may be all you need. Defect Drainer is for teams that don't accept a
      fix on the agent's word alone.
    </p>
    <details class="more">
      <summary>See the comparison, question by question</summary>
      <table class="compare">
        <caption class="visually-hidden">Defect Drainer compared with GitHub Issues and Linear</caption>
        <thead>
          <tr>
            <th scope="col">Question</th>
            <th scope="col" class="dd-col">Defect Drainer</th>
            <th scope="col">GitHub Issues</th>
            <th scope="col">Linear</th>
          </tr>
        </thead>
        <tbody>
          {#each compare as row (row.topic)}
            <tr>
              <th scope="row">{row.topic}</th>
              <td class="dd-col" data-label="Defect Drainer">{row.dd}</td>
              <td data-label="GitHub Issues">{row.github}</td>
              <td data-label="Linear">{row.linear}</td>
            </tr>
          {/each}
        </tbody>
      </table>
      <p class="note">GitHub and Linear facts are from their own docs and blogs, as of 23 December 2026.</p>
    </details>
  </div>
</section>

<section aria-labelledby="start">
  <div class="wrap">
    <div class="cta">
      <h2 id="start">Start with one bug</h2>
      <p>Report one bug, connect your agent, and see what it hands back.</p>
      <div class="actions">
        <a class="button" href="/docs#setup">Get started</a>
      </div>
      <p class="note">Questions? <a class="tap" href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a></p>
    </div>
  </div>
</section>

<style>
  section {
    padding: 56px 0;
  }
  .band {
    background: var(--bg-soft);
  }
  h1 {
    margin: 0 auto 16px;
    font-size: clamp(2.1rem, 6vw, 3.4rem);
    line-height: 1.1;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }
  h1 em {
    display: block;
    color: var(--brand-text);
    font-style: normal;
  }
  h2 {
    margin: 0 0 20px;
    font-size: clamp(1.5rem, 4.5vw, 2.1rem);
    line-height: 1.2;
  }
  h3 {
    margin: 0 0 8px;
    font-size: 1.1rem;
    line-height: 1.3;
  }
  p {
    margin: 0 0 12px;
  }
  ul,
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .pitch {
    padding: 0 0 56px;
  }
  /* Narrow enough that the play button is on the first screen of a laptop. */
  .pitch .wrap {
    max-width: 912px;
  }
  .pitch h2 {
    margin: 0 0 16px;
    font-size: 1.25rem;
    line-height: 1.3;
  }
  .pitch h2 span {
    margin-left: 8px;
    color: var(--muted);
    font-size: 0.95rem;
    font-weight: 400;
  }
  .hero {
    padding: 40px 0 20px;
    text-align: center;
  }
  .lede {
    max-width: 42rem;
    margin: 0 auto;
    color: var(--muted);
    font-size: 1.15rem;
  }
  .section-lede {
    max-width: 44rem;
    color: var(--muted);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    margin: 24px 0 12px;
  }
  .note {
    margin: 0;
    color: var(--muted);
    font-size: 0.95rem;
  }
  .cards {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
  .card {
    padding: 24px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--card);
  }
  .card p {
    margin: 0;
    color: var(--muted);
  }
  .card-icon,
  .walk-icon {
    display: inline-flex;
    flex: none;
    padding: 8px;
    border-radius: 10px;
    color: var(--tone);
    background: color-mix(in srgb, var(--tone) 14%, var(--card));
  }
  .card-icon {
    margin-bottom: 12px;
  }
  .example-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 48px;
    align-items: center;
  }
  .walk {
    display: grid;
    gap: 18px;
  }
  .walk li,
  .limits li {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }
  .example-art {
    margin: 0;
  }
  figcaption {
    margin-top: 10px;
    color: var(--muted);
    font-size: 0.8rem;
    text-align: center;
  }
  .window {
    border: 1px solid var(--border);
    border-radius: 14px;
    background: var(--card);
    box-shadow: 0 18px 40px -24px rgb(10 40 30 / 0.35);
    overflow: hidden;
  }
  .defect {
    padding: 16px;
    border-bottom: 1px solid var(--border);
  }
  .defect h3 {
    margin: 8px 0 4px;
  }
  .defect p {
    margin: 0;
    color: var(--muted);
    font-size: 0.9rem;
  }
  .talk {
    display: grid;
    gap: 12px;
    padding: 16px;
    background: var(--bg-soft);
  }
  .talk li {
    max-width: 85%;
  }
  .talk .from-dd {
    justify-self: end;
    text-align: right;
  }
  .who {
    display: block;
    margin-bottom: 2px;
    color: var(--muted);
    font-size: 0.78rem;
  }
  .talk p,
  .shot {
    display: inline-block;
    margin: 0;
    padding: 8px 12px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--card);
    font-size: 0.95rem;
    text-align: left;
  }
  .shot {
    display: grid;
    gap: 4px;
    min-width: 220px;
    border-color: var(--ok);
  }
  .shot span {
    display: flex;
    justify-content: space-between;
    gap: 16px;
  }
  .shot .total {
    padding-top: 4px;
    border-top: 1px solid var(--border);
    font-weight: 700;
  }
  .shot span:not(.total) b {
    font-weight: 400;
  }
  .flow {
    display: grid;
    grid-template-columns: 1fr 40px 1fr 40px 1fr;
    gap: 8px;
    align-items: center;
    margin-top: 24px;
  }
  .flow-col {
    display: grid;
    gap: 12px;
  }
  .box {
    display: grid;
    gap: 4px;
    justify-items: start;
    padding: 16px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--card);
  }
  .box :global(.icon) {
    color: var(--brand-text);
  }
  .box span {
    color: var(--muted);
    font-size: 0.92rem;
  }
  .box.main {
    border: 2px solid var(--brand);
  }
  .arrow {
    height: 2px;
    margin-right: 7px;
    background: var(--brand);
    position: relative;
  }
  .arrow::after {
    content: '';
    position: absolute;
    right: -7px;
    top: -4px;
    border: 5px solid transparent;
    border-left: 7px solid var(--brand);
    border-right: 0;
  }
  .after {
    margin: 24px 0 0;
  }
  .limits {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
  .limits :global(.icon) {
    margin-top: 3px;
    color: var(--ok);
  }
  .more summary {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    cursor: pointer;
    color: var(--brand-text);
    font-weight: 600;
  }
  .more summary::before {
    content: '+';
    width: 1.2em;
  }
  .more[open] summary::before {
    content: '−';
  }
  .more .note {
    margin-top: 16px;
  }
  .compare {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--card);
    font-size: 0.93rem;
    overflow: hidden;
  }
  .compare th,
  .compare td {
    padding: 12px 14px;
    border-bottom: 1px solid var(--border);
    text-align: left;
    vertical-align: top;
  }
  .compare tbody tr:last-child th,
  .compare tbody tr:last-child td {
    border-bottom: 0;
  }
  .compare thead th {
    background: var(--bg-soft);
    font-size: 0.85rem;
  }
  .compare tbody th {
    width: 16%;
    font-weight: 600;
  }
  .compare td {
    color: var(--muted);
  }
  .compare .dd-col {
    width: 32%;
    color: var(--text);
    background: color-mix(in srgb, var(--brand) 8%, var(--card));
  }
  .compare thead .dd-col {
    color: var(--brand-text);
    background: color-mix(in srgb, var(--brand) 14%, var(--card));
  }
  @media (max-width: 640px) {
    /* The phone menu stays open after a tap; keep the heading below it. */
    #compare {
      scroll-margin-top: 112px;
    }
  }
  @media (max-width: 760px) {
    .compare thead {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
    .compare,
    .compare tbody,
    .compare tr,
    .compare th,
    .compare td {
      display: block;
      width: auto;
    }
    .compare tbody tr {
      border-bottom: 1px solid var(--border);
    }
    .compare tbody tr:last-child {
      border-bottom: 0;
    }
    .compare tbody th {
      width: auto;
      padding-bottom: 4px;
      border-bottom: 0;
      font-size: 1rem;
    }
    .compare td {
      padding-top: 8px;
      padding-bottom: 8px;
      border-bottom: 0;
    }
    .compare td::before {
      content: attr(data-label);
      display: block;
      margin-bottom: 2px;
      color: var(--brand-text);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .compare td:not(.dd-col)::before {
      color: var(--muted);
    }
    .compare .dd-col {
      width: auto;
      margin: 0 10px;
      border-radius: 8px;
    }
    .compare tbody tr > :last-child {
      padding-bottom: 16px;
    }
  }
  .cta {
    padding: 48px 24px;
    border-radius: 18px;
    background: var(--bg-soft);
    text-align: center;
  }
  .cta > p {
    color: var(--muted);
  }
  .tap {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }
  @media (max-width: 860px) {
    .example-grid {
      grid-template-columns: 1fr;
      gap: 28px;
    }
    .limits {
      grid-template-columns: 1fr;
    }
  }
  @media (max-width: 760px) {
    .cards,
    .flow {
      grid-template-columns: 1fr;
    }
    .flow .arrow {
      width: 2px;
      height: 24px;
      margin: 0 auto 7px;
    }
    .flow .arrow::after {
      top: auto;
      right: auto;
      bottom: -7px;
      left: -4px;
      border: 5px solid transparent;
      border-top: 7px solid var(--brand);
      border-bottom: 0;
    }
  }
  /* Semantic colours: ok = passed or done well, info = reported or neutral
     facts, warn = in progress, danger = failed, blocked or high severity.
     Text sits on a 14% tint of its own colour (AA in both themes). */
  .ok {
    --tone: var(--ok);
  }
  .info {
    --tone: var(--info);
  }
  .warn {
    --tone: var(--warn);
  }
  .danger {
    --tone: var(--danger);
  }
  .status {
    display: inline-block;
    padding: 1px 9px;
    border-radius: 999px;
    color: var(--tone);
    background: color-mix(in srgb, var(--tone) 14%, transparent);
    font-size: 0.8rem;
    font-weight: 700;
  }
</style>
