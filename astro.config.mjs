// @ts-check
import { defineConfig } from 'astro/config';

// O site é publicado em https://<usuario>.github.io/austeridade-e-escolha/
export default defineConfig({
  site: process.env.SITE_URL || 'https://antonio-byte10.github.io',
  base: process.env.BASE_PATH || '/austeridade-e-escolha',
  trailingSlash: 'ignore',
  build: { assets: 'assets' },
  devToolbar: { enabled: false },
});
