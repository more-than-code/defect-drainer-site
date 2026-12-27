import { docsNavScript } from '@more-than-code/product-kit-site/docs-nav';

// Marks the section being read in the Docs navigation: README.md, "Shared frame".
export const prerender = true;
export const GET = () => docsNavScript();
