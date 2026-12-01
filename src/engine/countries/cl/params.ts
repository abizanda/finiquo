/* Chile: parámetros versionados por fecha. Cada valor lleva su fuente oficial (consultadas el 8-11-2026).
   Importes y porcentajes como texto decimal. Cobertura continua desde el 1-1-2025.
   Hay un ParamSet por tramo porque varios valores cambian a mitad de año:
   · tope imponible del seguro de cesantía: 131,8 UF en enero de 2025 y 131,9 UF desde febrero (Res. Ex. SP 47 y 253 de 2025);
   · topes de 2026: 89,9 / 135,1 UF en enero y 90,0 / 135,2 UF desde febrero (Res. Ex. SP 26, 27, 236 y 237 de 2026);
   · comisión de AFP Uno: 0,49 % hasta el 30-9-2025 y 0,46 % desde el 1-10-2025 (licitación 2025-2027). */
import type { ParamSet } from '../../types';

// Código del Trabajo, DFL 1 de 2002 del Ministerio del Trabajo (DO 16-1-2003), texto vigente (versión 23-7-2026):
// arts. 41, 67-73 (feriado), 159-163 (terminación e indemnizaciones), 168 (recargos), 172 (base y tope de 90 UF), 178 (no renta),
// 7.º transitorio (sin tope de 11 años para contratos anteriores al 14-8-1981) y 23 transitorio (gradualidad de la Ley 21.122).
const CT = 'https://www.bcn.cl/leychile/navegar?idNorma=207436';
// Ley 19.728 (DO 14-5-2001), seguro de cesantía: art. 5 (0,6 % trabajador indefinido; 2,4 % / 3 % empleador), art. 6 (tope),
// art. 9 (1,6 % y 2,8 % a la cuenta individual, máximo 11 años por relación laboral), art. 13 (imputación a la indemnización).
const L19728 = 'https://www.bcn.cl/leychile/navegar?idNorma=184979';
// DL 3.500 de 1980: art. 16 (tope imponible), art. 17 (10 % + cotización adicional de la AFP), art. 84 (salud 7 %).
const DL3500 = 'https://www.bcn.cl/leychile/navegar?idNorma=7147';
// Ley sobre Impuesto a la Renta, DL 824 de 1974 (versión 17-10-2026): art. 42 N° 1 (base) y art. 43 N° 1 (escala en UTM).
const LIR = 'https://www.bcn.cl/leychile/navegar?idNorma=6368';
// Valores diarios de la UF publicados por el SII (la UF la calcula el Banco Central según la Ley 18.840).
const SII_UF = 'https://www.sii.cl/valores_y_fechas/uf/uf2026.htm';
const SII_UF_2025 = 'https://www.sii.cl/valores_y_fechas/uf/uf2025.htm';
// UTM mensual publicada por el SII.
const SII_UTM = 'https://www.sii.cl/valores_y_fechas/utm/utm2026.htm';
const SII_UTM_2025 = 'https://www.sii.cl/valores_y_fechas/utm/utm2025.htm';
// Tabla mensual del impuesto único de segunda categoría (comprobada con la de noviembre de 2026: exento hasta 977.940 $ = 13,5 UTM de 72.440 $).
const SII_IUSC = 'https://www.sii.cl/valores_y_fechas/impuesto_2da_categoria/impuesto2026.htm';
// Topes imponibles (resoluciones de la Superintendencia de Pensiones publicadas en el Diario Oficial):
const TOPE_AFP_2025 = 'https://www.bcn.cl/leychile/navegar?idNorma=1211186'; // Res. Ex. 254 (DO 18-2-2025): 87,8 UF todo 2025 (confirma la Res. Ex. 48)
const TOPE_CES_2025 = 'https://www.bcn.cl/leychile/navegar?idNorma=1211185'; // Res. Ex. 253 (DO 18-2-2025): 131,9 UF desde el 1-2-2025; 131,8 UF en enero (Res. Ex. 47)
const TOPE_AFP_2026 = 'https://www.bcn.cl/leychile/navegar?idNorma=1221710'; // Res. Ex. 237 (DO 24-2-2026): 90,0 UF desde el 1-2-2026; 89,9 UF en enero (Res. Ex. 27)
const TOPE_CES_2026_ENE = 'https://www.bcn.cl/leychile/navegar?idNorma=1220689'; // Res. Ex. 26 (DO 26-1-2026): 135,1 UF desde el 1-1-2026
const TOPE_CES_2026 = 'https://www.bcn.cl/leychile/navegar?idNorma=1221709'; // Res. Ex. 236 (DO 24-2-2026): 135,2 UF desde el 1-2-2026
// Comisiones de las AFP (Superintendencia de Pensiones, «Infórmate y decide», datos de noviembre de 2026, y su ficha de comisiones).
const SP_COMISIONES = 'https://www.spensiones.cl/infoafp/';
const SP_UNO_2025 = 'https://www.spensiones.cl/portal/institucional/594/w3-article-16290.html'; // AFP Uno: 0,49 % hasta el 30-9-2025, 0,46 % desde el 1-10-2025
// Ficha «¿Cómo puedo saber qué comisión me cobra mi AFP?» de la SP, copias archivadas: el 7-11-2024 (Capital 1,44; Cuprum 1,44;
// Habitat 1,27; Modelo 0,58; PlanVital 1,16; Provida 1,45; Uno 0,49) y el 22-1-2026 (las mismas, con Uno en 0,46). Como las seis
// AFP distintas de Uno tienen la misma comisión antes y después de 2025 (y una subida exige 90 días de aviso), se toman para todo 2025.
const SP_COMISIONES_2024 = 'https://web.archive.org/web/20241107172345/https://www.spensiones.cl/portal/institucional/594/w3-article-2815.html';
const SP_COMISIONES_2026 = 'https://web.archive.org/web/20260122012003/https://www.spensiones.cl/portal/institucional/594/w3-article-2815.html';
// Topes imponibles en pesos para el pago de cotizaciones (SP): 90 UF × UF del último día del mes de la remuneración.
const SP_COTPREV = 'https://www.spensiones.cl/inf_estadistica/cotprev/cotprev.html';
// Dirección del Trabajo: imputación del aporte del empleador (1,6 % / 2,8 %) a la indemnización.
const DT_AFC = 'https://dt.gob.cl/portal/1628/w3-article-95307.html';
// Corte Suprema: sin imputación si el despido se declara injustificado (doctrina unificada desde el rol 92.645-2021, de 3-8-2022; reiterada en el rol 347-2025).
const CS_AFC = 'https://www.pjud.cl/prensa-y-comunicaciones/noticias-del-poder-judicial/122163';
// Dirección del Trabajo: cálculo del feriado proporcional (1,25 días hábiles por mes, conteo desde el día siguiente) y dictamen 826/13 de 5-3-2007.
const DT_FERIADO = 'https://www.dt.gob.cl/portal/1628/w3-article-60200.html';
// Dirección del Trabajo: Ord. 954/9 de 15-3-2019 (Ley 21.122, contrato por obra o faena: indemnización por tiempo servido y tramos).
const DT_OBRA = 'https://www.dt.gob.cl/legislacion/1624/w3-article-116647.html';
// Festivos nacionales: Ley 2.977 (base), 19.668 (traslado del 29-6 y 12-10), 20.148 (16-7), 20.299 (31-10), 20.983 (17-9 y 2-1),
// 21.357 (solsticio de invierno) y art. 35 ter del Código del Trabajo (17-9 o 20-9). Ver `holidays()` en module.ts.
const FESTIVOS = 'https://www.bcn.cl/leychile/navegar?idNorma=23639';

