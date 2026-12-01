/* México: parámetros versionados por fecha. Cada valor lleva su fuente oficial.
   Importes y porcentajes como texto decimal. Cobertura continua desde el 1-1-2025.

   Hay un ParamSet por tramo porque dos parámetros cambian en fechas distintas:
   · salario mínimo (CONASAMI): 1 de enero;
   · UMA (INEGI): 1 de febrero (art. 5 de la Ley para Determinar el Valor de la UMA). En enero sigue la UMA del año anterior,
     y por eso los decretos del subsidio para el empleo fijan un porcentaje propio para enero. */
import type { Decimal, ParamSet } from '../../types';

// Leyes (texto vigente en la Cámara de Diputados)
const LFT = 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFT.pdf'; // Ley Federal del Trabajo, última reforma DOF 14-05-2026
// Constitución: art. 123 A fr. XXII (3 meses de salario) y transitorio 3.º del decreto de desindexación (DOF 27-01-2016):
// las menciones al salario mínimo como unidad de cuenta se entienden hechas a la UMA (por eso las exenciones del ISR van en UMA).
const CPEUM = 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf';
const LISR = 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf'; // arts. 93 fr. I, XIII y XIV; 95; 96
// LSS: arts. 25 (0,375 %), 28 (tope 25 UMA), 36 (salario mínimo), 106 fr. II y transitorio 19.º de 1995 (2 % − 10 × 0,16 = 0,40 %),
// 107 fr. II (25 % de 1 % = 0,25 %), 147 (0,625 %), 168 fr. II b (1,125 %)
const LSS = 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LSS.pdf';
// SAT: exenciones de aguinaldo (30 UMA), prima vacacional (15 UMA) e indemnización (90 UMA por año) expresadas en UMA
const SAT_EXENTOS = 'https://www.sat.gob.mx/consulta/02330/conoce-los-beneficios-del-regimen-de-salarios';

// Salarios mínimos (Resoluciones del Consejo de Representantes de la CONASAMI)
const SM_2025 = 'https://sidof.segob.gob.mx/notas/docFuente/5745678'; // DOF 19-12-2024: 278.80 general, 419.88 ZLFN
const SM_2026 = 'https://sidof.segob.gob.mx/notas/docFuente/5775534'; // DOF 09-12-2025: 315.04 general, 440.87 ZLFN
// UMA (comunicados de prensa del INEGI)
const UMA_2024 = 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2024/uma/uma2024.pdf'; // 108.57 / 3300.53, desde 1-2-2024
const UMA_2025 = 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/uma/uma2025.pdf'; // 113.14 / 3439.46, desde 1-2-2025
const UMA_2026 = 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2026/uma/uma2026.pdf'; // 117.31 / 3566.22, desde 1-2-2026
// Tarifa mensual del art. 96 LISR (Anexo 8 de la Resolución Miscelánea Fiscal, apartado B, fracción V)
const ISR_2025 = 'https://dof.gob.mx/2024/SHCP/SHCP_301224_02.pdf'; // RMF 2025 y Anexo 8, DOF 30-12-2024 (sidof 5746354)
const ISR_2026 = 'https://sidof.segob.gob.mx/notas/docFuente/5777219'; // Anexos 4, 5, 6, 8, 15 y 25 de la RMF 2026, DOF 28-12-2025
// Subsidio para el empleo: Decreto DOF 01-05-2024, modificado DOF 31-12-2024 y DOF 31-12-2025
const SUB_2025 = 'https://sidof.segob.gob.mx/notas/docFuente/5746529'; // 13.8 % de la UMA mensual (14.39 % en enero); ingresos ≤ 10 171.00
const SUB_2026 = 'https://sidof.segob.gob.mx/notas/docFuente/5777649'; // 15.02 % de la UMA mensual (15.59 % en enero); ingresos ≤ 11 492.66

/** Tarifa del art. 96: filas [límite inferior, cuota fija, % sobre el excedente]. */
type Row = [Decimal, Decimal, Decimal];
const tariff = (rows: Row[]): Record<string, Decimal> =>
  Object.fromEntries(rows.flatMap(([lower, fixed, rate], i) => [[`isr.${i + 1}.lower`, lower], [`isr.${i + 1}.fixed`, fixed], [`isr.${i + 1}.rate`, rate]]));

