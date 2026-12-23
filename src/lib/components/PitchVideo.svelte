<!-- The one-minute pitch video, started by the visitor. No client JavaScript:
     the browser's own controls. The words under it are the voiceover, so the
     message is there without playing it. The play button is drawn on the cover,
     in the centre: a click anywhere on the video starts it. -->
<section class="pitch" aria-labelledby="video">
  <div class="wrap">
    <h2 id="video">Watch the video <span>1 minute, with sound</span></h2>
    <video
      controls
      playsinline
      preload="metadata"
      width="1920"
      height="1080"
      poster="/video/pitch-cover.jpg"
      aria-labelledby="video"
      aria-describedby="pitch-text"
    >
      <source src="/video/pitch-2.mp4" type="video/mp4" />
      <track kind="captions" src="/video/pitch.vtt" srclang="en" label="English" />
    </video>
    <p class="made-up">Illustrative interface: the shop, bugs and names are made up.</p>
    <details>
      <summary>Read what the video says</summary>
      <p id="pitch-text">
        Your agent says the bug is fixed. Is it? So you open the app and check it yourself. Then you do it again for
        the next one. Two agents pick up the same bug. A tester's report gets lost in a chat. The more agents you run,
        the more there is to check. With Defect Drainer, an agent can't just say it's fixed. It shows you the result,
        or tells you why there's nothing to see. The testers you invite report to one list, with no repository access.
        And each bug has one agent on it at a time. Agents say it's fixed. Defect Drainer makes them show you.
      </p>
    </details>
  </div>
</section>

<style>
  .pitch {
    padding: 0 0 56px;
  }
  /* Narrow enough that the play button is on the first screen of a laptop. */
  .wrap {
    max-width: 912px;
  }
  h2 {
    margin: 0 0 16px;
    font-size: 1.25rem;
    line-height: 1.3;
  }
  h2 span {
    margin-left: 8px;
    color: var(--muted);
    font-size: 0.95rem;
    font-weight: 400;
  }
  video {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: #f5f5f0;
    cursor: pointer;
  }
  summary {
    width: fit-content;
    padding: 12px 0;
    cursor: pointer;
  }
  details p {
    max-width: 44rem;
    margin: 0 0 12px;
  }
  .made-up {
    margin: 8px 0 0;
    color: var(--muted);
    font-size: 0.95rem;
  }
</style>
