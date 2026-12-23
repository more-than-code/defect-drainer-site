// The site's "Updated" date: the last commit that changed what the site
// publishes, from git history, in UTC. Never the build time. The build fails
// when history can't give a date (a shallow clone, or no git).
import { execFileSync } from 'node:child_process';

const PUBLISHED = ['src/routes', 'src/lib', 'src/content', 'static'];

/** @param {string[]} args */
function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, TZ: 'UTC' } }).trim();
}

/** @returns {string} YYYY-MM-DD */
export function updatedDate() {
  if (git('rev-parse', '--is-shallow-repository') !== 'false') {
    throw new Error('the Updated date needs full git history: check out with fetch-depth 0');
  }
  // Exact renames (R100) are left out: moving a file changes no content.
  const date = git('log', '-1', '-M100%', '--diff-filter=AMD', '--date=format-local:%Y-%m-%d', '--format=%cd', '--', ...PUBLISHED);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('git history has no date for the published files');
  return date;
}
