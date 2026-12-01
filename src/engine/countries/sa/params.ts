/* Arabia Saudí: parámetros versionados por fecha. Cada valor lleva su fuente oficial.
   Las reglas del Código de Trabajo (Labor Law, Real Decreto M/51 de 23/8/1426H, modificado por última vez por el
   Real Decreto M/44 de 8/2/1446H, en vigor desde el 19-2-2025) son constantes de la ley y están en module.ts con su artículo.
   Aquí solo van las cifras que cambian con el tiempo: los tipos de cotización a la GOSI del trabajador saudí y su tope.

   Fuentes consultadas (todas oficiales):
   · Texto consolidado del Labor Law en árabe publicado por el Ministerio (HRSD), con notas de cada modificación
     (arts. 2, 74-88, 109-111; la nota 39 del art. 75 cita el Real Decreto M/44 de 8/2/1446H).
   · Traducción inglesa del HRSD de los arts. 50-88 y 89-118 (texto vigente tras la reforma de 2025).
   · La web del Bureau of Experts (laws.boe.gov.sa) no respondía desde este entorno; se ha usado el texto consolidado del HRSD.
   · GOSI: página de registro (régimen antiguo: 9 % + 9 % de pensiones sobre salario base + vivienda), noticia 106
     (SANED 0,75 % trabajador desde el 1-1-2022), texto oficial del nuevo Social Insurance Law con el Real Decreto
     y la Resolución del Consejo de Ministros n.º 1022 de 26/12/1445H (tramos 18 %, 19 %, 20 %… del fondo de pensiones,
     50 % a cargo del trabajador; SANED 1,5 % repartido al 50 %; tope de 45 000 SAR al mes, art. 8.2). */
import type { ParamSet } from '../../types';

const HRSD_LAW_AR = 'https://www.hrsd.gov.sa/sites/default/files/2025-11/labor-law.pdf'; // Labor Law consolidado (HRSD, nov. 2025)
const HRSD_ARTS_50_88 = 'https://www.hrsd.gov.sa/en/%D8%B9%D9%84%D8%A7%D9%82%D8%A7%D8%AA-%D8%A7%D9%84%D8%B9%D9%85%D9%84'; // arts. 50-88 (EN)
const HRSD_ARTS_89_118 = 'https://www.hrsd.gov.sa/en/%D8%B4%D8%B1%D9%88%D8%B7-%D8%A7%D9%84%D8%B9%D9%85%D9%84-%D9%88%D8%B8%D8%B1%D9%88%D9%81%D9%87'; // arts. 89-118 (EN)
const HRSD_EOS = 'https://www.hrsd.gov.sa/en/knowledge-centre/articles/317'; // HRSD: End-of-service award regulations
const HRSD_2025 = 'https://www.hrsd.gov.sa/en/media-center/news/060720242'; // Consejo de Ministros 2/2/1446H: reforma, vigor a los 180 días de su publicación
const GOSI_LEGACY = 'https://www.gosi.gov.sa/GOSIOnline/Registration&locale=en_US'; // pensiones 9 % trabajador, base: salario base + vivienda
const GOSI_WAGE = 'https://www.gosi.gov.sa/GOSIOnline/Saudi_Workers&locale=en_US'; // salario de cotización: base + vivienda, máx. 45 000 SAR
const GOSI_SANED = 'https://www.gosi.gov.sa/GOSIOnline/news106'; // SANED: 0,75 % trabajador + 0,75 % empresa desde el 1-1-2022
const GOSI_NEW = 'https://beta.gosi.gov.sa/new-system'; // nuevo Social Insurance Law (RCM 1022 de 26/12/1445H), cláusula tercera y art. 8
const ZATCA = 'https://zatca.gov.sa/en/Pages/IncomeTax.aspx'; // ámbito del impuesto sobre la renta: empresas y no residentes, no salarios

const SOURCES = {
  'sa.laborLaw': HRSD_LAW_AR,
  'sa.laborRelations': HRSD_ARTS_50_88,
  'sa.leaveLaw': HRSD_ARTS_89_118,
  'sa.eosGuide': HRSD_EOS,
  'sa.amendments2025': HRSD_2025,
  'sa.gosiLegacy': GOSI_LEGACY,
  'sa.gosiWage': GOSI_WAGE,
  'sa.saned': GOSI_SANED,
  'sa.gosiNew': GOSI_NEW,
  'sa.incomeTax': ZATCA,
};

/* Valores comunes. Tipos en % del salario de cotización a cargo del trabajador saudí. */
const COMMON = {
  gosiAnnuityLegacy: '9', // régimen antiguo (inscritos antes del 3-7-2024): 18 % de pensiones, 9 % el trabajador
  gosiSanedLegacy: '0.75', // SANED, régimen antiguo (GOSI, noticia 106)
  gosiSanedNew: '0.75', // nuevo régimen: 1,5 % repartido al 50 % (cláusula tercera, apdo. 6)
  gosiMaxWage: '45000', // salario de cotización máximo mensual (GOSI; art. 8.2 del nuevo Social Insurance Law)
};

export const SA_PARAMS: ParamSet[] = [
  {
    // Nuevo régimen, primer año desde la entrada en vigor (3-7-2024): 18 % de pensiones → 9 % el trabajador.
    version: 'SA-2025.1',
    validFrom: '2025-01-01',
    validTo: '2025-06-30',
    nextReview: '2025-07-01',
    sources: SOURCES,
    values: { ...COMMON, gosiAnnuityNew: '9' },
  },
  {
    // Segundo tramo: 19 % → 9,5 % el trabajador, "desde el mes siguiente a los 12 meses de la entrada en vigor".
    version: 'SA-2025.2',
    validFrom: '2025-07-01',
    validTo: '2026-06-30',
    nextReview: '2026-07-01',
    sources: SOURCES,
    values: { ...COMMON, gosiAnnuityNew: '9.5' },
    // El decreto fija el tramo por meses desde la entrada en vigor; la fecha exacta (julio de 2025) y la de entrada en vigor
    // (3-7-2024) solo se han confirmado en prensa y fuentes secundarias (ISSA, Argaam, Okaz), no en un texto de la GOSI.
    pending: ['sa.gosiTrancheMonth'],
  },
  {
    // Tercer tramo: 20 % → 10 % el trabajador desde julio de 2026. El siguiente (21 % → 10,5 %) llega en julio de 2027.
    version: 'SA-2026.2',
    validFrom: '2026-07-01',
    nextReview: '2027-06-01',
    sources: SOURCES,
    values: { ...COMMON, gosiAnnuityNew: '10' },
    pending: ['sa.gosiTrancheMonth'],
  },
];
