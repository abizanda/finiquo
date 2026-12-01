/* Türkiye: parámetros versionados por fecha. Cada valor lleva su fuente oficial.
   Importes y porcentajes como texto decimal. Cobertura continua desde el 1-1-2025.

   Hay un ParamSet por semestre porque el tope de la kıdem tazminatı cambia el 1 de enero y el 1 de julio:
   es la emeklilik ikramiyesi máxima de un año de servicio del funcionario de mayor rango (art. 14 de la Ley 1475),
   que se recalcula con los coeficientes de sueldo de los funcionarios de cada semestre. El salario mínimo y la tarifa
   del impuesto sobre la renta son anuales (no hubo subida a mitad de 2025 ni de 2026). */
import type { Decimal, ParamSet } from '../../types';

// Leyes (texto consolidado de la Presidencia, mevzuat.gov.tr)
// 1475 sayılı İş Kanunu (RG 1-9-1971): solo sigue vigente su art. 14 (kıdem tazminatı), por el art. 120 y el provisional 6 de la Ley 4857.
const LAW_1475 = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=1475&MevzuatTur=1&MevzuatTertip=5';
// 4857 sayılı İş Kanunu (RG 10-6-2003): arts. 11 (contrato temporal), 17 (preaviso), 24, 25, 32, 50, 53, 57 y 59.
const LAW_4857 = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4857&MevzuatTur=1&MevzuatTertip=5';
// 193 sayılı Gelir Vergisi Kanunu: arts. 23/18 (exención del salario mínimo), 25/7 (kıdem exenta), 61 (ihbar es salario), 103 (tarifa).
const GVK = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=193&MevzuatTur=1&MevzuatTertip=4';
// 488 sayılı Damga Vergisi Kanunu: tabla (1) IV-1-b (binde 7,59 sobre salarios e indemnizaciones) y tabla (2) IV-34
// (exención de la parte de los salarios que corresponde al salario mínimo bruto mensual, añadida por la Ley 7349).
const DVK = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=488&MevzuatTur=1&MevzuatTertip=5';
// 5510 sayılı Kanun: art. 80 (kıdem e ihbar no cotizan), art. 81 (9 % pensiones + 5 % salud a cargo del trabajador) y
// art. 82 (base máxima: 7,5 veces la mínima hasta 2025; 9 veces desde el 1-1-2026).
const LAW_5510 = 'https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5510&MevzuatTur=1&MevzuatTertip=5';
// Ley 7566 (RG 19-12-2025, núm. 33112): su art. 24 cambia el «7,5» del art. 82 de la Ley 5510 por «9»; el art. 38.b fija su entrada en vigor el 1-1-2026.
const LAW_7566 = 'https://www.resmigazete.gov.tr/eskiler/2025/12/20251219-1.htm';

// Tope de la kıdem: tabla oficial del Ministerio de Trabajo (ÇSGB), «Kıdem Tazminatı Yıllık Tavan Miktarı (1980-2026)».
// La hoja de julio de 2026 detalla el cálculo: 1500 + 8000 + 500 puntos × 1,575512 + 1000 × 25,794915 + 9500 × 1,575512 × 2,15 = 73 729,87.
const KIDEM_CAP_TABLE = 'https://www.csgb.gov.tr/Media/ydelgoxf/kidem-tazminati-yillar-1980-2026.pdf';
const KIDEM_CAP_2026_2 = 'https://www.csgb.gov.tr/Media/5vuhphpb/k%C4%B1dem-tazminat%C4%B1-2026_temmuz-d%C3%B6nem.pdf';
// Salario mínimo bruto y retenciones del trabajador (14 % SGK + 1 % desempleo): hoja oficial de la Administración Tributaria (GİB).
// 2025: 26 005,50 TL (1-1 a 31-12-2025); 2026: 33 030,00 TL (1-1 a 31-12-2026). Neto 2026: 28 075,50 TL (sin impuesto sobre la renta ni de timbre).
const MIN_WAGE = 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv/yardim-kaynaklar/yararli-bilgiler/AsgariUcrettenYapilanKesintiler.pdf';
// Tarifa del art. 103 GVK para salarios (GİB, «Gelir Vergisi Tarifesi»).
const TAX_2025 = 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv/yardim-kaynaklar/yararli-bilgiler/gelir-vergisi-tarifeleri/gelir-vergisi-tarifesi-2025.pdf';
const TAX_2026 = 'https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv/yardim-kaynaklar/yararli-bilgiler/gelir-vergisi-tarifeleri/gelir-vergisi-tarifesi-2026.pdf';

