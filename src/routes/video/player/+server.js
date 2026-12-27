import { playerPage } from '@more-than-code/product-kit-site/player';
import { VIDEO } from '$lib/site.js';

export const prerender = true;
export const GET = () =>
  playerPage({
    film: '/video/pitch-2.mp4',
    cover: VIDEO.cover,
    title: VIDEO.title,
    tracks: [{ src: '/video/pitch.vtt', lang: 'en', label: 'English' }],
  });
