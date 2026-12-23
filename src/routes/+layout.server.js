import { builtLegalSlugs, readFlags } from '$lib/flags.js';
import { updatedDate } from '$lib/updated.js';

export function load() {
  return { flags: readFlags(), legal: builtLegalSlugs(), updated: updatedDate() };
}