const LAWS = { 'tr.law1475': LAW_1475, 'tr.law4857': LAW_4857, 'tr.gvk': GVK, 'tr.dvk': DVK, 'tr.sgk': LAW_5510 };

/** Valores que no cambian entre tramos. */
const FIXED: Record<string, Decimal> = {
  sgkWorker: '14', // art. 81.a (9 % invalidez, vejez y muerte) + art. 81.f (5 % seguro general de salud), Ley 5510
  unemploymentWorker: '1', // art. 49 Ley 4447; confirmado en la hoja del salario mínimo de la GİB
  stampRate: '0.759', // binde 7,59: DVK tabla (1) IV-1-b
};

/** Tarifa del art. 103 GVK para rentas del trabajo: límites de tramo y tipos. */
const tariff2025: Record<string, Decimal> = {
  taxLimit1: '158000', taxLimit2: '330000', taxLimit3: '1200000', taxLimit4: '4300000',
  taxRate1: '15', taxRate2: '20', taxRate3: '27', taxRate4: '35', taxRate5: '40',
};
const tariff2026: Record<string, Decimal> = {
  taxLimit1: '190000', taxLimit2: '400000', taxLimit3: '1500000', taxLimit4: '5300000',
  taxRate1: '15', taxRate2: '20', taxRate3: '27', taxRate4: '35', taxRate5: '40',
};

const Y2025 = { ...FIXED, ...tariff2025, minWage: '26005.50', ssCeilingMultiplier: '7.5' }; // art. 82 Ley 5510 (6761, desde 2017)
const Y2026 = { ...FIXED, ...tariff2026, minWage: '33030.00', ssCeilingMultiplier: '9' }; // art. 82 Ley 5510 cambiado por la Ley 7566

export const TR_PARAMS: ParamSet[] = [
  {
    version: 'TR-2025.1',
    validFrom: '2025-01-01',
    validTo: '2025-06-30',
    nextReview: '2025-07-15',
    sources: { ...LAWS, 'tr.kidemCap': KIDEM_CAP_TABLE, 'tr.minWage': MIN_WAGE, 'tr.incomeTax': TAX_2025 },
    values: { ...Y2025, kidemCap: '46655.43' },
  },
  {
    version: 'TR-2025.2',
    validFrom: '2025-07-01',
    validTo: '2025-12-31',
    nextReview: '2026-01-15',
    sources: { ...LAWS, 'tr.kidemCap': KIDEM_CAP_TABLE, 'tr.minWage': MIN_WAGE, 'tr.incomeTax': TAX_2025 },
    values: { ...Y2025, kidemCap: '53919.68' },
  },
  {
    version: 'TR-2026.1',
    validFrom: '2026-01-01',
    validTo: '2026-06-30',
    nextReview: '2026-07-15',
    sources: { ...LAWS, 'tr.kidemCap': KIDEM_CAP_TABLE, 'tr.minWage': MIN_WAGE, 'tr.incomeTax': TAX_2026, 'tr.ssCeiling': LAW_7566 },
    values: { ...Y2026, kidemCap: '64948.77' },
  },
  {
    version: 'TR-2026.2',
    validFrom: '2026-07-01',
    // El tope cambia el 1-1-2027 y el salario mínimo y la tarifa de 2027 entran ese mismo día: revisar antes de usar fechas de 2027.
    nextReview: '2026-12-31',
    sources: { ...LAWS, 'tr.kidemCap': KIDEM_CAP_2026_2, 'tr.minWage': MIN_WAGE, 'tr.incomeTax': TAX_2026, 'tr.ssCeiling': LAW_7566 },
    values: { ...Y2026, kidemCap: '73729.87' },
  },
];
