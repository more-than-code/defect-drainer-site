// Public addresses used on the page. Nothing here is a secret or an infra detail.
export const SITE_ORIGIN = 'https://defectdrainer.com';
export const CONSOLE_ORIGIN = 'https://console.defectdrainer.com';
export const SIGN_IN_URL = `${CONSOLE_ORIGIN}/signin`;
export const INTAKE_URL = 'https://api.defectdrainer.com/api/intake';
export const SUPPORT_EMAIL = 'support@defectdrainer.com';
export const SITE_REPO_URL = 'https://github.com/more-than-code/defect-drainer-site';
export const WORKER_REPO_URL = 'https://github.com/more-than-code/defect-drainer-worker';
export const MCP_URL = 'https://mcp.defectdrainer.com/mcp';
export const AGENT_PROMPT = `Read ${SITE_ORIGIN}/llms.txt and help me set up Defect Drainer.`;
export const TITLE = "Defect Drainer: agents say it's fixed, make them show you";
export const DESCRIPTION =
  'One list for every bug, and one coding agent on each. To hand in a fix, the agent shows you the result or says why nothing changed on screen.';
const OG_ALT = "Agents say it's fixed. Defect Drainer makes them show you.";
/** What every page's head tags share. */
export const IDENTITY = { origin: SITE_ORIGIN, name: 'Defect Drainer', image: '/og.png', imageAlt: OG_ALT };
/** The pitch video: the home page shows the cover, /video/player plays the film. */
export const VIDEO = {
  player: '/video/player',
  cover: '/video/pitch-result.jpg',
  title: 'Defect Drainer in one minute',
};
export const DOCS_TITLE = 'Docs · Defect Drainer';
export const DOCS_DESCRIPTION =
  'Set up Defect Drainer, connect your coding agent over MCP, file reports from your app, and see what a fix must show.';
// Sign-up line in llms.txt (open sign-up, Joe 2026-11-28).
export const START_NOTE = 'Sign in with Google, GitHub or email and create your organisation.';
// Shown in Docs and llms.txt only while WORKER_LIVE=0.
export const WORKER_NOTE_PRE_RELEASE =
  'Defect Drainer can also run the coding agent for you, on your own machine, through the Defect Drainer worker, which arrives with its first release.';