/** UF del último día de cada mes (SII). La base de 90 UF usa la del último día del mes anterior al pago (art. 172 CT); los topes
    imponibles, la del último día del mes anterior al pago de la cotización, es decir, la del último día del mes de la remuneración
    (arts. 19 y 84 DL 3.500, arts. 6 y 10 Ley 19.728). La del 30-11-2026 aún no está publicada (el SII llega al 9-11-2026). */
const UF_MONTH_END: Record<string, string> = {
  'uf2024-12-31': '38416.69',
  'uf2025-01-31': '38384.41', 'uf2025-02-28': '38647.94', 'uf2025-03-31': '38894.11', 'uf2025-04-30': '39075.41',
  'uf2025-05-31': '39189.45', 'uf2025-06-30': '39267.07', 'uf2025-07-31': '39179.01', 'uf2025-08-31': '39383.07',
  'uf2025-09-30': '39485.65', 'uf2025-10-31': '39597.67', 'uf2025-11-30': '39643.59', 'uf2025-12-31': '39727.96',
  'uf2026-01-31': '39706.07', 'uf2026-02-28': '39790.63', 'uf2026-03-31': '39841.72', 'uf2026-04-30': '40120.20',
  'uf2026-05-31': '40610.69', 'uf2026-06-30': '40820.31', 'uf2026-07-31': '40844.79', 'uf2026-08-31': '40873.77',
  'uf2026-09-30': '41057.20', 'uf2026-10-31': '41247.63',
};