// Anexo 8 RMF 2025 (sin cambios respecto a 2023 y 2024)
const ISR_ROWS_2025: Row[] = [
  ['0.01', '0.00', '1.92'], ['746.05', '14.32', '6.40'], ['6332.06', '371.83', '10.88'], ['11128.02', '893.63', '16.00'],
  ['12935.83', '1182.88', '17.92'], ['15487.72', '1640.18', '21.36'], ['31236.50', '5004.12', '23.52'], ['49233.01', '9236.89', '30.00'],
  ['93993.91', '22665.17', '32.00'], ['125325.21', '32691.18', '34.00'], ['375975.62', '117912.32', '35.00'],
];
// Anexo 8 RMF 2026 (actualizada por la inflación acumulada desde 2022)
const ISR_ROWS_2026: Row[] = [
  ['0.01', '0.00', '1.92'], ['844.60', '16.22', '6.40'], ['7168.52', '420.95', '10.88'], ['12598.03', '1011.68', '16.00'],
  ['14644.65', '1339.14', '17.92'], ['17533.65', '1856.84', '21.36'], ['35362.84', '5665.16', '23.52'], ['55736.69', '10457.09', '30.00'],
  ['106410.51', '25659.23', '32.00'], ['141880.67', '37009.69', '34.00'], ['425642.00', '133488.54', '35.00'],
];

/** Valores que no cambian entre tramos (leyes). */
const FIXED: Record<string, Decimal> = {
  // LISR art. 93 (en UMA por el transitorio 3.º de la desindexación)
  exemptAguinaldoUma: '30', // fr. XIV: gratificación anual
  exemptVacationPremiumUma: '15', // fr. XIV: prima vacacional, por año de calendario
  exemptSeparationUma: '90', // fr. XIII: por cada año de servicio; fracción de más de 6 meses = año completo
  // LSS, cuotas a cargo del trabajador (% del salario base de cotización)
  imssCashBenefits: '0.25', // art. 107 fr. II
  imssPensioners: '0.375', // art. 25
  imssDisability: '0.625', // art. 147
  imssOldAge: '1.125', // art. 168 fr. II b
  imssSurplus: '0.40', // art. 106 fr. II con el transitorio 19.º (1995): sobre lo que excede de 3 UMA
  imssSurplusUma: '3',
  sbcMaxUma: '25', // art. 28
};

const LAWS = { 'mx.lft': LFT, 'mx.cpeum': CPEUM, 'mx.lisr': LISR, 'mx.lss': LSS, 'mx.isrExempt': SAT_EXENTOS };

export const MX_PARAMS: ParamSet[] = [
  {
    version: 'MX-2025.1',
    validFrom: '2025-01-01',
    validTo: '2025-01-31',
    nextReview: '2025-01-31',
    sources: { ...LAWS, 'mx.sm': SM_2025, 'mx.uma': UMA_2024, 'mx.isrTariff': ISR_2025, 'mx.subsidy': SUB_2025 },
    values: {
      ...FIXED, ...tariff(ISR_ROWS_2025),
      smGeneral: '278.80', smZlfn: '419.88',
      umaDaily: '108.57', umaMonthly: '3300.53', // UMA 2024, vigente hasta el 31-1-2025
      subsidyPct: '14.39', subsidyThreshold: '10171.00', // transitorio 2.º del decreto DOF 31-12-2024 (enero de 2025)
    },
  },
  {
    version: 'MX-2025.2',
    validFrom: '2025-02-01',
    validTo: '2025-12-31',
    nextReview: '2025-12-31',
    sources: { ...LAWS, 'mx.sm': SM_2025, 'mx.uma': UMA_2025, 'mx.isrTariff': ISR_2025, 'mx.subsidy': SUB_2025 },
    values: {
      ...FIXED, ...tariff(ISR_ROWS_2025),
      smGeneral: '278.80', smZlfn: '419.88',
      umaDaily: '113.14', umaMonthly: '3439.46',
      subsidyPct: '13.8', subsidyThreshold: '10171.00',
    },
  },
  {
    version: 'MX-2026.1',
    validFrom: '2026-01-01',
    validTo: '2026-01-31',
    nextReview: '2026-01-31',
    sources: { ...LAWS, 'mx.sm': SM_2026, 'mx.uma': UMA_2025, 'mx.isrTariff': ISR_2026, 'mx.subsidy': SUB_2026 },
    values: {
      ...FIXED, ...tariff(ISR_ROWS_2026),
      smGeneral: '315.04', smZlfn: '440.87',
      umaDaily: '113.14', umaMonthly: '3439.46', // UMA 2025, vigente hasta el 31-1-2026
      subsidyPct: '15.59', subsidyThreshold: '11492.66', // transitorio 2.º del decreto DOF 31-12-2025 (enero de 2026)
    },
  },
  {
    version: 'MX-2026.2',
    validFrom: '2026-02-01',
    // El salario mínimo de 2027 entra el 1-1-2027 y la UMA de 2027 el 1-2-2027: revisar antes de usar fechas de 2027.
    nextReview: '2026-12-31',
    sources: { ...LAWS, 'mx.sm': SM_2026, 'mx.uma': UMA_2026, 'mx.isrTariff': ISR_2026, 'mx.subsidy': SUB_2026 },
    values: {
      ...FIXED, ...tariff(ISR_ROWS_2026),
      smGeneral: '315.04', smZlfn: '440.87',
      umaDaily: '117.31', umaMonthly: '3566.22',
      subsidyPct: '15.02', subsidyThreshold: '11492.66',
    },
  },
];
