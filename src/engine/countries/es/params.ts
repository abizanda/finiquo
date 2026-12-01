/* España: parámetros versionados por fecha. Cada valor lleva su fuente oficial.
   Importes y porcentajes como texto decimal. Cobertura continua desde el 1-1-2025.
   Auditado el 8-11-2026 contra el texto del BOE (Órdenes de cotización 2025 y 2026, reales decretos del SMI,
   LGSS y LIRPF consolidadas). */
import type { ParamSet } from '../../types';

const ET = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11430'; // Estatuto de los Trabajadores (RDL 2/2015)
const LIRPF = 'https://www.boe.es/buscar/act.php?id=BOE-A-2006-20764'; // Ley 35/2006 del IRPF, art. 7.e (límite de 180 000 €)
// LGSS (RDL 8/2015): art. 147.1 (base: pagas prorrateadas, vacaciones no disfrutadas con el tope del mes o meses afectados),
// art. 19 bis y DT 42.ª (cuota de solidaridad, reparto en la proporción de contingencias comunes), DT 43.ª (MEI por años).
const LGSS = 'https://www.boe.es/buscar/act.php?id=BOE-A-2015-11724';
// Resumen de bases y tipos de la TGSS (no es la norma): https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/36537/36538

export const ES_PARAMS: ParamSet[] = [
  {
    version: 'ES-2025.1',
    validFrom: '2025-01-01',
    validTo: '2025-12-31',
    nextReview: '2026-01-15',
    sources: {
      smi: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2025-2576', // Real Decreto 87/2025, de 11 de febrero (BOE 12-2-2025), arts. 1 y 3
      ss: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2025-3780', // Orden PJC/178/2025, de 25 de febrero (BOE 26-2-2025)
      lgss: LGSS,
      irpfExemptCap: LIRPF, // art. 7.e
      et: ET,
    },
    values: {
      smiMonthly: '1184', // RD 87/2025, art. 1: 39,47 €/día o 1184 €/mes (14 pagas)
      smiAnnual: '16576', // RD 87/2025, art. 3.1
      smiDaily: '39.47',
      ssCommon: '4.70', // Orden PJC/178/2025, art. 4.a: contingencias comunes 28,30 % (23,60 empresa + 4,70 trabajador)
      ssUnemploymentIndefinite: '1.55', // art. 33.2.a.1.º: 7,05 % (5,50 + 1,55)
      ssUnemploymentTemporary: '1.60', // art. 33.2.a.2.º: 8,30 % (6,70 + 1,60)
      ssTraining: '0.10', // art. 33.2.c: formación profesional 0,70 % (0,60 + 0,10)
      ssMei: '0.13', // art. 16 y DT 43.ª LGSS: MEI 0,80 % (0,67 + 0,13)
      ssMaxBaseMonthly: '4909.50', // art. 2.1 (tope máximo); art. 3: 163,65 €/día
      ssCommonTotal: '28.30', // contingencias comunes, empresa + trabajador (reparto de la cuota de solidaridad, art. 19 bis LGSS)
      // Cuota de solidaridad, tipo total por tramo sobre lo que supera la base máxima (DT 42.ª LGSS, fila 2025; art. 17.1 de la Orden).
      // Parte del trabajador según la Orden: 0,15 / 0,17 / 0,19 (= tipo × 4,70 / 28,30 redondeado a centésimas).
      ssSolidarity1: '0.92', // hasta +10 % de la base máxima
      ssSolidarity2: '1', // de +10 % a +50 %
      ssSolidarity3: '1.17', // más de +50 %
      irpfExemptCap: '180000', // art. 7.e LIRPF
    },
  },
  {
    version: 'ES-2026.1',
    validFrom: '2026-01-01',
    nextReview: '2027-01-15',
    sources: {
      smi: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-3815', // Real Decreto 126/2026, de 18 de febrero (BOE 19-2-2026), efectos desde el 1-1-2026
      ss: 'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-7296', // Orden PJC/297/2026, de 30 de marzo (BOE 31-3-2026), efectos desde el 1-1-2026
      lgss: LGSS,
      irpfExemptCap: LIRPF,
      et: ET,
    },
    values: {
      smiMonthly: '1221', // RD 126/2026, art. 1: 40,70 €/día o 1221 €/mes (14 pagas)
      smiAnnual: '17094', // RD 126/2026, art. 3.1
      smiDaily: '40.70',
      ssCommon: '4.70', // Orden PJC/297/2026, art. 4.a
      ssUnemploymentIndefinite: '1.55', // art. 33.2.a.1.º
      ssUnemploymentTemporary: '1.60', // art. 33.2.a.2.º
      ssTraining: '0.10', // art. 33.2.c
      ssMei: '0.15', // art. 16 de la Orden y DT 43.ª LGSS: MEI 0,90 % (0,75 + 0,15)
      ssMaxBaseMonthly: '5101.20', // art. 2.1 de la Orden (art. 3 del RDL 3/2026); art. 3: 170,04 €/día
      ssCommonTotal: '28.30',
      // DT 42.ª LGSS, fila 2026; art. 17.1 de la Orden: tramos 5101,21-5611,32 / 5611,33-7651,80 / más de 7651,80.
      // Parte del trabajador según la Orden: 0,19 / 0,21 / 0,24.
      ssSolidarity1: '1.15',
      ssSolidarity2: '1.25',
      ssSolidarity3: '1.46',
      irpfExemptCap: '180000',
    },
  },
];
