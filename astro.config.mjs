// @ts-check
// Astro reads this config. We export a plain object (instead of using
// `defineConfig` from 'astro/config') so the file has no npm import —
// keeps the design-system compiler clean. `defineConfig` only adds types.

/** @type {import('astro').AstroUserConfig} */
export default {
  site: 'https://baseboardarmor.com',
  // Static output — ships plain HTML/CSS. Host on Cloudflare Pages / Netlify.
  output: 'static',
  build: { format: 'directory' },
};
