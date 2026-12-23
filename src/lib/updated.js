// The site's "Updated" date: the last commit that changed what the site
// publishes, from git history, in UTC. Never the build time. The build fails
// when history can't give a date.
import { execFileSync } from 'node:child_process';

const REPO_URL = 'https://github.com/more-than-code/defect-drainer-site.git';
const PUBLISHED = ['src/routes', 'src/lib', 'src/content', 'static'];

/** @param {string[]} args */
function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, TZ: 'UTC' } }).trim();
}

/** @returns {string} YYYY-MM-DD */
export function updatedDate() {
  // Cloudflare Pages clones one commit only, so get the rest of the history.
  if (git('rev-parse', '--is-shallow-repository') !== 'false') git('fetch', '--quiet', '--unshallow', REPO_URL, git('rev-parse', 'HEAD'));
  if (git('rev-parse', '--is-shallow-repository') !== 'false') {
    throw new Error('the Updated date needs full git history');
  }
  // Exact renames (R100) are left out: moving a file changes no content.
  const date = git('log', '-1', '-M100%', '--diff-filter=AMD', '--date=format-local:%Y-%m-%d', '--format=%cd', '--', ...PUBLISHED);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('git history has no date for the published files');
  return date;
}
