/* Argentina: parámetros versionados por mes. Cada valor lleva su fuente oficial.
   Importes y porcentajes como texto decimal.

   La única cifra que cambia cada mes es la base imponible máxima de aportes (art. 9 Ley 24.241): ANSES la actualiza
   con la movilidad mensual (DNU 274/2024) y se aplica a las remuneraciones devengadas en ese mes. Por eso hay un
   ParamSet por mes desde noviembre de 2025. Los tipos de aporte y el piso del 67 % no cambian.

   Lo que el motor NO toma de aquí, porque depende del trabajador y lo indica él en opciones avanzadas:
   · el tope del convenio colectivo del art. 245 LCT (cada convenio tiene el suyo);
   · el % de retención de Ganancias (depende de otras rentas y deducciones del año). */
import type { ParamSet } from '../../types';

// Ley de Contrato de Trabajo 20.744 (t.o. Decreto 390/1976), texto actualizado por InfoLEG con la Ley 27.802:
// arts. 92 bis, 93-95, 121-123, 150-156, 231-233, 240-242, 245-247 y 250.
const LCT = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm';
// Ley 27.802 de Modernización Laboral, sancionada el 27-2-2026, promulgada por Decreto 137/2026, B.O. 6-3-2026.
// Arts. 28 (art. 95 LCT), 48 (art. 231.b), 49 (art. 240), 50 (art. 241), 51 (art. 245), 217 (vigencia desde la publicación).
const LEY_27802 = 'https://biblioteca.afip.gob.ar/dcp/LEY_C_027802_2026_02_27';
// Ley 27.742 de Bases (B.O. 8-7-2024, vigente desde el día siguiente): art. 91 (período de prueba de 6 meses, art. 92 bis
// LCT); arts. 99 y 100 (derogan las multas de los arts. 8 a 17 de la Ley 24.013, la Ley 25.323 y los arts. 43 a 48 de la
// Ley 25.345, por eso no se calculan). Su Decreto reglamentario 847/2024, art. 4: el período de prueba de 6 meses solo
// rige para las relaciones iniciadas desde la entrada en vigencia de la ley (9-7-2024); antes, 3 meses.
const LEY_27742 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/400000-404999/401266/norma.htm';
const DEC_847 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/400000-404999/404509/norma.htm';
// Ley 25.877 (B.O. 19-3-2004): texto de los arts. 231, 233 y 245 LCT vigente hasta el 5-3-2026.
const LEY_25877 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/90000-94999/93595/norma.htm';
// Ley 24.241 (SIPA): art. 7 (indemnizaciones y vacaciones no gozadas no son remuneración), art. 9 (base máxima), art. 11 (aporte 11 %).
const LEY_24241 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/639/texact.htm';
// Ley 19.032 (INSSJP-PAMI), art. 8 inc. d): aporte del 3 % del personal en actividad.
const LEY_19032 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/15000-19999/16081/texact.htm';
// Ley 23.660 (Obras Sociales), art. 16 inc. b): aporte del 3 % del trabajador.
const LEY_23660 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/0-4999/62/texact.htm';
// Ley de Impuesto a las Ganancias (t.o. Decreto 824/2019), art. 26 inc. i): exentas las indemnizaciones por antigüedad
// en los despidos; no lo están las indemnizaciones por falta de preaviso.
const LIG = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/330000-334999/332890/texact.htm';
// Decreto 433/1994, reglamentación del art. 9 Ley 24.241, punto 2: tope del aguinaldo (50 %) y de sus liquidaciones proporcionales.
const DEC_433 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/10000-14999/10844/texact.htm';
// Ley 23.041 y Decreto 1078/1984: aguinaldo = 50 % de la mejor remuneración del semestre, proporcional al tiempo trabajado.
const LEY_23041 = 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/105000-109999/105143/norma.htm';
// CSJN, "Vizzoti, Carlos Alberto c/ AMSA S.A. s/ despido", 14-9-2004, Fallos 327:3677 (piso del 67 % frente al tope).
const VIZZOTI = 'https://sjservicios.csjn.gov.ar/sj/tomosFallos.do?method=iniciar';

