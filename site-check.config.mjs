// Settings for Product Kit's check of the built pages. `pnpm build` prunes with
// them and `pnpm test` checks every build variant with them (README.md, Guards).
/** @type {import('@more-than-code/product-kit-site-check').Settings} */
export default {
  origin: 'https://defectdrainer.com',
  // Everything else outside the site is a third-party URL.
  urls: [
    'https://console.defectdrainer.com',
    'https://api.defectdrainer.com',
    'https://mcp.defectdrainer.com',
    'https://github.com/more-than-code/defect-drainer-worker',
  ],
};
