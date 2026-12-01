# Finiquito · calculadora internacional de finiquito e indemnización

Web estática (Astro + Preact + TypeScript) que calcula lo que corresponde al terminar un contrato,
con la fórmula y el artículo de ley detrás de cada importe. Todo se calcula en el navegador:
sin servidores, sin cookies, sin analítica ni scripts de terceros.

## Estado

Los 10 países están publicados en `es` y `en`. Todos se auditaron el 8-11-2026 recalculando casos a mano
contra la ley y las publicaciones oficiales (las fuentes están en cada `params.ts` y los casos en cada `module.test.ts`).

| País | Tipos | Resultado | Auditoría | Pendiente |
|------|-------|-----------|-----------|-----------|
| España (ES) | 6 | bruto y neto (SS, solidaridad, IRPF) | 2 errores corregidos (DT 11.ª antes de 2012, DT 8.ª en temporales) | — |
| México (MX) | 6 | solo bruto | sin errores | — |
| Brasil (BR) | 5 | solo bruto + descuentos de la empresa | sin errores | — |
| Argentina (AR) | 5 | solo bruto | sin errores | base máxima SIPA de nov-2026 |
| Colombia (CO) | 6 | solo bruto | sin errores | — |
| Chile (CL) | 7 | solo bruto + imputación AFC | 1 error corregido (UF de los topes imponibles) | — |
| Turquía (TR) | 6 | solo bruto | sin errores | — |
| EAU (AE) | 6 | solo bruto | sin errores | — |
| Arabia Saudí (SA) | 7 | solo bruto | sin errores | (solo GOSI, oculto) |
| India (IN) | 5 | solo bruto + preaviso no cumplido | sin errores | (solo EPF, oculto) |

**Solo bruto:** fuera de España la interfaz no resta impuestos ni cotizaciones, porque dependen de la
situación personal. Los módulos los siguen calculando (y sus tests lo comprueban), pero `src/engine/grossOnly.ts`
los quita del resultado, oculta los campos que solo los alimentan y conserva los descuentos legales que no son
impuestos (adelanto del 13.º y aviso no cumplido en Brasil, imputación AFC en Chile, preaviso no cumplido en India).

Idiomas: `es` y `en` en los 10 países. `pt` (Brasil), `tr` (Turquía) y `ar` (EAU y Arabia Saudí) solo en los países
donde se hablan, más su portada. Las tarjetas de los demás países enlazan a la versión en inglés. El árabe va en RTL,
con cifras latinas y calendario gregoriano (`ar-…-u-ca-gregory-nu-latn`) y fuentes del sistema para la escritura árabe.
Las citas legales de EAU y Arabia Saudí (`law` en cada módulo) siguen en inglés.

## Comandos

```bash
npm install
npm run dev        # http://localhost:4321
npm test           # vitest: motor, módulo España, i18n, zonas horarias
npm run build      # astro check + astro build → dist/
npm run preview    # sirve dist/
node tools/shot.mjs .work/a.png 1440 1400 "http://127.0.0.1:4321/es/espana/#<hash>" [--dark] [--print] [--y=.compare]
```

Rutas: `/es/espana/`, `/en/spain/`, portada `/es/` y `/en/`. La raíz redirige a `/es/`
(y `_redirects` manda a `/en/` a quien navega en inglés).

## Estructura

```
src/engine/            motor independiente de la UI (sin DOM)
  types.ts             CalcInput, Concept, Result, ParamSet, CountryModule…
  money.ts             aritmética decimal con big.js (nunca float)
  dates.ts             antigüedad, meses redondeados al alza, días del año
  run.ts               validación, elección de parámetros/reglas por fecha y comparador, sin el registro de países
  calculate.ts         entrada de la UI: busca el módulo, ejecuta run.ts y aplica grossOnly.ts
  grossOnly.ts         modo «solo bruto» de los países distintos de España
  testkit.ts           utilidades de test compartidas (claves i18n que faltan, céntimos…)
  share.ts             estado ⇄ fragmento #base64url (nunca viaja al servidor)
  countries.ts         metadatos (slugs, moneda, bandera) y registro de módulos
  countries/<cc>/      params.ts (valores oficiales versionados) · module.ts (reglas) · module.test.ts
src/i18n/              es.ts/en.ts (base y España) · countries/<cc>.ts (textos de cada país) · core.ts (fusión)
src/components/        isla Preact: Calculator → TypePicker, Inputs, DatePicker, Result, ConceptCard, Comparator…
src/content/<CC>.ts    texto SEO + FAQ por país e idioma (FAQPage JSON-LD)
src/pages/             [lang]/index.astro (portada) · [lang]/[country].astro
src/layouts/Base.astro canonical, hreflang, OG, JSON-LD, CSP (hashes generados por Astro)
public/_headers        cabeceras de seguridad para Netlify/Cloudflare
```

## Política de parámetros legales

- Cada país tiene `ParamSet[]` con `version`, `validFrom`, `validTo`, `nextReview`, `sources`
  (URL oficial por parámetro) y `values`. El motor elige el conjunto vigente en la **fecha de fin**.
- **No se inventan parámetros.** Si un valor no se ha cotejado en la publicación oficial, va en
  `pending` y la UI lo muestra en "Avisos" con un nombre legible (`i18n.param`).
- Si la fecha de fin supera `nextReview`, se avisa de que los valores pueden estar desactualizados.
- Pendiente ahora mismo: la base máxima SIPA de Argentina para noviembre de 2026 (Res. ANSES 304/2026,
  aún no publicada por ARCA). Siguen en `pending` dos parámetros que solo usan deducciones ocultas en la
  interfaz: `sa.gosiTrancheMonth` y `in.epfRate`/`in.epfCeiling`.

## Cómo añadir un país

Sigue `COUNTRY-GUIDE.md`: archivos de cada país, convenciones de claves, avisos obligatorios y pruebas.
Si el país muestra solo el bruto, añádelo a `GROSS_ONLY` en `src/engine/grossOnly.ts`.

## Antes de publicar

- Sustituir `https://finiquo.com` en `astro.config.mjs` y `public/robots.txt` por el dominio real.
- Revisar `public/_headers` según el hosting (Netlify y Cloudflare Pages lo leen tal cual).
- El hueco de patrocinio (`.slot`, al final de la página de país) existe pero está vacío: sin scripts de terceros.
