import { readFlags } from './src/lib/flags.js';

const WORKER_REPO = 'https://github.com/more-than-code/defect-drainer-worker';
const SITE_REPO = 'https://github.com/more-than-code/defect-drainer-site';

// Settings for Product Kit's check of the built pages. `pnpm build` prunes and adds
// the visit counter with them, and `pnpm test` checks every build variant with them
// (README.md, Guards).
/**
 * The settings of a build with these gate flags.
 * @param {import('./src/lib/flags.js').Flags} flags
 * @returns {import('@more-than-code/product-kit-site-check').Settings}
 */
export const settingsFor = (flags) => ({
  origin: 'https://defectdrainer.com',
  // Visits are counted at defectdrainer.goatcounter.com. src/content/privacy.html describes it.
  goatcounter: 'defectdrainer',
  // The site's one script of its own, for the Docs navigation (README.md, Shared frame).
  scripts: [{ tag: '<script src="/docs-nav.js" defer=""></script>', pages: ['docs.html'] }],
  // Everything else outside the site is a third-party URL.
  urls: [
    'https://console.defectdrainer.com',
    'https://api.defectdrainer.com',
    'https://mcp.defectdrainer.com',
    WORKER_REPO,
    SITE_REPO,
    // The sister products in the footer (src/lib/family.js).
    'https://deploybot.dev',
    'https://skillforgecloud.com',
  ],
  // The shared header, footer, head tags and video on every page (README.md, Section ranking and Header record).
  frame: {
    name: 'Defect Drainer',
    links: [
      { label: 'Compare', href: '/#compare' },
      { label: 'Docs', href: '/docs' },
    ],
    github: flags.OSS_RELEASE ? WORKER_REPO : undefined,
    signIn: 'https://console.defectdrainer.com/signin',
    email: 'support@defectdrainer.com',
    source: SITE_REPO,
    sections: ['video', 'value', 'how-it-works', 'agents', 'safety', 'compare', 'start'],
  },
});

export default settingsFor(readFlags());
