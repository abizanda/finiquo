// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

// Calculadora de finiquito internacional: 100 % estática, una isla Preact por página.
// URLs: /es/ /en/ (portada por idioma) y /es/espana/ /en/spain/ (calculadora con país preseleccionado).
// `site` es el dominio real (finiquo.com); lo usan sitemap, canonical y hreflang.
export default defineConfig({
  site: 'https://finiquo.com',
  trailingSlash: 'always',
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  markdown: { syntaxHighlight: false },
  // CSP con hashes de los scripts que Astro inyecta (cargador de islas). Los estilos admiten atributos style=""
  // (variables CSS y anchos de barras calculados), por eso 'unsafe-inline' solo en style-src.
  security: {
    csp: {
      directives: ["default-src 'self'", "img-src 'self' data:", "font-src 'self'", "connect-src 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'"],
      styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
    },
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en', 'pt', 'tr', 'ar'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: true },
  },
  integrations: [
    preact(),
    sitemap({
      i18n: { defaultLocale: 'es', locales: { es: 'es', en: 'en', pt: 'pt-BR', tr: 'tr-TR', ar: 'ar' } },
      changefreq: 'monthly',
      priority: 0.8,
      filter: (page) => !/\/404\/?$/.test(page),
    }),
  ],
});