/** UTM de cada mes (SII), para la tabla del impuesto único. */
const UTM: Record<string, string> = {
  'utm2025-01': '67429', 'utm2025-02': '67294', 'utm2025-03': '68034', 'utm2025-04': '68306', 'utm2025-05': '68648', 'utm2025-06': '68785',
  'utm2025-07': '68923', 'utm2025-08': '68647', 'utm2025-09': '69265', 'utm2025-10': '69265', 'utm2025-11': '69542', 'utm2025-12': '69542',
  'utm2026-01': '69751', 'utm2026-02': '69611', 'utm2026-03': '69889', 'utm2026-04': '69889', 'utm2026-05': '70588', 'utm2026-06': '71506',
  'utm2026-07': '71649', 'utm2026-08': '71649', 'utm2026-09': '71721', 'utm2026-10': '72151', 'utm2026-11': '72440', 'utm2026-12': '72802',
};

/** Valores fijados por ley (no cambian entre tramos). */
const LAW: Record<string, string> = {
  ufCap: '90', // art. 172 CT: base máxima de las indemnizaciones del título V
  iasMaxYears: '11', // art. 163 CT: 330 días de remuneración
  obraDaysPerMonth: '2.5', // art. 163 inc. 3 CT (contratos desde el 1-1-2022; antes, tramos del art. 23 transitorio)
  recargo161: '30', // art. 168 a)
  recargo159: '50', // art. 168 b)
  recargo160: '80', // art. 168 c)
  recargo160Grave: '100', // art. 168: causales 160 N° 1, 5 y 6 sin motivo plausible
  afpRate: '10', // art. 17 DL 3.500
  saludRate: '7', // art. 84 DL 3.500
  cesWorkerIndefinite: '0.6', // art. 5 a) Ley 19.728 (plazo fijo y obra: 0 % para el trabajador)
  afcCicIndefinite: '1.6', // art. 9 Ley 19.728: parte del 2,4 % del empleador que va a la cuenta individual
  afcCicFixed: '2.8', // art. 9 Ley 19.728: parte del 3 % del empleador (plazo fijo, obra o faena)
  afcMaxMonths: '132', // art. 9 Ley 19.728: cotizaciones a la cuenta individual por un máximo de 11 años
  // Escala del art. 43 N° 1 LIR: tramo desde (UTM) y tasa marginal (%).
  iuscFrom1: '13.5', iuscRate1: '4',
  iuscFrom2: '30', iuscRate2: '8',
  iuscFrom3: '50', iuscRate3: '13.5',
  iuscFrom4: '70', iuscRate4: '23',
  iuscFrom5: '90', iuscRate5: '30.4',
  iuscFrom6: '120', iuscRate6: '35',
  iuscFrom7: '310', iuscRate7: '40',
};

