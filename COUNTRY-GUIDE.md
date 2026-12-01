# Guía para implementar un país

Calculadora estática (Astro + Preact + TypeScript). El motor es TypeScript puro en `src/engine/`.
España (`src/engine/countries/es/`) es el ejemplo de referencia: léelo entero antes de empezar.

## Reglas que no se negocian

1. **No inventes parámetros legales.** Cada cifra (salario mínimo, UMA, UF, topes, tipos de cotización, tramos de impuestos…)
   debe venir de una **fuente oficial** (boletín oficial, ministerio, agencia tributaria, seguridad social, banco central).
   Pon la URL en `sources` y un comentario con la norma (nombre, número, fecha de publicación).
   Si solo lo encuentras en fuentes secundarias o no consigues confirmar el valor de 2026, añade su clave a `pending`
   (se muestra al usuario como "pendiente de confirmar") y explícalo en el informe.
2. **Fechas de vigencia.** Los parámetros van en `ParamSet[]` con `validFrom`, `validTo`, `nextReview`. Cubre al menos 2026
   (y 2025 si lo encuentras con fuente oficial). Si un parámetro cambia a mitad de año (p. ej. Turquía, tope de kıdem en enero y julio),
   crea un `ParamSet` por tramo.
3. **Cambios de ley.** Si la ley cambia en una fecha (p. ej. Argentina, Ley 27.802), usa `ruleVersions` y decide por la fecha de fin.
4. **Dinero siempre con `money.ts`** (big.js). Nunca `Number` para importes. Redondea con `round()` cada concepto; el bruto es la suma
   de conceptos ya redondeados (`sum`). Fechas con `dates.ts` (sin zonas horarias).
5. **Donde la doctrina no es unánime**, aplica el criterio mayoritario o el de la autoridad (tribunal supremo, ministerio), escríbelo
   en un comentario y muestra un aviso (`warnings`, nivel `info`) que diga qué se ha supuesto.
6. **No toques archivos fuera de los tuyos** (lista abajo). Si necesitas un cambio en otro sitio (un tipo nuevo en `types.ts`,
   un icono nuevo, un campo de otro tipo…), descríbelo en el informe final y adapta tu módulo para funcionar sin él.

## Tus archivos (sustituye `xx` por el código del país en minúsculas y `XX` en mayúsculas)

| Archivo | Qué contiene |
|---|---|
| `src/engine/countries/xx/params.ts` | `export const XX_PARAMS: ParamSet[]` con valores, fuentes y pendientes |
| `src/engine/countries/xx/module.ts` | `export const XX: CountryModule` (tipos de terminación, campos avanzados, `calculate`) |
| `src/engine/countries/xx/module.test.ts` | Ejemplos verificados y propiedades (Vitest + fast-check) |
| `src/i18n/countries/xx.ts` | `export const XX_I18N: CountryI18n` con todos los textos en `es` y `en` (ya existe vacío) |
| `src/content/XX.ts` | `export const XX_CONTENT` con texto SEO en `es` y `en` (ya existe vacío; formato en `src/content/types.ts`) |

No registres el módulo en `src/engine/countries.ts`: lo hará el integrador. Tus tests usan el módulo directamente con `runWith`.

## Contrato del módulo (`src/engine/types.ts`)

- `code`, `currency` (ISO 4217), `officialLanguage` (`es` para MX/AR/CO/CL, `pt` para BR, `tr` para TR, `en` para AE/SA/IN),
  `paymentName` (nombre local del pago).
- `salaryUnits`: `['month']` si en el país se habla de salario mensual (casi todos). Si llega `salaryUnit: 'year'` (enlaces antiguos),
  conviértelo de forma razonable (anual / 12 salvo que haya un motivo para otra cosa) y documenta el criterio.
- `terminationTypes`: `{ id, initiator, legalName, law, severance, art }`.
  - `id` en minúsculas sin espacios (p. ej. `injustificado`, `semJustaCausa`).
  - `initiator`: `employer` | `employee` | `mutual` | `expiry`.
  - `legalName`: nombre en el idioma oficial (se muestra bajo la traducción cuando el usuario lee en otro idioma).
  - `law`: artículo exacto ("art. 48 LFT").
  - `severance`: si genera indemnización (ordena las tarjetas: primero los que pagan más).
  - `art`: ilustración, una de `scales` (despido injustificado), `chart` (causas económicas/objetivas/reestructuración),
    `hourglass` (fin de plazo/obra/jubilación), `gavel` (despido con causa justificada), `door` (renuncia), `signature` (mutuo acuerdo).
- `fields`: opciones avanzadas con valores por defecto razonables. Ids en camelCase **con prefijo del país**: `mxZone`, `brFgtsBalance`.
  Tipos: `number`, `integer`, `percent`, `select` (con `options`), `boolean`. Usa `showIf` para mostrarlos solo cuando apliquen.
  Mantén pocas opciones: lo imprescindible para que el cálculo sea correcto en los casos habituales.
- `params`, `ruleVersions`, `calculate(input, params, rules): Result`.

### El resultado

