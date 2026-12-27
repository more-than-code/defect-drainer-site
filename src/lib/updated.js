// The site's "Updated" date, in the footer and the sitemap: the last commit that
// changed what the site publishes. Product Kit reads it from git history.
import { siteUpdated } from '@more-than-code/product-kit-site/updated';

const PUBLISHED = ['src/routes', 'src/lib', 'src/content', 'static'];

/** @returns {string} YYYY-MM-DD */
export function updatedDate() {
  return siteUpdated(PUBLISHED, { repo: 'https://github.com/more-than-code/defect-drainer-site.git' });
}
