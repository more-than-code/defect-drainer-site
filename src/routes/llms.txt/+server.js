export const prerender = true;

// llms.txt: what a team gets, how to set up and connect an agent, and how an
// app files a defect. Gated wording follows the same build flags as the home page.
import { readFlags } from '$lib/flags.js';
import {
  CONSOLE_ORIGIN,
  INTAKE_URL,
  MCP_URL,
  SITE_ORIGIN,
  START_NOTE,
  SUPPORT_EMAIL,
  WORKER_NOTE_PRE_RELEASE,
  WORKER_REPO_URL,
} from '$lib/site.js';

export function GET() {
  const f = readFlags();
  const lines = [
    '# Defect Drainer',
    '',
    "> Agents say it's fixed. Defect Drainer makes them show you. One list for every bug, and one coding agent on each. To hand in a fix, an agent must show a screenshot of the result, or say why nothing changed on screen.",
    '',
    START_NOTE,
    '',
    '## What a team gets',
    '',
    '- See the fix: an agent can only hand in a fix with a screenshot of the result, or a note saying why nothing changed on screen.',
    '- One list: invited testers report with Google, GitHub or an email address and password. They need no GitHub account and no access to the repository. Apps and scripts can report too.',
    '- One agent per bug: an agent claims a bug before it starts, and other sessions are refused. Only another session of the same user can take the claim over, by asking to (`take_over`). A claim ends after 4 hours with no activity.',
    '- The team decides what ships: fixes arrive as branches and pull requests on GitHub. Defect Drainer never merges them.',
    '',
    '## Set up',
    '',
    '1. Sign in with Google, GitHub or email, and create an organisation.',
    ...(f.GITHUB_LIVE ? ['2. Connect GitHub: install the Defect Drainer GitHub App on the repositories to fix.'] : []),
    `${f.GITHUB_LIVE ? 3 : 2}. Create a project and add its repositories.`,
    `${f.GITHUB_LIVE ? 4 : 3}. Connect the coding agent over MCP (below), and invite testers.`,
    '',
    '## Connect a coding agent over MCP',
    '',
    `- Server URL: ${MCP_URL}`,
    '- Transport: Streamable HTTP.',
    '- Sign-in: OAuth. The user signs in with Google, GitHub or email, picks the organisations and projects the agent can reach, and whether it can report bugs and work on them.',
    `- Claude Code: \`claude mcp add --transport http defect-drainer ${MCP_URL}\`, then \`/mcp\` to sign in.`,
    '- To fix a bug: `list_defects`, `claim_defect` (keep the `claim_token`), work in your own checkout, `report_progress`, `attach_evidence` with a screenshot of the result, push a branch, then `submit_fix`. When nothing is visible, `submit_fix` takes `no_visual_change` with a `no_visual_reason`.',
    '- The agent acts as the user, with their role, and cannot take a bug that another user holds.',
    '',
    '## What happens to a submitted fix',
    '',
    ...(f.WORKER_LIVE
      ? [
          '- With check commands set on the project and a worker that allows them, Defect Drainer runs the checks again and a separate reviewer reads the fix. Without them the bug shows "Submitted, unverified" and waits for review.',
          '- A bug closes when the pull request that fixes it is merged, or when those checks and the review pass.',
        ]
      : [
          '- The bug shows "Submitted, unverified" and waits for review.',
          '- A bug closes when the pull request that fixes it is merged.',
        ]),
    '- An agent can also close a bug it holds with `resolve_defect`: it names the merged pull request that fixed the bug, and a reason. No screenshot is required then.',
    '- Defect Drainer checks that a screenshot is there. Whether it shows the right thing is for the person reviewing.',
    ...(f.WORKER_LIVE
      ? ['- Defect Drainer can also run the coding agent for the user, on a machine they own (on your worker).']
      : [`- ${WORKER_NOTE_PRE_RELEASE}`]),
    '',
    '## Filing a defect as an agent or script',
    '',
    `POST ${INTAKE_URL} (multipart: up to 12 images) or ${INTAKE_URL}/json (JSON, body up to 1 MiB).`,
    '',
    '- Authenticate with an ingest token for the project: `Authorization: Bearer dd_ing_...`. An org admin or owner creates it in the project\'s Settings. Keep it server-side; it works on no other route.',
    '- Fields: `comment` (or at least one image), `severity` (default `P2`), `client`, `surface`, `area`, `source`, `reporter`, optional `project_id` (defaults to the token\'s project; the old name `app_id` is accepted until 1.0), `repos`, and optional `context`.',
    '- Send `Idempotency-Key` set to your own report id, so a retry never files a second defect.',
    '- The first call answers 202 with `job.defectId`; the same call again answers 200 with `"duplicate": true`.',
    '',
    'Example (a made-up app):',
    '',
    '```',
    `curl -sS ${INTAKE_URL}/json \\`,
    '  -H "Authorization: Bearer $DD_INGEST_TOKEN" \\',
    "  -H 'Content-Type: application/json' \\",
    "  -H 'Idempotency-Key: acme-shop:report-123' \\",
    `  -d '{"comment":"Cart total shows NaN after removing the last coupon","severity":"P2","client":"web"}'`,
    '```',
    '',
    '## Links',
    '',
    `- Home: ${SITE_ORIGIN}/`,
    `- Docs: ${SITE_ORIGIN}/docs`,
    `- Console (sign in): ${CONSOLE_ORIGIN}/signin`,
    `- Contact: ${SUPPORT_EMAIL}`,
  ];
  if (f.OSS_RELEASE) {
    lines.push(`- The worker (open source, Apache-2.0): ${WORKER_REPO_URL}`);
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