/** Comisión mensual de cada AFP sobre la remuneración imponible (%), publicada por la SP para noviembre de 2026.
    Se aplica a todo 2026: no se ha encontrado ningún cambio anunciado durante el año (una subida exige 90 días de aviso). */
const COMISIONES_2026: Record<string, string> = {
  afpUno: '0.46', afpModelo: '0.58', afpPlanvital: '1.16', afpHabitat: '1.27', afpCapital: '1.44', afpCuprum: '1.44', afpProvida: '1.45',
};

const SOURCES_COMMON = {
  'cl.ct': CT, 'cl.ley19728': L19728, 'cl.dl3500': DL3500, 'cl.lir': LIR, 'cl.iusc': SII_IUSC, 'cl.cotprev': SP_COTPREV,
  'cl.afcImputacion': DT_AFC, 'cl.cs': CS_AFC, 'cl.feriado': DT_FERIADO, 'cl.obra': DT_OBRA, 'cl.festivos': FESTIVOS,
};
const SOURCES_2025 = {
  ...SOURCES_COMMON, 'cl.uf': SII_UF_2025, 'cl.utm': SII_UTM_2025, 'cl.topeAfp': TOPE_AFP_2025, 'cl.topeCes': TOPE_CES_2025,
  'cl.afpComision': SP_UNO_2025, 'cl.afpComision2024': SP_COMISIONES_2024, 'cl.afpComision2026': SP_COMISIONES_2026,
};
const SOURCES_2026 = {
  ...SOURCES_COMMON, 'cl.uf': SII_UF, 'cl.utm': SII_UTM, 'cl.topeAfp': TOPE_AFP_2026, 'cl.topeCes': TOPE_CES_2026,
  'cl.afpComision': SP_COMISIONES, 'cl.afpComision2026': SP_COMISIONES_2026,
};

const common = { ...UF_MONTH_END, ...UTM, ...LAW };

export const CL_PARAMS: ParamSet[] = [
  {
    version: 'CL-2025.1',
    validFrom: '2025-01-01',
    validTo: '2025-01-31',
    nextReview: '2025-01-31',
    sources: SOURCES_2025,
    // Comisiones de 2025: las seis AFP distintas de Uno, iguales en las fichas de la SP del 7-11-2024 y del 22-1-2026
    // (SP_COMISIONES_2024 y SP_COMISIONES_2026); Uno, 0,49 % hasta el 30-9-2025 y 0,46 % desde el 1-10-2025 (SP_UNO_2025).
    values: { ...common, ...COMISIONES_2026, afpUno: '0.49', topeAfpUf: '87.8', topeCesUf: '131.8' },
  },
  {
    version: 'CL-2025.2',
    validFrom: '2025-02-01',
    validTo: '2025-09-30',
    nextReview: '2025-09-30',
    sources: SOURCES_2025,
    values: { ...common, ...COMISIONES_2026, afpUno: '0.49', topeAfpUf: '87.8', topeCesUf: '131.9' },
  },
  {
    version: 'CL-2025.3',
    validFrom: '2025-10-01',
    validTo: '2025-12-31',
    nextReview: '2026-01-10',
    sources: SOURCES_2025,
    values: { ...common, ...COMISIONES_2026, topeAfpUf: '87.8', topeCesUf: '131.9' },
  },
  {
    version: 'CL-2026.1',
    validFrom: '2026-01-01',
    validTo: '2026-01-31',
    nextReview: '2026-01-31',
    sources: { ...SOURCES_2026, 'cl.topeCes': TOPE_CES_2026_ENE },
    values: { ...common, ...COMISIONES_2026, topeAfpUf: '89.9', topeCesUf: '135.1' },
  },
  {
    version: 'CL-2026.2',
    validFrom: '2026-02-01',
    // La Superintendencia de Pensiones fija los topes de 2027 a comienzos de enero; la UF de fin de noviembre de 2026 aún no está publicada.
    nextReview: '2027-01-10',
    sources: SOURCES_2026,
    values: { ...common, ...COMISIONES_2026, topeAfpUf: '90.0', topeCesUf: '135.2' },
  },
];
