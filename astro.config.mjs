import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://anwarbesha.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