// Bases imponibles máximas publicadas por ARCA (Declaración en línea, "Nuevos topes previsionales") con la resolución
// ANSES de cada mes (art. 3 de cada resolución). Comprobadas en ARCA el 8-11-2026.
const ARCA_47_5 = 'https://www.afip.gob.ar/declaracionenlinea/actualizacion-versiones/version47-5-actualizacion.asp'; // nov-2025 a mar-2026
const ARCA_47_6 = 'https://www.afip.gob.ar/declaracionenlinea/actualizacion-versiones/version47-6.asp'; // abr-2026
const ARCA_47_6A = 'https://www.afip.gob.ar/declaracionenlinea/actualizacion-versiones/version47-6-actualizacion.asp'; // may-2026
const ARCA_47_7A = 'https://www.afip.gob.ar/declaracionenlinea/actualizacion-versiones/version47-7-actualizacion.asp'; // jun-2026
const ARCA_47_8A = 'https://www.afip.gob.ar/declaracionenlinea/actualizacion-versiones/version47-8-actualizacion.asp'; // jul a oct-2026
// Noviembre de 2026 (Res. ANSES 304/2026, B.O. 28-10-2026): ARCA aún no lo ha publicado y el Boletín Oficial no respondía.
// El valor sale de reproducciones del texto de la resolución y cuadra al céntimo con la movilidad del 1,93 % que la misma
// resolución fija sobre el valor oficial de octubre (4.769.631,49 × 1,0193 = 4.861.685,38). Queda en `pending`.
const BO = (yyyymmdd: string) => `https://www.boletinoficial.gob.ar/seccion/primera/${yyyymmdd}`;

const COMMON_SOURCES: Record<string, string> = {
  'ar.lct': LCT,
  'ar.ley27802': LEY_27802,
  'ar.ley25877': LEY_25877,
  'ar.ley24241': LEY_24241,
  'ar.ley19032': LEY_19032,
  'ar.ley23660': LEY_23660,
  'ar.lig': LIG,
  'ar.dec433': DEC_433,
  'ar.ley23041': LEY_23041,
  'ar.vizzoti': VIZZOTI,
  'ar.ley27742': LEY_27742,
  'ar.dec847': DEC_847,
};

const COMMON_VALUES: Record<string, string> = {
  aporteJubilacion: '11', // art. 11 Ley 24.241
  aporteInssjp: '3', // art. 8.d Ley 19.032
  aporteObraSocial: '3', // art. 16.b Ley 23.660
  floorPct: '67', // art. 245 LCT (Ley 27.802) y, antes, CSJN Vizzoti
};

const lastDay = (ym: string): string => {
  const [y, m] = ym.split('-').map(Number) as [number, number];
  const d = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${ym}-${String(d).padStart(2, '0')}`;
};

/** Un mes de parámetros. `open` = último mes publicado: sin `validTo`, se revisa al acabar el mes. */
function month(ym: string, sipaMaxBase: string, source: string, opts: { pending?: boolean; open?: boolean } = {}): ParamSet {
  const end = lastDay(ym);
  return {
    version: `AR-${ym.replace('-', '.')}`,
    validFrom: `${ym}-01`,
    ...(opts.open ? {} : { validTo: end }),
    nextReview: end,
    sources: { ...COMMON_SOURCES, 'ar.sipaMaxBase': source },
    values: { ...COMMON_VALUES, sipaMaxBase },
    ...(opts.pending ? { pending: ['ar.sipaMaxBase'] } : {}),
  };
}

export const AR_PARAMS: ParamSet[] = [
  month('2025-11', '3645898.00', ARCA_47_5), // Res. ANSES 338/2025
  month('2025-12', '3731212.01', ARCA_47_5), // Res. ANSES 359/2025
  month('2026-01', '3823372.95', ARCA_47_5), // Res. ANSES 381/2025
  month('2026-02', '3932339.08', ARCA_47_5), // Res. ANSES 21/2026
  month('2026-03', '4045590.45', ARCA_47_5), // Res. ANSES 38/2026 (B.O. 20-2-2026)
  month('2026-04', '4162912.57', ARCA_47_6), // Res. ANSES 74/2026 (B.O. 1-4-2026)
  month('2026-05', '4303619.01', ARCA_47_6A), // Res. ANSES 110/2026 (B.O. 4-5-2026)
  month('2026-06', '4414652.38', ARCA_47_7A), // Res. ANSES 139/2026 (B.O. 29-5-2026)
  month('2026-07', '4509567.41', ARCA_47_8A), // Res. ANSES 186/2026 (B.O. 30-6-2026)
  month('2026-08', '4594798.23', ARCA_47_8A), // Res. ANSES 232/2026 (B.O. 30-7-2026)
  month('2026-09', '4691748.47', ARCA_47_8A), // Res. ANSES 257/2026 (B.O. 1-9-2026), +2,11 %
  month('2026-10', '4769631.49', ARCA_47_8A), // Res. ANSES 284/2026 (B.O. 23-9-2026), +1,66 %
  month('2026-11', '4861685.38', BO('20261028'), { pending: true, open: true }), // Res. ANSES 304/2026 (B.O. 28-10-2026), +1,93 %
];
