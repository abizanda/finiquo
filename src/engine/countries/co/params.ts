/* Colombia: parámetros versionados por fecha. Cada valor lleva su fuente oficial.
   Importes en pesos (COP) y porcentajes como texto decimal. Cobertura continua desde el 1-1-2025.

   Notas sobre 2026:
   · SMMLV: Decreto 1469 de 2025 (29-12-2025, Diario Oficial 53.350). El Consejo de Estado lo suspendió el 12-2-2026 y el
     Gobierno fijó el mismo valor de forma transitoria con el Decreto 0159 de 2026 (19-2-2026). Después el Consejo de Estado
     revocó la suspensión y el Decreto 0159 "cumplió su objeto". El importe ha sido 1.750.905 en todo momento; la demanda de
     nulidad sigue pendiente de sentencia.
   · Pensiones: la Ley 2381 de 2024 (reforma pensional) no rige hasta el 1-4-2027 (Corte Constitucional, Sentencia C-264 de 2026),
     así que en 2026 siguen los tipos de la Ley 100 de 1993 con las reformas de la Ley 797 de 2003. */
import type { ParamSet } from '../../types';

const SENADO = 'http://www.secretariasenado.gov.co/senado/basedoc/';
const CST_TERMINACION = `${SENADO}codigo_sustantivo_trabajo_pr001.html`; // arts. 57, 61, 62, 64 (mod. art. 28 Ley 789 de 2002) y 65 CST
const CST_SALARIO = `${SENADO}codigo_sustantivo_trabajo_pr004.html`; // arts. 127, 128 y 132 (salario integral) CST
const CST_VACACIONES = `${SENADO}codigo_sustantivo_trabajo_pr006.html`; // arts. 186, 189 y 192 CST
const CST_CESANTIAS = `${SENADO}codigo_sustantivo_trabajo_pr008.html`; // arts. 249, 250 y 253 CST
const CST_PRIMA = `${SENADO}codigo_sustantivo_trabajo_pr010.html`; // arts. 306 (mod. Ley 1788 de 2016) y 307 CST

/** Reglas y tipos fijados por ley (no cambian cada año). Fuentes en `COMMON_SOURCES`. */
const COMMON_VALUES: Record<string, string> = {
  // Art. 64 CST: frontera de 10 SMMLV entre la tabla 30 + 20 y la tabla 20 + 15 días.
  severanceHighSmmlv: '10',
  // Decretos anuales del auxilio de transporte: lo cobran quienes devengan "hasta dos (2)" SMMLV.
  transportMaxSmmlv: '2',
  // Art. 132.2 CST: salario integral mínimo = 10 SMMLV + factor prestacional del 30 % = 13 SMMLV.
  integralMinSmmlv: '13',
  // Art. 18 Ley 100 de 1993 (mod. art. 5 Ley 797 de 2003): el salario integral cotiza sobre el 70 %; tope de 25 SMMLV.
  integralIbcPct: '70',
  ibcMaxSmmlv: '25',
  // Ley 52 de 1975 y Decreto 116 de 1976, art. 1: intereses del 12 % anual sobre las cesantías.
  cesantiasInterest: '12',
  // Art. 204 Ley 100 (mod. art. 10 Ley 1122 de 2007): salud 12,5 %, 4 % a cargo del trabajador.
  healthEmployee: '4',
  // Art. 20 Ley 100 (mod. art. 7 Ley 797 de 2003) y Decreto 4982 de 2007: pensión 16 %, el trabajador paga el 25 % = 4 %.
  pensionEmployee: '4',
  // Art. 27 Ley 100 (mod. art. 8 Ley 797 de 2003): Fondo de Solidaridad Pensional, 1 % desde 4 SMMLV
  // y aporte adicional de subsistencia desde 16 SMMLV: 16-17: 0,2 %; 17-18: 0,4 %; 18-19: 0,6 %; 19-20: 0,8 %; más de 20: 1 %.
  fspFromSmmlv: '4',
  fspBase: '1',
  fsp16: '0.2',
  fsp17: '0.4',
  fsp18: '0.6',
  fsp19: '0.8',
  fsp20: '1',
  // Art. 401-3 ET: retención del 20 % sobre indemnizaciones laborales si el trabajador devenga más de 204 UVT al mes.
  sevWithholdingRate: '20',
  sevWithholdingUvt: '204',
  // Art. 206.10 ET (mod. art. 2 Ley 2277 de 2022): 25 % exento de los pagos laborales, máximo 790 UVT al año.
  exempt25: '25',
  exempt25CapUvt: '790',
  // Art. 206.4 ET: parte no gravada de cesantías e intereses según el salario medio de los 6 últimos meses (en UVT).
  cesUvt1: '350', cesPct1: '90', // de 350 a 410 UVT: 90 % exento (hasta 350 UVT: 100 %)
  cesUvt2: '410', cesPct2: '80',
  cesUvt3: '470', cesPct3: '60',
  cesUvt4: '530', cesPct4: '40',
  cesUvt5: '590', cesPct5: '20',
  cesUvt6: '650', // más de 650 UVT: 0 %
};

