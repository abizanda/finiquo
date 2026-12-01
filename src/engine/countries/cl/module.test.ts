/* Chile: ejemplos verificados a mano con el Código del Trabajo y pruebas de propiedades.
   Convenciones del cálculo de referencia:
   · Antigüedad como la cuenta la Dirección del Trabajo: el año (y el mes) se cumple en la misma fecha del año (o mes) siguiente.
   · Valor día = remuneración mensual / 30. Importes en pesos enteros.
   · UF por defecto: la del último día del mes anterior al término (SII). 31-10-2026 = 41.247,63 → 90 UF = 3.712.286,70.
   · AFP por defecto: Uno (10 % + 0,46 %). UTM de noviembre de 2026 = 72.440 (exento hasta 977.940 $). */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { compareWith, runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import * as D from '../../dates';
import { CL, holidays, serviceTime } from './module';
import { CL_I18N } from '@/i18n/countries/cl';
import { CL_CONTENT } from '@/content/CL';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'CL', type: 'necesidades', start: '2019-03-01', end: '2026-11-08', salary: '1500000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(CL, base(over));
const c = (r: Result, id: string) => r.concepts.find((x) => x.id === id)!;
const d = (r: Result, id: string) => r.deductions.find((x) => x.id === id);
const wk = (r: Result) => r.warnings.map((w) => w.key);

describe('Chile · necesidades de la empresa (art. 161 inc. 1)', () => {
  // 1-3-2019 → 8-11-2026: 7 años, 8 meses y 7 días → 8 años (la fracción de 8 meses supera los 6).
  // · Días trabajados: 1.500.000 × 8/30 = 400.000.
  // · Vacaciones: 15 × (8/12 + 7/360) = 10,2917 días hábiles desde el lunes 9-11; el 10.º hábil es el viernes 20 y la fracción pasa
  //   al lunes 23 → 4 inhábiles (14, 15, 21 y 22) → 14,29 días corridos × 50.000 = 714.500.
  // · Aviso previo (por defecto no se dio): 1.500.000. Años de servicio: 1.500.000 × 8 = 12.000.000.
  // · Bruto: 400.000 + 714.500 + 1.500.000 + 12.000.000 = 14.614.500.
  // · Cotizaciones sobre 400.000: AFP 10,46 % = 41.840; salud 7 % = 28.000; cesantía 0,6 % = 2.400. Tributable 327.760 < 13,5 UTM → impuesto 0.
  // · Descuento AFC estimado: 1,6 % × 1.500.000 × (92 + 7/30) meses = 2.213.600. Neto: 14.614.500 − 2.285.840 = 12.328.660.
  const r = run();
  it('antigüedad según la Dirección del Trabajo', () => expect(r.seniority).toEqual({ years: 7, months: 8, days: 7, totalDays: 2809 }));
  it('conceptos', () => {
    expect(c(r, 'cl.salary').amount).toBe('400000.00');
    expect(c(r, 'cl.feriadoProporcional').amount).toBe('714500.00');
    expect(c(r, 'cl.feriadoProporcional').formula?.vars).toMatchObject({ habiles: '10.29', inhabiles: 4, corridos: '14.29' });
    expect(c(r, 'cl.aviso').amount).toBe('1500000.00');
    expect(c(r, 'cl.ias').amount).toBe('12000000.00');
    expect(c(r, 'cl.ias').formula?.vars).toMatchObject({ years: 8, y: 7, m: 8, d: 7 });
    expect(c(r, 'cl.ias').tax).toBe('exempt');
    expect(c(r, 'cl.ias').cap).toBeUndefined();
    expect(r.gross).toBe('14614500.00');
  });
  it('deducciones y neto', () => {
    expect(d(r, 'cl.afp')!.amount).toBe('41840.00');
    expect(d(r, 'cl.salud')!.amount).toBe('28000.00');
    expect(d(r, 'cl.cesantia')!.amount).toBe('2400.00');
    expect(d(r, 'cl.impuesto')!.amount).toBe('0.00');
    expect(d(r, 'cl.afcOffset')!.amount).toBe('2213600.00');
    expect(r.deducted).toBe('2285840.00');
    expect(r.net).toBe('12328660.00');
    expect(wk(r)).toEqual(['w.cl.afcEstimate']);
    expect(r.params.version).toBe('CL-2026.2');
  });
  it('base de 90 UF y tope imponible: 5.000.000 $, 1-1-2016 → 30-11-2026', () => {
    // 10 años, 10 meses y 29 días → 11 años. Base 90 UF = 3.712.286,70 → años de servicio 11 × 3.712.286,70 = 40.835.153,70 → 40.835.154.
    // Aviso: 3.712.287. Vacaciones: 15 × (10/12 + 29/360) = 13,7083 hábiles desde el martes 1-12 (inhábiles 5, 6, 8 [festivo], 12, 13, 19 y 20)
    // → 20,71 corridos × 166.666,67 = 3.451.667. Mes completo: 5.000.000.
    // Topes imponibles: UF del 30-11-2026 (último día del mes de la remuneración, arts. 19 y 84 DL 3.500), aún no publicada →
    // se usa la del 31-10-2026 (41.247,63) y se avisa. AFP y salud sobre 90 × 41.247,63 = 3.712.286,70: 388.305 y 259.860.
    // Cesantía sobre 5.000.000 (tope 135,2 UF = 5.576.679,58): 30.000.
    // Impuesto: 5.000.000 − 678.165 = 4.321.835 × 13,5 % − 325.255,60 = 258.192.
    const r2 = run({ start: '2016-01-01', end: '2026-11-30', salary: '5000000' });
    const ias = c(r2, 'cl.ias');
    expect(ias.amount).toBe('40835154.00');
    expect(ias.cap).toEqual({ key: 'cap.cl.uf90', vars: { cap: '3712287.00', uf: '41247.63', ufCap: '90', years: 11 }, uncapped: '55000000.00' });
    expect(c(r2, 'cl.aviso').amount).toBe('3712287.00');
    expect(c(r2, 'cl.feriadoProporcional').amount).toBe('3451667.00');
    expect(d(r2, 'cl.afp')!.amount).toBe('388305.00');
    expect(d(r2, 'cl.afp')!.cap).toEqual({ key: 'cap.cl.topeAfp', vars: { tope: '90.0', amount: '3712287.00', date: '2026-10-31', uf: '41247.63' }, uncapped: '523000.00' });
    expect(r2.warnings).toContainEqual({ level: 'info', key: 'w.cl.ufTopeFallback', vars: { wanted: '2026-11-30', date: '2026-10-31', uf: '41247.63' } });
    expect(d(r2, 'cl.salud')!.amount).toBe('259860.00');
    expect(d(r2, 'cl.cesantia')!.amount).toBe('30000.00');
    expect(d(r2, 'cl.impuesto')!.amount).toBe('258192.00');
    expect(d(r2, 'cl.afcOffset')!.amount).toBe('10477333.00'); // 1,6 % × 5.000.000 × 130,97 meses
    expect(r2.gross).toBe('52999108.00');
    expect(r2.warnings).toContainEqual({ level: 'info', key: 'w.cl.ufDefault', vars: { date: '2026-10-31', uf: '41247.63' } });
  });
  it('tope de 11 años (330 días): 1-5-2010 → 30-6-2026', () => {
    // 16 años, 1 mes y 29 días → 16 años, limitados a 11 × 1.000.000. Sin cesantía del trabajador: pasó los 11 años (art. 9 Ley 19.728).
    // Descuento AFC: 1,6 % × 1.000.000 × 132 meses (máximo legal) = 2.112.000.
    const r3 = run({ start: '2010-05-01', end: '2026-06-30', salary: '1000000' });
    expect(c(r3, 'cl.ias').amount).toBe('11000000.00');
    expect(c(r3, 'cl.ias').cap).toMatchObject({ key: 'cap.cl.years', uncapped: '16000000.00' });
    expect(d(r3, 'cl.cesantia')).toBeUndefined();
    expect(d(r3, 'cl.afcOffset')!.amount).toBe('2112000.00');
    expect(r3.gross).toBe('13082000.00'); // 1.000.000 + 82.000 de vacaciones + 1.000.000 + 11.000.000
    expect(r3.net).toBe('10795400.00');
  });
  it('fracción justo por encima y justo en seis meses', () => {
    // 18-4-2024 → 19-10-2025: 1 año, 6 meses y 1 día → 2 años. 18-4-2024 → 18-10-2025: 1 año y 6 meses justos → 1 año.
    expect(c(run({ start: '2024-04-18', end: '2025-10-19', salary: '1000000' }), 'cl.ias').amount).toBe('2000000.00');
    expect(c(run({ start: '2024-04-18', end: '2025-10-18', salary: '1000000' }), 'cl.ias').amount).toBe('1000000.00');
  });
  it('menos de un año: sin años de servicio, pero con aviso previo y sin descuento AFC', () => {
    // 1-12-2025 → 30-11-2026 = 11 meses y 29 días (como el ejemplo de la DT del 1-4-2003 al 31-3-2004).
    const r4 = run({ start: '2025-12-01', end: '2026-11-30', salary: '1000000' });
    expect(c(r4, 'cl.ias').applies).toBe(false);
    expect(c(r4, 'cl.ias').reason).toEqual({ key: 'r.cl.iasUnderYear', vars: { months: 11, days: 29 } });
    expect(c(r4, 'cl.aviso').amount).toBe('1000000.00');
    expect(d(r4, 'cl.afcOffset')).toBeUndefined();
    // El año justo: 30-11-2025 → 30-11-2026.
    expect(c(run({ start: '2025-11-30', end: '2026-11-30', salary: '1000000' }), 'cl.ias').amount).toBe('1000000.00');
  });
  it('aviso dado con 30 días: no hay indemnización sustitutiva', () => {
    const r5 = run({ advanced: { clNoticeGiven: 'true' } });
    expect(c(r5, 'cl.aviso').applies).toBe(false);
    expect(c(r5, 'cl.aviso').reason?.key).toBe('r.cl.noticeGiven');
    expect(r5.gross).toBe('13114500.00');
  });
  it('despido declarado improcedente: recargo del 30 % y sin descuento del seguro de cesantía (Corte Suprema)', () => {
    const r6 = run({ advanced: { clCourt: 'unjustified' } });
    expect(c(r6, 'cl.recargo').amount).toBe('3600000.00'); // 30 % de 12.000.000
    expect(d(r6, 'cl.afcOffset')).toBeUndefined();
    expect(wk(r6)).toContain('w.cl.afcCourt');
    expect(r6.gross).toBe('18214500.00');
    expect(r6.net).toBe('18142260.00'); // 18.214.500 − 72.240 de cotizaciones
  });
  it('saldo AFC indicado por el usuario y límite de la imputación', () => {
    expect(d(run({ advanced: { clAfcBalance: '1000000' } }), 'cl.afcOffset')!.amount).toBe('1000000.00');
    const big = d(run({ advanced: { clAfcBalance: '50000000' } }), 'cl.afcOffset')!;
    expect(big.amount).toBe('12000000.00'); // no puede superar la indemnización por años de servicio
    expect(big.cap?.key).toBe('cap.cl.afcLimit');
  });
  it('otra AFP y salario anual (enlaces antiguos): anual / 12', () => {
    expect(d(run({ advanced: { clAfp: 'provida' } }), 'cl.afp')!.amount).toBe('45800.00'); // 11,45 % × 400.000
    expect(run({ salary: '18000000', salaryUnit: 'year' }).gross).toBe('14614500.00');
  });
  it('gratificación y asignaciones no imponibles: cuentan para la indemnización, no para las vacaciones ni las cotizaciones', () => {
    // 1.000.000 con 200.000 de gratificación y 100.000 de colación/movilización. 1-1-2023 → 30-11-2026 = 3 a 10 m 29 d → 4 años.
    // Vacaciones sobre 700.000: 20,71 corridos × 23.333,33 = 483.233. Cotizaciones sobre 900.000: 94.140 + 63.000 + 5.400.
    // AFC: 1,6 % × 900.000 × 46,97 meses = 676.320.
    const r7 = run({ start: '2023-01-01', end: '2026-11-30', salary: '1000000', advanced: { clGratificacion: '200000', clNoImponible: '100000' } });
    expect(c(r7, 'cl.ias').amount).toBe('4000000.00');
    expect(c(r7, 'cl.feriadoProporcional').amount).toBe('483233.00');
    expect(d(r7, 'cl.afp')!.amount).toBe('94140.00');
    expect(d(r7, 'cl.afcOffset')!.amount).toBe('676320.00');
    expect(r7.gross).toBe('6483233.00');
    expect(r7.net).toBe('5644373.00');
  });
});

describe('Chile · cotejo con ejemplos publicados por la Dirección del Trabajo', () => {
  it('feriado proporcional: 15-3-2021 → 17-11-2021 = 8 meses y 2 días → 10,08 hábiles + 4 inhábiles = 14,08 días corridos', () => {
    // https://www.dt.gob.cl/portal/1628/w3-article-60200.html (ejemplo literal de la DT). Con 900.000 $: 14,08 × 30.000 = 422.400.
    const r = run({ type: 'renuncia', start: '2021-03-15', end: '2021-11-17', salary: '900000' });
    expect(r.seniority).toMatchObject({ years: 0, months: 8, days: 2 });
    const f = c(r, 'cl.feriadoProporcional');
    expect(f.formula?.vars).toMatchObject({ habiles: '10.08', inhabiles: 4, corridos: '14.08' });
    expect(f.amount).toBe('422400.00');
    expect(wk(r)).toContain('w.paramsBefore'); // 2021 queda antes de la cobertura de parámetros (2025-)
  });
  it('dictamen 826/13: 3 meses que terminan en martes → 3,75 hábiles + sábado y domingo = 5,75 días', () => {
    // https://www.dt.gob.cl/legislacion/1624/w3-article-94453.html. 1-6-2026 → martes 1-9-2026.
    const f = c(run({ type: 'renuncia', start: '2026-06-01', end: '2026-09-01', salary: '900000' }), 'cl.feriadoProporcional');
    expect(f.formula?.vars).toMatchObject({ habiles: '3.75', inhabiles: 2, corridos: '5.75' });
    expect(f.amount).toBe('172500.00');
  });
  it('cómputo del año: contratado el 18-4-2017, despedido el 17-4-2018 no llega al año; el 19-10-2018 tiene dos meses', () => {
    // https://dt.gob.cl/portal/1628/w3-article-60590.html (los dos ejemplos de la DT y el del 1-4-2003 al 31-3-2004).
    expect(c(run({ start: '2017-04-18', end: '2018-04-17', salary: '1000000' }), 'cl.ias').applies).toBe(false);
    expect(c(run({ start: '2017-04-18', end: '2018-04-18', salary: '1000000' }), 'cl.ias').amount).toBe('1000000.00');
    expect(c(run({ start: '2017-04-18', end: '2018-10-18', salary: '1000000' }), 'cl.ias').amount).toBe('1000000.00');
    expect(c(run({ start: '2017-04-18', end: '2018-10-19', salary: '1000000' }), 'cl.ias').amount).toBe('2000000.00');
    expect(c(run({ start: '2003-04-01', end: '2004-03-31', salary: '1000000' }), 'cl.ias').applies).toBe(false);
  });
  it('obra o faena: tramos de la Ley 21.122 según el Ord. 954/9 de la DT', () => {
    // Contrato del 10-5-2021 al 30-9-2025: 4 años, 4 meses y 20 días → 53 meses (20 días > 15).
    // Meses que empiezan en mayo y junio de 2021: 1,5 días; de julio a diciembre de 2021: 2 días; desde 2022: 2,5 días.
    // 2 × 1,5 + 6 × 2 + 45 × 2,5 = 127,5 días × 40.000 = 5.100.000.
    const r = run({ type: 'conclusion', start: '2021-05-10', end: '2025-09-30', salary: '1200000' });
    const o = c(r, 'cl.obra');
    expect(o.formula).toEqual({ key: 'f.cl.obraTramos', vars: { m1: 0, m2: 2, m3: 6, m4: 45, months: 53, days: '127.5', daily: '40000.00' } });
    expect(o.amount).toBe('5100000.00');
    // Descuento AFC al 2,8 % (plazo fijo u obra): 33.600 × 52,67 meses = 1.769.600. Impuesto de septiembre de 2025 (UTM 69.265):
    // 990.120 − 935.077,50 = 55.042,50 × 4 % = 2.202. Comisión de Uno en septiembre de 2025: 0,49 %.
    expect(d(r, 'cl.afcOffset')!.amount).toBe('1769600.00');
    expect(d(r, 'cl.impuesto')!.amount).toBe('2202.00');
    expect(d(r, 'cl.afp')!.amount).toBe('125880.00');
    expect(d(r, 'cl.cesantia')).toBeUndefined(); // el trabajador de obra no cotiza al seguro de cesantía
    expect(r.params.version).toBe('CL-2025.2');
    expect(r.net).toBe('4631518.00');
  });
});

describe('Chile · auditoría: casos recalculados a mano (concepto a concepto)', () => {
  const amounts = (r: Result) => Object.fromEntries([...r.concepts.filter((x) => x.applies), ...r.deductions].map((x) => [x.id.slice(3), x.amount]));
  it('salario sobre 90 UF con mes completo: topes imponibles con la UF del último día del mes de término', () => {
    // Desahucio sin aviso, 1-7-2018 → 31-7-2026: 8 años y 30 días → 8 años. 6.500.000 $, de los que 200.000 son colación y movilización.
    // · Base del art. 172: 90 UF del 30-6-2026 (40.820,31) = 3.673.827,90 → aviso 3.673.828; años de servicio 8 × = 29.390.623.
    // · Vacaciones: 15 × 30/360 = 1,25 hábiles desde el sábado 1-8 (inhábiles 1 y 2) → 3,25 × 6.300.000/30 = 682.500. Mes completo: 6.500.000.
    // · Bruto: 6.500.000 + 682.500 + 3.673.828 + 29.390.623 = 40.246.951.
    // · Topes con la UF del 31-7-2026 (40.844,79), porque las cotizaciones de julio se pagan en agosto (arts. 19 y 84 DL 3.500, art. 6
    //   Ley 19.728): AFP y salud sobre 90 UF = 3.676.031,10 → 10,46 % = 384.513 y 7 % = 257.322; cesantía sobre 135,2 UF = 5.522.215,61
    //   → 0,6 % = 33.133. (Antes de la corrección se usaba la UF del 30-6: 384.282, 257.168 y 33.113.)
    // · Impuesto (UTM de julio 71.649): 6.300.000 − 674.968 = 5.625.032 → 47.288,34 + 114.638,40 + 193.452,30 + 140.208,46 = 495.587,50 → 495.588.
    // · AFC estimado: 1,6 % × 5.518.905,91 (135,2 UF del 30-6) × 97 meses = 8.565.342. Neto: 40.246.951 − 9.735.898 = 30.511.053.
    const r = run({ type: 'desahucio', start: '2018-07-01', end: '2026-07-31', salary: '6500000', advanced: { clNoImponible: '200000' } });
    expect(amounts(r)).toEqual({
      salary: '6500000.00', feriadoProporcional: '682500.00', aviso: '3673828.00', ias: '29390623.00',
      afp: '384513.00', salud: '257322.00', cesantia: '33133.00', impuesto: '495588.00', afcOffset: '8565342.00',
    });
    expect(d(r, 'cl.afp')!.cap?.vars).toEqual({ tope: '90.0', amount: '3676031.00', date: '2026-07-31', uf: '40844.79' });
    expect(d(r, 'cl.cesantia')!.cap?.vars).toMatchObject({ tope: '135.2', amount: '5522216.00', date: '2026-07-31' });
    expect(r.gross).toBe('40246951.00');
    expect(r.net).toBe('30511053.00');
    expect(wk(r)).toEqual(['w.cl.afcEstimate', 'w.cl.ufDefault', 'w.cl.desahucioScope']); // UF publicada: sin aviso de UF de topes
  });
  it('vacaciones que cruzan Fiestas Patrias y dos fines de semana', () => {
    // Renuncia, 10-12-2025 → miércoles 16-9-2026, 1.000.000 $: 9 meses y 6 días → 15 × (9/12 + 6/360) = 11,5 hábiles desde el jueves 17-9.
    // Hábiles: 17, 21-25, 28-30 de septiembre, 1 y 2 de octubre (11) y la fracción el lunes 5-10. Inhábiles intermedios: 18 y 19
    // (festivos), 20, 26, 27, 3 y 4 → 7 → 18,5 corridos × 33.333,33 = 616.667. 16 días trabajados: 533.333.
    // AFP 10,46 % = 55.787; salud 37.333; cesantía 3.200; impuesto 0. Bruto 1.150.000; neto 1.053.680.
    const r = run({ type: 'renuncia', start: '2025-12-10', end: '2026-09-16', salary: '1000000' });
    expect(c(r, 'cl.feriadoProporcional').formula?.vars).toMatchObject({ habiles: '11.50', inhabiles: 7, corridos: '18.50' });
    expect(amounts(r)).toEqual({ salary: '533333.00', feriadoProporcional: '616667.00', afp: '55787.00', salud: '37333.00', cesantia: '3200.00', impuesto: '0.00' });
    expect(r.net).toBe('1053680.00');
  });
  it('14 años de servicio: tope de 11 años, sin cesantía del trabajador y descuento AFC de 132 meses', () => {
    // Necesidades, 10-4-2012 → viernes 25-9-2026, 2.000.000 $: 14 años, 5 meses y 15 días → 14, limitados a 11 → 22.000.000. Aviso 2.000.000.
    // 25 días: 1.666.667. Vacaciones: 15 × (5/12 + 15/360) = 6,875 hábiles desde el sábado 26-9 (inhábiles 26, 27, 3 y 4) → 10,88 × 66.666,67 = 725.333.
    // AFP 174.333 y salud 116.667 (sin cesantía: más de 132 meses). Impuesto (UTM de septiembre 71.721): 1.375.667 − 968.233,50 = 407.433,50 × 4 % = 16.297.
    // AFC: 1,6 % × 2.000.000 × 132 = 4.224.000. Bruto 26.392.000; neto 21.860.703.
    const r = run({ start: '2012-04-10', end: '2026-09-25', salary: '2000000' });
    expect(amounts(r)).toEqual({
      salary: '1666667.00', feriadoProporcional: '725333.00', aviso: '2000000.00', ias: '22000000.00',
      afp: '174333.00', salud: '116667.00', impuesto: '16297.00', afcOffset: '4224000.00',
    });
    expect(r.net).toBe('21860703.00');
  });
  it('menos de un año y fracción de seis meses y un día (parámetros de 2025)', () => {
    // 12-1-2026 → martes 20-10-2026, 900.000 $: 9 meses y 8 días → sin años de servicio; aviso 900.000; 20 días: 600.000.
    // Vacaciones: 11,5833 hábiles desde el miércoles 21-10; inhábiles 24, 25, 31 (sábado y festivo) y 1-11 → 15,58 × 30.000 = 467.400.
    // Cotizaciones 62.760 + 42.000 + 3.600. Bruto 1.967.400; neto 1.859.040.
    const r1 = run({ start: '2026-01-12', end: '2026-10-20', salary: '900000' });
    expect(amounts(r1)).toEqual({ salary: '600000.00', feriadoProporcional: '467400.00', aviso: '900000.00', afp: '62760.00', salud: '42000.00', cesantia: '3600.00', impuesto: '0.00' });
    expect(r1.net).toBe('1859040.00');
    // 20-5-2024 → viernes 21-11-2025, 1.200.000 $: 1 año, 6 meses y 1 día → 2 años = 2.400.000; aviso 1.200.000; 21 días: 840.000.
    // Vacaciones: 15 × (6/12 + 1/360) = 7,5417 desde el sábado 22-11 (inhábiles 22, 23, 29 y 30) → 11,54 × 40.000 = 461.600.
    // AFP con Uno al 0,46 % (desde el 1-10-2025): 87.864; salud 58.800; cesantía 5.040. AFC: 19.200 × 18,0333 = 346.240. Neto 4.403.656.
    const r2 = run({ start: '2024-05-20', end: '2025-11-21', salary: '1200000' });
    expect(amounts(r2)).toEqual({
      salary: '840000.00', feriadoProporcional: '461600.00', aviso: '1200000.00', ias: '2400000.00',
      afp: '87864.00', salud: '58800.00', cesantia: '5040.00', impuesto: '0.00', afcOffset: '346240.00',
    });
    expect(r2.net).toBe('4403656.00');
    expect(r2.params.version).toBe('CL-2025.3');
    expect(r2.params.pending ?? []).toEqual([]); // comisiones de 2025 confirmadas con las fichas de la SP de 2024 y 2026
  });
  it('obra o faena, plazo fijo, art. 160 y mutuo acuerdo', () => {
    // Obra, 3-4-2023 → lunes 19-10-2026, 1.100.000 $: 3 años, 6 meses y 16 días → 43 meses × 2,5 = 107,5 días × 36.666,67 = 3.941.667.
    // 19 días: 696.667. Vacaciones: 8,1667 desde el martes 20-10 (inhábiles 24 y 25) → 10,17 × 36.666,67 = 372.900.
    // AFP 72.871, salud 48.767, sin cesantía. AFC 2,8 % × 1.100.000 × 42,5333 = 1.310.027. Neto 3.579.569.
    const ro = run({ type: 'conclusion', start: '2023-04-03', end: '2026-10-19', salary: '1100000' });
    expect(amounts(ro)).toEqual({ salary: '696667.00', feriadoProporcional: '372900.00', obra: '3941667.00', afp: '72871.00', salud: '48767.00', impuesto: '0.00', afcOffset: '1310027.00' });
    expect(ro.net).toBe('3579569.00');
    // Plazo fijo, 1-2-2026 → 31-7-2026, 800.000 $: 5 meses y 30 días → 7,5 hábiles desde el sábado 1-8 (inhábiles 1, 2, 8 y 9)
    // → 11,5 × 26.666,67 = 306.667. AFP 83.680, salud 56.000. Neto 966.987.
    const rv = run({ type: 'vencimiento', start: '2026-02-01', end: '2026-07-31', salary: '800000' });
    expect(amounts(rv)).toEqual({ salary: '800000.00', feriadoProporcional: '306667.00', afp: '83680.00', salud: '56000.00', impuesto: '0.00' });
    expect(rv.net).toBe('966987.00');
    // Art. 160, 1-3-2020 → jueves 15-10-2026, 1.800.000 $: 15 días = 900.000; 7 meses y 14 días → 9,3333 hábiles desde el viernes 16-10
    // (inhábiles 17, 18, 24 y 25) → 13,33 × 60.000 = 799.800. Neto 1.699.800 − 162.540 = 1.537.260.
    const rc = run({ type: 'caducidad', start: '2020-03-01', end: '2026-10-15', salary: '1800000' });
    expect(amounts(rc)).toEqual({ salary: '900000.00', feriadoProporcional: '799800.00', afp: '94140.00', salud: '63000.00', cesantia: '5400.00', impuesto: '0.00' });
    expect(rc.net).toBe('1537260.00');
    // Mutuo acuerdo, 29-2-2024 → viernes 6-11-2026, 1.300.000 $: 6 días = 260.000; 8 meses y 8 días → 10,3333 hábiles desde el sábado 7-11
    // (inhábiles 7, 8, 14, 15, 21 y 22) → 16,33 × 43.333,33 = 707.633. Neto 920.677.
    const rm = run({ type: 'mutuo', start: '2024-02-29', end: '2026-11-06', salary: '1300000' });
    expect(amounts(rm)).toEqual({ salary: '260000.00', feriadoProporcional: '707633.00', afp: '27196.00', salud: '18200.00', cesantia: '1560.00', impuesto: '0.00' });
    expect(rm.net).toBe('920677.00');
  });
});

describe('Chile · desahucio del empleador (art. 161 inc. 2)', () => {
  it('con aviso dado y más de 11 años', () => {
    // 1-5-2010 → 30-6-2026: 11 años de indemnización; sin aviso sustitutivo; vacaciones 2,4583 hábiles (1 mes y 29 días) desde el
    // miércoles 1-7 → 2,46 corridos × 33.333,33 = 82.000. Neto: 12.082.000 − (104.600 + 70.000 + 2.112.000) = 9.795.400.
    const r = run({ type: 'desahucio', start: '2010-05-01', end: '2026-06-30', salary: '1000000', advanced: { clNoticeGiven: 'true' } });
    expect(c(r, 'cl.aviso').applies).toBe(false);
    expect(c(r, 'cl.ias').amount).toBe('11000000.00');
    expect(c(r, 'cl.feriadoProporcional').amount).toBe('82000.00');
    expect(r.gross).toBe('12082000.00');
    expect(r.net).toBe('9795400.00');
    expect(wk(r)).toContain('w.cl.desahucioScope');
  });
  it('sin aviso y con base de 90 UF de abril de 2026', () => {
    // 15-1-2020 → 15-5-2026: 6 años y 4 meses → 6 años. UF 30-4-2026 = 40.120,20 → 90 UF = 3.610.818.
    // Años de servicio 6 × 3.610.818 = 21.664.908; aviso 3.610.818; 15 días de mayo: 3.000.000.
    // Vacaciones: 4 meses = 5 hábiles desde el sábado 16-5 (inhábiles 16, 17, 21 [Glorias Navales], 23 y 24) → 10 días × 200.000 = 2.000.000.
    // Impuesto (UTM de mayo 70.588): 3.000.000 − 541.800 = 2.458.200 → 1.164.702 × 4 % + 340.560 × 8 % = 73.833.
    // AFC: 1,6 % × 5.424.251,04 (tope de 135,2 UF) × 76 meses = 6.595.889.
    const r = run({ type: 'desahucio', start: '2020-01-15', end: '2026-05-15', salary: '6000000' });
    expect(c(r, 'cl.ias').amount).toBe('21664908.00');
    expect(c(r, 'cl.aviso').amount).toBe('3610818.00');
    expect(c(r, 'cl.aviso').cap?.key).toBe('cap.cl.uf90');
    expect(c(r, 'cl.feriadoProporcional').formula?.vars).toMatchObject({ habiles: '5.00', inhabiles: 5, corridos: '10.00' });
    expect(d(r, 'cl.impuesto')!.amount).toBe('73833.00');
    expect(d(r, 'cl.afcOffset')!.amount).toBe('6595889.00');
    expect(r.gross).toBe('30275726.00');
    expect(r.net).toBe('23064204.00');
  });
  it('menos de un año: solo aviso previo; 10 días hábiles exactos no arrastran el fin de semana siguiente', () => {
    // 1-3-2026 → 31-10-2026 = 7 meses y 30 días → 15 × 240 / 360 = 10 hábiles justos desde el domingo 1-11 (festivo):
    // inhábiles 1, 7 y 8 de noviembre → 13 días × 30.000 = 390.000.
    const r = run({ type: 'desahucio', start: '2026-03-01', end: '2026-10-31', salary: '900000' });
    expect(c(r, 'cl.ias').applies).toBe(false);
    expect(c(r, 'cl.aviso').amount).toBe('900000.00');
    expect(c(r, 'cl.feriadoProporcional').formula?.vars).toMatchObject({ habiles: '10.00', inhabiles: 3, corridos: '13.00' });
    expect(c(r, 'cl.feriadoProporcional').amount).toBe('390000.00');
  });
});

describe('Chile · conclusión de la obra o faena (art. 159 N° 5 y 163 inc. 3)', () => {
  it('2,5 días por mes: 1-2-2023 → 20-8-2026', () => {
    // 3 años, 6 meses y 19 días → 43 meses × 2,5 = 107,5 días × 40.000 = 4.300.000. AFC: 2,8 % × 1.200.000 × 42,63 = 1.432.480.
    const r = run({ type: 'conclusion', start: '2023-02-01', end: '2026-08-20', salary: '1200000' });
    expect(c(r, 'cl.obra').amount).toBe('4300000.00');
    expect(c(r, 'cl.obra').formula?.key).toBe('f.cl.obra');
    expect(c(r, 'cl.ias').reason?.key).toBe('r.cl.iasConclusion');
    expect(d(r, 'cl.afcOffset')!.amount).toBe('1432480.00');
    expect(r.gross).toBe('5591600.00'); // 800.000 (20 días) + 491.600 (12,29 días) + 4.300.000
  });
  it('fracción de 15 días no cuenta; de 16, sí', () => {
    // 1-3-2025 → 16-3-2026 = 12 meses y 15 días → 12 × 2,5 = 30 días; → 17-3-2026 = 12 meses y 16 días → 13 × 2,5 = 32,5 días.
    expect(c(run({ type: 'conclusion', start: '2025-03-01', end: '2026-03-16', salary: '900000' }), 'cl.obra').amount).toBe('900000.00');
    expect(c(run({ type: 'conclusion', start: '2025-03-01', end: '2026-03-17', salary: '900000' }), 'cl.obra').amount).toBe('975000.00');
  });
  it('base de 90 UF: 10-1-2024 → 10-7-2026 con 5.000.000 $', () => {
    // 30 meses × 2,5 = 75 días. UF 30-6-2026 = 40.820,31 → 90 UF = 3.673.827,90 → 122.460,93 al día → 9.184.570.
    const o = c(run({ type: 'conclusion', start: '2024-01-10', end: '2026-07-10', salary: '5000000' }), 'cl.obra');
    expect(o.amount).toBe('9184570.00');
    expect(o.cap).toMatchObject({ key: 'cap.cl.uf90', uncapped: '12500000.00' });
  });
  it('menos de un mes y contratos anteriores a 2019: sin indemnización', () => {
    expect(c(run({ type: 'conclusion', start: '2026-10-15', end: '2026-11-10' }), 'cl.obra').reason?.key).toBe('r.cl.obraUnderMonth');
    expect(c(run({ type: 'conclusion', start: '2018-06-01', end: '2026-06-30' }), 'cl.obra').reason?.key).toBe('r.cl.obraPre2019');
  });
  it('con demanda por despido injustificado: aviso + años de servicio + 50 %, sin la de obra (incompatibles)', () => {
    // 1-3-2022 → 31-3-2026 = 4 años y 30 días → 4 años.
    const r = run({ type: 'conclusion', start: '2022-03-01', end: '2026-03-31', salary: '1000000', advanced: { clCourt: 'unjustified' } });
    expect(c(r, 'cl.obra').reason?.key).toBe('r.cl.obraCourt');
    expect(c(r, 'cl.aviso').amount).toBe('1000000.00');
    expect(c(r, 'cl.ias').amount).toBe('4000000.00');
    expect(c(r, 'cl.recargo').amount).toBe('2000000.00');
    expect(d(r, 'cl.afcOffset')).toBeUndefined();
  });
});

describe('Chile · tipos sin indemnización legal', () => {
  it('despido por art. 160: solo finiquito; con sentencia, 80 % o 100 %', () => {
    // 15-1-2018 → 20-3-2026: 8 años, 2 meses y 5 días → 8 años.
    const r = run({ type: 'caducidad', start: '2018-01-15', end: '2026-03-20', salary: '2000000' });
    expect(c(r, 'cl.ias').reason?.key).toBe('r.cl.iasCaducidad');
    expect(c(r, 'cl.aviso').applies).toBe(false);
    expect(r.gross).toBe('1647333.00'); // 20 días: 1.333.333 + vacaciones 4,71 días × 66.666,67 = 314.000
    expect(wk(r)).toContain('w.cl.caducidad');
    const r80 = run({ type: 'caducidad', start: '2018-01-15', end: '2026-03-20', salary: '2000000', advanced: { clCourt: 'unjustified' } });
    expect(c(r80, 'cl.recargo').amount).toBe('12800000.00');
    const r100 = run({ type: 'caducidad', start: '2018-01-15', end: '2026-03-20', salary: '2000000', advanced: { clCourt: 'noPlausible' } });
    expect(c(r100, 'cl.aviso').amount).toBe('2000000.00');
    expect(c(r100, 'cl.ias').amount).toBe('16000000.00');
    expect(c(r100, 'cl.recargo').amount).toBe('16000000.00');
    expect(r100.gross).toBe('35647333.00');
  });
  it('vencimiento del plazo: sin indemnización ni cesantía del trabajador; con sentencia, 50 %', () => {
    const r = run({ type: 'vencimiento', start: '2025-03-01', end: '2026-02-28', salary: '800000' });
    expect(c(r, 'cl.ias').reason?.key).toBe('r.cl.iasVencimiento');
    expect(d(r, 'cl.cesantia')).toBeUndefined();
    expect(wk(r)).toContain('w.cl.vencimiento');
    // 1-3-2024 → 28-2-2026 = 1 año, 11 meses y 27 días → 2 años. Vacaciones: 14,875 hábiles desde el domingo 1-3 → 19,88 días.
    const rc = run({ type: 'vencimiento', start: '2024-03-01', end: '2026-02-28', salary: '800000', advanced: { clCourt: 'unjustified' } });
    expect(c(rc, 'cl.ias').amount).toBe('1600000.00');
    expect(c(rc, 'cl.recargo').amount).toBe('800000.00');
    expect(c(rc, 'cl.aviso').amount).toBe('800000.00');
    expect(c(rc, 'cl.feriadoProporcional').amount).toBe('530133.00');
    expect(rc.gross).toBe('4530133.00');
  });
  it('renuncia: solo días trabajados y vacaciones', () => {
    const r = run({ type: 'renuncia', start: '2025-09-03', end: '2026-06-03', salary: '900000' });
    expect(c(r, 'cl.ias').reason?.key).toBe('r.cl.iasRenuncia');
    // 9 meses → 11,25 hábiles desde el jueves 4-6 → 15,25 días × 30.000 = 457.500; incluye el 7 de junio (festivo regional de Arica).
    expect(c(r, 'cl.feriadoProporcional').amount).toBe('457500.00');
    expect(r.gross).toBe('547500.00');
    expect(wk(r)).toEqual(['w.cl.feriadoRegional', 'w.cl.renuncia']);
  });
  it('mutuo acuerdo: sin indemnización legal', () => {
    // 1-7-2022 → 31-7-2026 = 4 años y 30 días → 1,25 hábiles desde el sábado 1-8 → 3,25 días × 36.666,67 = 119.167.
    const r = run({ type: 'mutuo', start: '2022-07-01', end: '2026-07-31', salary: '1100000' });
    expect(c(r, 'cl.ias').reason?.key).toBe('r.cl.iasMutuo');
    expect(c(r, 'cl.feriadoProporcional').amount).toBe('119167.00');
    expect(r.gross).toBe('1219167.00');
    expect(wk(r)).toContain('w.cl.mutuo');
  });
});

describe('Chile · casos límite', () => {
  it('contrato anterior al 14-8-1981: sin tope de 11 años, sin seguro de cesantía; feriado pendiente y 20 días al año', () => {
    // 1-3-1980 → 30-11-2026: 46 años, 8 meses y 29 días → 47 años × 3.000.000 = 141.000.000.
    // 15 hábiles pendientes desde el martes 1-12 → 22 días corridos; proporcionales 20 × (8/12 + 29/360) = 14,94 → 22,94 días.
    const r = run({ start: '1980-03-01', end: '2026-11-30', salary: '3000000', advanced: { clFeriadoPending: '15', clFeriadoDays: '20' } });
    expect(c(r, 'cl.ias').amount).toBe('141000000.00');
    expect(c(r, 'cl.ias').cap).toBeUndefined();
    expect(c(r, 'cl.feriadoPendiente').amount).toBe('2200000.00');
    expect(c(r, 'cl.feriadoProporcional').amount).toBe('2294000.00');
    expect(d(r, 'cl.cesantia')).toBeUndefined();
    expect(d(r, 'cl.afcOffset')).toBeUndefined();
    expect(wk(r)).toEqual(['w.cl.pre1981', 'w.cl.afcPre2002']);
  });
  it('año bisiesto: del 29-2-2024 al 28-2-2025 es un año (art. 48 del Código Civil)', () => {
    expect(serviceTime('2024-02-29', '2025-02-28')).toEqual({ months: 12, days: 0 });
    const r = run({ start: '2024-02-29', end: '2025-02-28', salary: '1000000' });
    expect(c(r, 'cl.ias').amount).toBe('1000000.00');
    expect(c(r, 'cl.feriadoProporcional').reason?.key).toBe('r.cl.feriadoNone');
    expect(c(r, 'cl.salary').amount).toBe('1000000.00'); // febrero completo = 30 días
    expect(c(run({ start: '2024-02-29', end: '2025-02-27', salary: '1000000' }), 'cl.ias').applies).toBe(false);
  });
  it('fin de mes y un solo día', () => {
    expect(c(run({ end: '2026-10-31' }), 'cl.salary').amount).toBe('1500000.00');
    const one = run({ start: '2026-11-04', end: '2026-11-04' });
    expect(one.seniority).toEqual({ years: 0, months: 0, days: 0, totalDays: 0 });
    expect(c(one, 'cl.salary').amount).toBe('50000.00');
  });
  it('sin UF ni UTM publicadas para la fecha: se usan las últimas y se avisa', () => {
    const r = run({ start: '2026-01-01', end: '2027-01-15', salary: '5000000' });
    expect(wk(r)).toEqual(expect.arrayContaining(['w.paramsReview', 'w.cl.utmFallback', 'w.cl.ufFallback']));
    expect(d(r, 'cl.impuesto')!.formula?.vars.month).toBe('2026-12');
    // Con la UF indicada por el usuario no hay aviso de UF y el tope cambia.
    const r2 = run({ start: '2026-01-01', end: '2027-01-15', salary: '5000000', advanced: { clUf: '41500' } });
    expect(wk(r2)).not.toContain('w.cl.ufFallback');
    expect(c(r2, 'cl.aviso').amount).toBe('3735000.00'); // 90 × 41.500
  });
  it('tope imponible del seguro de cesantía con sueldos altos; mes incompleto por encima del tope', () => {
    // 7.000.000 en noviembre de 2026: cesantía sobre 135,2 UF = 5.576.679,58 → 33.460 (UF del 30-11-2026 sin publicar: se usa la del 31-10).
    const r = run({ start: '2020-01-01', end: '2026-11-30', salary: '7000000' });
    expect(d(r, 'cl.cesantia')!.amount).toBe('33460.00');
    expect(d(r, 'cl.cesantia')!.cap?.key).toBe('cap.cl.topeCes');
    expect(wk(r)).toContain('w.cl.ufTopeFallback');
    expect(wk(r)).not.toContain('w.cl.topePartialMonth');
    // 15 días de noviembre con 7.000.000: 3.500.000 < tope de 3.712.286,70, sin prorratear el tope → AFP sobre 3.500.000.
    const half = run({ start: '2020-01-01', end: '2026-11-15', salary: '7000000' });
    expect(d(half, 'cl.afp')!.amount).toBe('366100.00'); // 10,46 % × 3.500.000
    expect(wk(half)).toContain('w.cl.topePartialMonth');
  });
  it('validación de opciones avanzadas', () => {
    expect(validateWith(CL, base({ advanced: { clUf: '5' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(CL, base({ advanced: { clCourt: 'quizas' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(CL, base({ advanced: { clFeriadoDays: '10' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(CL, base({ salary: '200000000' })).errors.map((e) => e.key)).toContain('e.salaryImplausible');
    expect(validateWith(CL, base()).ok).toBe(true);
  });
  it('comparador: un total por tipo y diferencia respecto al elegido', () => {
    const cmp = compareWith(CL, base());
    expect(cmp.map((x) => x.type)).toEqual(['necesidades', 'desahucio', 'conclusion', 'caducidad', 'vencimiento', 'renuncia', 'mutuo']);
    expect(cmp[0]!.diff).toBe('0.00');
    expect(Number(cmp.find((x) => x.type === 'renuncia')!.diff)).toBeLessThan(0);
  });
});

describe('Chile · festivos nacionales usados para convertir el feriado en días corridos', () => {
  const list = (y: number) => [...holidays(y)].sort((a, b) => a - b).map((n) => D.fromDayNumber(n));
  it('2026 (Ley 2.977, 19.668, 20.148, 20.299, 21.357 y Código del Trabajo)', () => {
    expect(list(2026)).toEqual([
      '2026-01-01', '2026-04-03', '2026-04-04', '2026-05-01', '2026-05-21', '2026-06-21', '2026-06-29', '2026-07-16', '2026-08-15',
      '2026-09-18', '2026-09-19', '2026-10-12', '2026-10-31', '2026-11-01', '2026-12-08', '2026-12-25',
    ]);
  });
  it('traslados: 29-6 y 12-10 al lunes, 31-10 al viernes, 17-9 y 20-9 según el día de la semana, 2-1 si el 1-1 es domingo', () => {
    expect(list(2027)).toEqual(expect.arrayContaining(['2027-06-28', '2027-09-17', '2027-10-11'])); // 18-9-2027 es sábado (Ley 20.983)
    expect(list(2023)).toEqual(expect.arrayContaining(['2023-01-02', '2023-06-26', '2023-10-09', '2023-10-27']));
    expect(list(2018)).toEqual(expect.arrayContaining(['2018-07-02', '2018-09-17', '2018-10-15', '2018-11-02']));
    expect(list(2024)).toEqual(expect.arrayContaining(['2024-06-20', '2024-09-20']));
    expect(list(2025)).toContain('2025-06-20');
  });
});

/* ---------- propiedades ---------- */
const TYPES = CL.terminationTypes.map((t) => t.id);
const MAX_DAY = D.dayNumber('2027-12-31');
const arbInput = fc.record({
  type: fc.constantFrom(...TYPES),
  start: fc.integer({ min: D.dayNumber('1975-01-01'), max: D.dayNumber('2026-12-31') }),
  len: fc.integer({ min: 0, max: 40 * 365 }),
  salary: fc.integer({ min: 1, max: 30000000 }),
  court: fc.constantFrom('none', 'unjustified', 'noPlausible'),
  notice: fc.constantFrom('true', 'false'),
  contract: fc.constantFrom('indefinite', 'fixed'),
  grat: fc.constantFrom('0', '150000'),
  noImp: fc.constantFrom('0', '80000'),
  pending: fc.constantFrom('0', '7.5', '15'),
  afp: fc.constantFrom('uno', 'modelo', 'provida'),
}).map((x) => {
  const start = D.fromDayNumber(x.start);
  const end = D.fromDayNumber(Math.min(x.start + x.len, MAX_DAY));
  // UF fija: la UF por defecto depende del mes de término y puede bajar levemente de un mes a otro.
  const advanced = { clCourt: x.court, clNoticeGiven: x.notice, clContract: x.contract, clGratificacion: x.grat, clNoImponible: x.noImp, clFeriadoPending: x.pending, clAfp: x.afp, clUf: '40000' };
  return base({ type: x.type, start, end, salary: String(x.salary), advanced });
});
const severanceTotal = (r: Result) => r.concepts.filter((x) => x.applies && x.category === 'severance').reduce((a, x) => a + Number(x.amount), 0);

describe('Chile · propiedades', () => {
  it('importes nunca negativos, bruto = suma de conceptos aplicados y neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(CL, input);
      for (const x of [...r.concepts, ...r.deductions]) expect(Number(x.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      expect(r.net).not.toBeNull();
      expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
      expect(Number(r.net)).toBeGreaterThanOrEqual(0);
    }), { numRuns: 300 });
  });
  it('las indemnizaciones no bajan si sube el salario o la antigüedad', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 1000000 }), fc.integer({ min: 1, max: 400 }), (input, more, days) => {
      const a = severanceTotal(runWith(CL, input));
      expect(severanceTotal(runWith(CL, { ...input, salary: String(Number(input.salary) + more) }))).toBeGreaterThanOrEqual(a);
      expect(severanceTotal(runWith(CL, { ...input, end: D.addDays(input.end, days) }))).toBeGreaterThanOrEqual(a);
    }), { numRuns: 200 });
  });
  it('topes: años de servicio ≤ 11 × 90 UF (salvo contratos anteriores al 14-8-1981) y descuento AFC ≤ indemnización', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(CL, input);
      const ias = Number(c(r, 'cl.ias').amount);
      if (input.start >= '1981-08-14') expect(ias).toBeLessThanOrEqual(11 * 90 * 40000 + 1);
      const afc = d(r, 'cl.afcOffset');
      if (afc) expect(Number(afc.amount)).toBeLessThanOrEqual(Math.max(ias, Number(r.concepts.find((x) => x.id === 'cl.obra')?.amount ?? 0)));
      // ≥ y no >: con sueldos apenas por encima del tope, ambos importes pueden coincidir al redondear a pesos.
      for (const x of r.concepts) if (x.cap) expect(Number(x.cap.uncapped)).toBeGreaterThanOrEqual(Number(x.amount));
    }), { numRuns: 300 });
  });
});

/* ---------- textos ---------- */
describe('Chile · textos', () => {
  const inputs: CalcInput[] = [
    base(),
    base({ start: '2016-01-01', end: '2026-11-30', salary: '5000000' }), // tope 90 UF, topes imponibles, aviso de UF
    base({ start: '2005-01-01', end: '2026-11-30', salary: '5000000' }), // 90 UF y 11 años
    base({ start: '2010-05-01', end: '2026-06-30', salary: '1000000' }), // 11 años
    base({ start: '2020-01-01', end: '2026-11-30', salary: '7000000' }), // tope del seguro de cesantía
    base({ start: '2025-12-01', end: '2026-11-30' }), // menos de un año
    base({ start: '2025-03-10', end: '2026-03-10' }), // sin feriado proporcional
    base({ start: '1980-03-01', end: '2026-11-30', advanced: { clFeriadoPending: '15' } }), // anterior a 1981, sin AFC, feriado pendiente
    base({ advanced: { clNoticeGiven: 'true', clAfcBalance: '50000000' } }), // aviso dado, saldo AFC propio limitado
    base({ advanced: { clCourt: 'noPlausible', clGratificacion: '1000000', clNoImponible: '900000' } }), // 100 % fuera del 160, partes > salario
    base({ start: '2026-01-01', end: '2027-01-15', salary: '5000000' }), // sin UF ni UTM publicadas; tope en mes incompleto
    base({ type: 'desahucio', start: '2020-01-15', end: '2026-05-15', salary: '6000000' }),
    base({ type: 'conclusion', start: '2021-05-10', end: '2025-09-30' }), // tramos
    base({ type: 'conclusion', start: '2023-02-01', end: '2026-08-20' }),
    base({ type: 'conclusion', start: '2026-10-15', end: '2026-11-10' }),
    base({ type: 'conclusion', start: '2018-06-01', end: '2026-06-30' }),
    base({ type: 'conclusion', start: '2022-03-01', end: '2026-03-31', advanced: { clCourt: 'unjustified' } }),
    base({ type: 'caducidad' }),
    base({ type: 'caducidad', start: '2026-03-01', end: '2026-08-31', advanced: { clCourt: 'unjustified' } }), // recargo sin años de servicio
    base({ type: 'vencimiento', start: '2025-03-01', end: '2026-02-28' }),
    base({ type: 'renuncia', start: '2025-09-03', end: '2026-06-03' }), // festivo regional
    base({ type: 'renuncia', start: '2021-03-15', end: '2021-11-17' }), // parámetros anteriores y pendientes
    base({ type: 'mutuo' }),
  ];
  it('no falta ningún texto en es ni en en', () => expect(missingI18n(CL, CL_I18N, inputs)).toEqual([]));
  it('es y en tienen las mismas claves', () => expect(flatKeys(CL_I18N.en).sort()).toEqual(flatKeys(CL_I18N.es).sort()));
  it('las chapas de los tipos caben en 45 caracteres', () => {
    for (const lang of ['es', 'en'] as const) for (const v of Object.values(CL_I18N[lang].typeChip!)) expect(v.length).toBeLessThanOrEqual(45);
  });
  it('contenido SEO en es y en con 3-4 secciones y 5-6 preguntas', () => {
    for (const lang of ['es', 'en'] as const) {
      const ct = CL_CONTENT[lang]!;
      expect(ct.sections.length).toBeGreaterThanOrEqual(3);
      expect(ct.sections.length).toBeLessThanOrEqual(4);
      expect(ct.faq.length).toBeGreaterThanOrEqual(5);
      expect(ct.faq.length).toBeLessThanOrEqual(6);
    }
  });
});