- `concepts`: cada importe con `id`, `category` (`salary`, `vacation`, `bonus`, `notice`, `severance`), `amount`, `applies`,
  `formula` (plantilla + variables con los números reales), `law`, `tax`, y si aplica `cap` (tope), `reason` (por qué no corresponde),
  `taxNote`, `legalName`. Si un concepto no corresponde en ese tipo, inclúyelo con `applies: false`, importe `'0.00'` y `reason`:
  ayuda a entender la diferencia entre tipos.
- `deductions`: cotizaciones e impuestos del trabajador que se puedan calcular con seguridad (`category: 'deduction'`).
- `gross` = suma de conceptos aplicados; `net` = bruto − deducciones, o `null` si no se puede estimar (y entonces `netNote`).
- `tax`: `taxable` | `exempt` | `partial` | `conditional` | `taxedOnly` (tributa pero no cotiza) | `none`. Puedes cambiar el texto
  de estas etiquetas para tu país con `taxLabel` en tus textos.
- `warnings`: avisos `info`/`warn` para supuestos y casos dudosos.
- **Impuestos sobre la renta:** si el cálculo oficial es razonable con datos que el usuario conoce (tablas oficiales publicadas),
  hazlo; si depende de datos que no tenemos (otras rentas del año, deducciones personales), pide un "% de retención" opcional como
  España y deja `net = null` mientras esté vacío. Las exenciones legales (topes exentos de la indemnización, etc.) sí deben aplicarse.

### Claves de texto

Todas las claves llevan el código del país en minúsculas:

- Conceptos: `id: 'mx.aguinaldo'` → texto en `concept['mx.aguinaldo']`.
- Fórmula: `{ key: 'f.mx.aguinaldo', vars }` → `f['mx.aguinaldo']`. Variables decimales como texto ("1234.56"): la interfaz las formatea.
  `{cur}` se rellena solo con el símbolo de la moneda.
- Razón: `'r.mx.x'` → `r['mx.x']`. Tope: `'cap.mx.x'` → `cap['mx.x']`. Nota fiscal: `'tax.mx.x'` → `taxNote['mx.x']`.
  Aviso: `'w.mx.x'` → `w['mx.x']`. Nota de neto: `'net.mx.x'` → `net['mx.x']`.
- Fuentes y pendientes: claves de `sources`/`pending` como `'mx.uma'` → `param['mx.uma']` (nombre legible de la norma o del parámetro).
- Tipos: `type`, `typeDesc` (una frase: cuándo es tu caso), `typeChip` (regla resumida en ≤ 45 caracteres: "3 meses + 20 días/año").
- Campos: `field[id]`, `fieldHint[id]`, `opt['id.opcion']`.
- `payment` (nombre del pago en la frase "Calcula tu {payment} en México"), `salaryHint` (qué salario debe poner el usuario),
  `netUnavailable` (qué falta para el neto).
- Español neutro y claro, sin jerga innecesaria; inglés británico. Frases completas y cortas.

## Tests obligatorios (`module.test.ts`)

Usa `runWith(XX, input)` de `src/engine/run.ts` y `missingI18n`, `centsOfApplied` de `src/engine/testkit.ts`.

1. **Ejemplos verificados:** al menos 3 por cada tipo con indemnización y 1 por cada tipo sin ella, con el cálculo de referencia
   escrito a mano en un comentario (como en España). Al menos uno por país contrastado con un ejemplo publicado por una autoridad
   o una calculadora oficial (cita la URL en el comentario). Incluye casos límite: menos de un año, justo el umbral de antigüedad
   (p. ej. 5 años en EAU, 15 años en la prima de antigüedad de México), topes alcanzados, fin de mes, año bisiesto.
2. **Propiedades (fast-check):** importes ≥ 0, bruto = suma de conceptos aplicados (`centsOfApplied`), neto = bruto − deducciones
   cuando no es `null`, la indemnización no baja si sube el salario o la antigüedad.
3. **Textos:** `expect(missingI18n(XX, XX_I18N, inputs)).toEqual([])` con entradas que cubran todos los tipos y las ramas
   (para que salgan todas las razones, avisos y topes). Y que `es` y `en` tengan las mismas claves (`flatKeys`).

Comprueba con:

```bash
npx vitest run src/engine/countries/xx
npx tsc --noEmit -p . 2>&1 | grep -E "countries/xx|i18n/countries/xx|content/XX" || echo "sin errores de tipos en mis archivos"
```

(Otros países se están escribiendo a la vez: ignora errores en archivos que no son tuyos.)

## Contenido SEO (`src/content/XX.ts`)

Mismo formato que `src/content/ES.ts`: `intro`, 3-4 `sections` (qué incluye la liquidación, cómo se calcula la indemnización,
salario base del cálculo, impuestos y cotizaciones) y 5-6 `faq`. Cifras y artículos coherentes con el módulo. Sin promesas
("te corresponde seguro"): es una estimación con la ley general.

## Informe final (respuesta al integrador)

1. Tipos de terminación y conceptos implementados, con su artículo.
2. Tabla de parámetros: valor 2026 (y 2025), norma, URL oficial, si queda pendiente.
3. Ejemplos verificados (entrada → resultado) y cuál se contrastó con fuente externa.
4. Supuestos y puntos dudosos, y qué aviso ve el usuario en cada uno.
5. Cambios que necesitarías fuera de tus archivos (si alguno).
6. Resultado de `vitest` y de la comprobación de tipos.