const COMMON_SOURCES: Record<string, string> = {
  'co.cst64': CST_TERMINACION,
  'co.cstSalary': CST_SALARIO,
  'co.cstVacation': CST_VACACIONES,
  'co.cstCesantias': CST_CESANTIAS,
  'co.cstPrima': CST_PRIMA,
  'co.ley2466': `${SENADO}ley_2466_2025.html`, // Ley 2466 de 2025 (25-6-2025): arts. 46 y 47 CST
  'co.ley789': `${SENADO}ley_0789_2002.html`, // Ley 789 de 2002 (27-12-2002): art. 64 CST y su parágrafo transitorio
  'co.ley50': 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=281', // Ley 50 de 1990: art. 6 (tabla anterior) y art. 99 (fondos)
  'co.ley995': `${SENADO}ley_0995_2005.html`, // Ley 995 de 2005: vacaciones proporcionales al terminar
  'co.interest': 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=3285', // Decreto 116 de 1976 (reglamenta la Ley 52 de 1975)
  // Guía oficial de liquidación del Ministerio de Justicia (fórmulas /360 y /720 y auxilio de transporte en la base de prestaciones,
  // art. 7 Ley 1 de 1963).
  'co.guide': 'https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/Como-liquidar-un-contrato-de-trabajo.aspx',
  'co.ley100': `${SENADO}ley_0100_1993.html`, // Ley 100 de 1993: arts. 18 (IBC), 20 (pensión) y 27 (FSP)
  'co.health': `${SENADO}ley_0100_1993_pr004.html`, // Ley 100 de 1993: art. 204 (salud)
  'co.pension16': 'https://www.cancilleria.gov.co/normograma/compilacion/docs/decreto_4982_2007.htm', // Decreto 4982 de 2007
  'co.ugpp': 'https://normativa.colpensiones.gov.co/colpens/docs/acuerdo_ugpp_1035_2015.htm', // UGPP, Acuerdo 1035 de 2015: pagos fuera del IBC
  'co.et206': `${SENADO}estatuto_tributario_pr008.html`, // Estatuto Tributario, art. 206 (rentas de trabajo exentas)
  'co.et4013': `${SENADO}estatuto_tributario_pr016.html`, // Estatuto Tributario, art. 401-3 (retención en indemnizaciones)
  'co.dianSeverance': 'https://normograma.dian.gov.co/dian/compilacion/docs/concepto_tributario_dian_0030573_2015.htm', // DIAN, Concepto 30573 de 2015
};

export const CO_PARAMS: ParamSet[] = [
  {
    version: 'CO-2025.1',
    validFrom: '2025-01-01',
    validTo: '2025-12-31',
    nextReview: '2026-01-15',
    sources: {
      'co.smmlv': 'https://normograma.mintic.gov.co/mintic/compilacion/docs/decreto_1572_2024.htm', // Decreto 1572 de 2024: 1.423.500
      'co.transport': 'https://normograma.mintic.gov.co/mintic/compilacion/docs/decreto_1573_2024.htm', // Decreto 1573 de 2024: 200.000
      'co.uvt': 'https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0193_2024.htm', // Resolución DIAN 000193 de 2024: 49.799
      ...COMMON_SOURCES,
    },
    values: { smmlv: '1423500', transport: '200000', uvt: '49799', ...COMMON_VALUES },
  },
  {
    version: 'CO-2026.1',
    validFrom: '2026-01-01',
    nextReview: '2027-01-15',
    sources: {
      'co.smmlv': 'https://normograma.mintic.gov.co/mintic/compilacion/docs/decreto_1469_2025.htm', // Decreto 1469 de 2025, art. 1: 1.750.905
      'co.transport': 'https://normograma.mintic.gov.co/mintic/compilacion/docs/decreto_1470_2025.htm', // Decreto 1470 de 2025, art. 1: 249.095
      'co.uvt': 'https://normograma.dian.gov.co/dian/compilacion/docs/resolucion_dian_0238_2025.htm', // Resolución DIAN 000238 de 15-12-2025: 52.374
      ...COMMON_SOURCES,
    },
    values: { smmlv: '1750905', transport: '249095', uvt: '52374', ...COMMON_VALUES },
  },
];
