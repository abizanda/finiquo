/* Brasil: ejemplos verificados a mano con la CLT y las tablas oficiales de 2026, y pruebas de propiedades.
   Convenciones del módulo: día = salario / 30; aviso = 30 + 3 × años completos (máx. 90) proyectado desde el día siguiente
   a la salida; 13º por meses naturales con ≥ 15 días; férias por meses desde el aniversario con fracción ≥ 15 días.
   INSS 2026 (gov.br/inss): 7,5 % hasta 1621,00 · 9 % hasta 2902,84 · 12 % hasta 4354,27 · 14 % hasta 8475,55.
   IRRF 2026 (Receita Federal): exento hasta 2428,80; desconto simplificado 607,20; reducción de la Lei 15.270/2025. */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { runWith } from '../../run';
import { missingI18n, flatKeys, centsOfApplied } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { big } from '../../money';
import { BR, irrfOf, inssOf, monthsWith15, anniversary } from './module';
import { BR_PARAMS } from './params';
import { BR_I18N } from '@/i18n/countries/br';
import { BR_CONTENT } from '@/content/BR';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'BR', type: 'semJustaCausa', start: '2025-11-10', end: '2026-11-09', salary: '3000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(BR, base(over));
const c = (r: Result, id: string) => r.concepts.find((x) => x.id === id)!;
const d = (r: Result, id: string) => r.deductions.find((x) => x.id === id);
const amounts = (r: Result) => Object.fromEntries(r.concepts.map((x) => [x.id, x.amount]));
const hasW = (r: Result, key: string) => r.warnings.some((w) => w.key === key);
const V26 = BR_PARAMS.find((p) => p.version === 'BR-2026.1')!.values;

describe('Brasil · dispensa sem justa causa (arts. 477 y 487 CLT)', () => {
  it('1 año exacto: aviso de 33 días y la proyección suma un mes de 13º', () => {
    // 3000/mes, 10-11-2025 → 9-11-2026 (1 año justo). Aviso 30 + 3 × 1 = 33 días → 3300,00. Proyección hasta el 12-12-2026.
    // Saldo: 3000 × 9/30 = 900,00. 13º: ene-nov 2026 = 11 meses (noviembre llega a 30 días gracias al aviso) → 2750,00.
    // Férias vencidas (1 período, el usuario no las disfrutó; plazo de disfrute hasta 9-11-2027 → simple): 3000 × 4/3 = 4000,00.
    // Férias proporcionales: 10-11-2026 → 12-12-2026 = 1 mes 3 días → 1/12 → 250 + 1/3 = 333,33.
    // FGTS estimado: 8 % × 3000 × (0,7 nov-2025 + 11 meses + 2/12 de 13º de 2025 + 0 terços) = 2848,00;
    // depósitos de la rescisión 8 % × (900 + 3300 + 2750) = 556,00 → multa 40 % × 3404,00 = 1361,60.
    const r = run({ advanced: { brVacationDue: '1' } });
    expect(r.seniority).toEqual({ years: 1, months: 0, days: 0, totalDays: 365 });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '900.00', 'br.notice': '3300.00', 'br.thirteenth': '2750.00',
      'br.vacationDue': '4000.00', 'br.vacationProp': '333.33', 'br.fgtsFine': '1361.60',
    });
    expect(c(r, 'br.notice').formula?.vars).toMatchObject({ days: 33, years: 1 });
    expect(c(r, 'br.thirteenth').formula).toEqual({ key: 'f.br.thirteenthProj', vars: { salary: '3000.00', avos: 11, proj: 1, projDays: 33 } });
    expect(r.gross).toBe('12644.93');
    // INSS: 900 × 7,5 % = 67,50. 13º: 1621 × 7,5 % + 1129 × 9 % = 223,185 → 223,19. IRRF: base bajo 2428,80 → 0.
    expect(d(r, 'br.inss')!.amount).toBe('67.50');
    expect(d(r, 'br.inss13')!.amount).toBe('223.19');
    expect(d(r, 'br.irrf')!.amount).toBe('0.00');
    expect(d(r, 'br.irrf13')!.amount).toBe('0.00');
    expect(r.net).toBe('12354.24');
    expect(hasW(r, 'w.br.fgtsEstimated')).toBe(true);
    expect(r.params.version).toBe('BR-2026.1');
  });

  it('10 años exactos: aviso de 60 días, saldo del FGTS indicado e IRRF a cero por la Lei 15.270', () => {
    // 5000/mes, 1-4-2016 → 31-3-2026. Aviso 60 días → 10 000,00; proyección hasta el 30-5-2026.
    // Saldo: marzo completo = 5000,00. 13º: ene-may = 5 meses (abril y mayo por la proyección) → 2083,33.
    // Férias proporcionales: 1-4-2026 → 30-5-2026 = 1 mes 30 días → 2/12 → 833,33 + 1/3 = 1111,11.
    // Multa: 40 % × (50 000 + 8 % × (5000 + 10 000 + 2083,33) = 1366,67) = 40 % × 51 366,67 = 20 546,67.
    const r = run({ start: '2016-04-01', end: '2026-03-31', salary: '5000', advanced: { brFgtsBalance: '50000' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '5000.00', 'br.notice': '10000.00', 'br.thirteenth': '2083.33',
      'br.vacationDue': '0.00', 'br.vacationProp': '1111.11', 'br.fgtsFine': '20546.67',
    });
    expect(c(r, 'br.notice').formula?.vars).toMatchObject({ days: 60, years: 10 });
    expect(c(r, 'br.fgtsFine').formula?.vars).toMatchObject({ resc: '1366.67', base: '51366.67' });
    expect(r.gross).toBe('38741.11');
    // INSS sobre 5000: 121,575 + 115,3656 + 174,1716 + 90,4022 = 501,51. IRRF: 5000 − 607,20 = 4392,80 → 312,89 por la tabla,
    // reducción de hasta 312,89 para rendimientos hasta 5000 → 0 (ejemplo 3 de la Receita Federal).
    expect(d(r, 'br.inss')!.amount).toBe('501.51');
    expect(d(r, 'br.irrf')!.amount).toBe('0.00');
    expect(d(r, 'br.irrf')!.taxNote?.key).toBe('tax.br.irrfReduction');
    expect(d(r, 'br.inss13')!.amount).toBe('163.18'); // 121,575 + 462,33 × 9 %
    expect(r.net).toBe('38076.42');
    expect(hasW(r, 'w.br.fgtsEstimated')).toBe(false);
    expect(hasW(r, 'w.br.vacationAssumedTaken')).toBe(true);
  });

  it('22 años: aviso topado en 90 días, techo del INSS, faltas y férias en doble', () => {
    // 10 000/mes, 10-2-2004 → 20-8-2026 (22 años). 30 + 66 = 96 días → tope 90 → 30 000,00 (sin tope 32 000,00).
    // Proyección hasta el 18-11-2026. Saldo: 20 días = 6666,67. 13º: ene-oct + nov (18 días) = 11 → 9166,67.
    // Férias vencidas: 2 períodos; el de 10-2-2024 → 9-2-2025 pasó su plazo (9-2-2026) → doble: 10 000 × 4/3 × (1 + 2) = 40 000,00.
    // Férias proporcionales: 10-2-2026 → 18-11-2026 = 9 meses; 10 faltas → 24 días: 10 000 × 24/30 × 9/12 × 4/3 = 8000,00.
    // FGTS estimado: 8 % × 10 000 × (269,67 meses + 263/12 de 13º + 20/3 terços) = 238 600,00; rescisión 3666,67 → 40 % = 96 906,67.
    const r = run({ start: '2004-02-10', end: '2026-08-20', salary: '10000', advanced: { brVacationDue: '2', brAbsences: '10' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '6666.67', 'br.notice': '30000.00', 'br.thirteenth': '9166.67',
      'br.vacationDue': '40000.00', 'br.vacationProp': '8000.00', 'br.fgtsFine': '96906.67',
    });
    expect(c(r, 'br.notice').cap).toEqual({ key: 'cap.br.notice90', vars: { days: 96 }, uncapped: '32000.00' });
    expect(c(r, 'br.vacationDue').formula?.vars).toMatchObject({ simple: 1, double: 1 });
    expect(c(r, 'br.vacationProp').cap?.uncapped).toBe('10000.00');
    expect(c(r, 'br.fgtsFine').formula?.vars).toMatchObject({ est: '238600.00', resc: '3666.67', avos13: 263, enjoyed: 20 });
    expect(r.gross).toBe('190740.01');
    // INSS sobre 6666,67 = 734,85. IRRF: deducción legal (734,85 > 607,20) → base 5931,82 × 27,5 % − 908,73 = 722,52;
    // reducción 978,62 − 0,133145 × 6666,67 = 90,99 → 631,53.
    expect(d(r, 'br.inss')!.amount).toBe('734.85');
    expect(d(r, 'br.irrf')!.amount).toBe('631.53');
    expect(d(r, 'br.irrf')!.formula?.key).toBe('f.br.irrfLegal');
    // 13º: techo del INSS → 988,09 (sin techo 1084,85). IRRF: (9166,67 − 988,09) × 27,5 % − 908,73 = 1340,38, sin reducción (> 7350).
    expect(d(r, 'br.inss13')!.amount).toBe('988.09');
    expect(d(r, 'br.inss13')!.cap?.uncapped).toBe('1084.85');
    expect(d(r, 'br.irrf13')!.amount).toBe('1340.38');
    expect(r.deducted).toBe('3694.85');
    expect(r.net).toBe('187045.16');
  });

  it('contraste con el TRT-MG: 8 años completos dan 54 días de aviso; trabajado, se pagan los 24 extra', () => {
    // Caso publicado por el TRT-3 (proceso 0000981-55.2012.5.03.0113, recogido por el TRT-4):
    // https://www.trt4.jus.br/portais/escola/modulos/noticias/423062 → 30 + 24 = 54 días con 8 años completos.
    const ind = run({ start: '2018-05-01', end: '2026-06-30' });
    expect(c(ind, 'br.notice').formula?.vars).toMatchObject({ days: 54, years: 8 });
    expect(c(ind, 'br.notice').amount).toBe('5400.00');
    // Aviso trabajado: la empresa solo puede exigir 30 días (TST); 24 × 100 = 2400,00 y se proyectan 24 días.
    const worked = run({ start: '2018-05-01', end: '2026-06-30', advanced: { brNotice: 'worked' } });
    expect(c(worked, 'br.notice').amount).toBe('2400.00');
    expect(c(worked, 'br.notice').formula?.key).toBe('f.br.noticeExtra');
    expect(hasW(worked, 'w.br.workedNoticeExtra')).toBe(true);
    // Con menos de un año y aviso trabajado no queda nada que pagar.
    const short = run({ start: '2026-02-01', end: '2026-10-31', advanced: { brNotice: 'worked' } });
    expect(c(short, 'br.notice').applies).toBe(false);
    expect(c(short, 'br.notice').reason?.key).toBe('r.br.noticeWorked');
  });

  it('contraste con un ejemplo publicado de proyección: 13º 7/12 y férias 7/12', () => {
    // Ejemplo de Contmatic (manual de nómina): admisión 1-2-2025, salida 15-8-2025, aviso de 30 días → 14-9-2025;
    // septiembre no llega a 15 días, así que 13º = 7/12 y férias = 7/12.
    // https://autoatendimento.contmatic.com.br/hc/pt-br/articles/52748187007635
    const r = run({ start: '2025-02-01', end: '2025-08-15', salary: '2400' });
    expect(c(r, 'br.thirteenth').formula?.vars).toMatchObject({ avos: 7, proj: 0 });
    expect(c(r, 'br.vacationProp').formula?.vars).toMatchObject({ avos: 7 });
    expect(c(r, 'br.thirteenth').amount).toBe('1400.00');
    expect(c(r, 'br.vacationProp').amount).toBe('1866.67'); // 2400 × 7/12 × 4/3
    expect(r.params.version).toBe('BR-2025.2');
  });
});

describe('Brasil · rescisão por acordo (art. 484-A CLT)', () => {
  it('menos de un año: mitad del aviso, multa del 20 % y la proyección suma un mes de férias', () => {
    // 2400/mes, 16-3-2026 → 15-10-2026 (7 meses). Aviso 30 días × 50 % = 1200,00; proyección completa hasta el 14-11-2026.
    // Saldo: 15 días = 1200,00. 13º: mar (16 días) + abr-oct = 8 → 1600,00 (noviembre: 14 días, no cuenta).
    // Férias: 16-3 → 14-11 = 7 meses 30 días → 8/12 (sin la proyección serían 7) → 1600 × 4/3 = 2133,33.
    // FGTS estimado: 8 % × 2400 × (16/30 + 6) = 1254,40; rescisión 8 % × 4000 = 320,00 → 20 % × 1574,40 = 314,88.
    const r = run({ type: 'acordo', start: '2026-03-16', end: '2026-10-15', salary: '2400' });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '1200.00', 'br.notice': '1200.00', 'br.thirteenth': '1600.00',
      'br.vacationDue': '0.00', 'br.vacationProp': '2133.33', 'br.fgtsFine': '314.88',
    });
    expect(c(r, 'br.notice').formula?.key).toBe('f.br.noticeHalf');
    expect(c(r, 'br.vacationDue').reason?.key).toBe('r.br.vacationDueNone');
    expect(r.gross).toBe('6448.21');
    expect(r.net).toBe('6238.21'); // − INSS 90,00 (saldo) − 120,00 (13º)
    expect(hasW(r, 'w.br.acordoNote')).toBe(true);
    const noProj = run({ type: 'acordo', start: '2026-03-16', end: '2026-10-15', salary: '2400', advanced: { brNotice: 'worked' } });
    expect(c(noProj, 'br.vacationProp').amount).toBe('1866.67'); // 7/12 sin proyección
  });

  it('1 año exacto: 33 días a medias y el aviso empuja junio al 13º', () => {
    // 3000/mes, 1-6-2025 → 31-5-2026. Aviso 33 × 100 × 50 % = 1650,00; proyección hasta el 3-7-2026.
    // 13º: ene-jun = 6 → 1500,00. Férias proporcionales 1/12 → 333,33. Multa: 20 % × (3000 + 8 % × 6150) = 20 % × 3492 = 698,40.
    const r = run({ type: 'acordo', start: '2025-06-01', end: '2026-05-31', advanced: { brFgtsBalance: '3000' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '3000.00', 'br.notice': '1650.00', 'br.thirteenth': '1500.00',
      'br.vacationDue': '0.00', 'br.vacationProp': '333.33', 'br.fgtsFine': '698.40',
    });
    expect(c(r, 'br.thirteenth').formula?.vars).toMatchObject({ avos: 6, proj: 1 });
    expect(d(r, 'br.inss')!.amount).toBe('248.60'); // 121,575 + 115,3656 + 97,16 × 12 %
    expect(d(r, 'br.inss13')!.amount).toBe('112.50');
    expect(r.net).toBe('6820.63');
  });

  it('26 años con aviso trabajado: 60 días extra a medias, con tope de 90', () => {
    // 4000/mes, 1-1-2000 → 30-6-2026. 30 + 78 = 108 → 90 días; se trabajan 30 y se pagan 60 × 133,33 × 50 % = 4000,00
    // (sin tope: 78 días → 5200,00). Proyección 60 días hasta el 29-8-2026: 13º 8/12 = 2666,67; férias 8/12 = 3555,56.
    // Multa: 20 % × (120 000 + 8 % × 10 666,67 = 853,33) = 24 170,67.
    const r = run({ type: 'acordo', start: '2000-01-01', end: '2026-06-30', salary: '4000', advanced: { brNotice: 'worked', brFgtsBalance: '120000' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '4000.00', 'br.notice': '4000.00', 'br.thirteenth': '2666.67',
      'br.vacationDue': '0.00', 'br.vacationProp': '3555.56', 'br.fgtsFine': '24170.67',
    });
    expect(c(r, 'br.notice').cap?.uncapped).toBe('5200.00');
    expect(c(r, 'br.notice').formula?.key).toBe('f.br.noticeExtraHalf');
    // IRRF sobre 4000: 3392,80 × 15 % − 394,16 = 114,76, reducido a 0 (ejemplo 2 de la Receita Federal).
    expect(d(r, 'br.irrf')!.amount).toBe('0.00');
    expect(r.net).toBe('37808.61'); // − 368,60 − 215,69
  });
});

describe('Brasil · tipos sin indemnización', () => {
  it('pedido de demissão sin cumplir el aviso: se descuentan 30 días, nunca los proporcionales', () => {
    // 2500/mes, 1-3-2024 → 15-7-2026. Saldo 15 días = 1250,00. 13º: ene-jun + julio (15 días) = 7 → 1458,33.
    // Férias: 1-3-2026 → 15-7-2026 = 4 meses 15 días → 5/12 → 1388,89. Sin multa del FGTS.
    // Deducciones: INSS 93,75 + 109,37 (13º) y aviso 2500,00 → neto 1394,10.
    const r = run({ type: 'pedidoDemissao', start: '2024-03-01', end: '2026-07-15', salary: '2500', advanced: { brResignNotice: 'discounted' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '1250.00', 'br.notice': '0.00', 'br.thirteenth': '1458.33',
      'br.vacationDue': '0.00', 'br.vacationProp': '1388.89', 'br.fgtsFine': '0.00',
    });
    expect(c(r, 'br.notice').reason?.key).toBe('r.br.noticeResignDiscounted');
    expect(c(r, 'br.fgtsFine').reason?.key).toBe('r.br.noFineResignation');
    expect(d(r, 'br.noticeDiscount')!.amount).toBe('2500.00');
    expect(r.gross).toBe('4097.22');
    expect(r.net).toBe('1394.10');
    // Si la empresa lo dispensa, no hay descuento.
    expect(d(run({ type: 'pedidoDemissao', start: '2024-03-01', end: '2026-07-15', salary: '2500', advanced: { brResignNotice: 'waived' } }), 'br.noticeDiscount')).toBeUndefined();
  });

  it('el descuento del aviso no puede superar lo que queda por cobrar', () => {
    // 20 días de trabajo: 2000 + 250 (13º) + 333,33 (férias) = 2583,33; INSS 155,69 + 18,75 → quedan 2408,89.
    const r = run({ type: 'pedidoDemissao', start: '2026-10-01', end: '2026-10-20', advanced: { brResignNotice: 'discounted' } });
    expect(d(r, 'br.noticeDiscount')!.amount).toBe('2408.89');
    expect(d(r, 'br.noticeDiscount')!.cap?.uncapped).toBe('3000.00');
    expect(r.net).toBe('0.00');
  });

  it('dispensa por justa causa: solo saldo y férias vencidas con su tercio', () => {
    // 2000/mes, 10-1-2023 → 20-4-2026. Saldo: 20 días = 1333,33. Férias vencidas del período 10-1-2025 → 9-1-2026: 2666,67.
    const r = run({ type: 'justaCausa', start: '2023-01-10', end: '2026-04-20', salary: '2000', advanced: { brVacationDue: '1' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '1333.33', 'br.notice': '0.00', 'br.thirteenth': '0.00',
      'br.vacationDue': '2666.67', 'br.vacationProp': '0.00', 'br.fgtsFine': '0.00',
    });
    expect(c(r, 'br.thirteenth').reason?.key).toBe('r.br.no13JustaCausa');
    expect(c(r, 'br.vacationProp').reason?.key).toBe('r.br.noVacationPropJustaCausa');
    expect(r.gross).toBe('4000.00');
    expect(r.net).toBe('3900.00'); // INSS 1333,33 × 7,5 % = 100,00
    expect(d(r, 'br.inss13')).toBeUndefined();
  });

  it('término de contrato por prazo determinado: sin aviso ni multa, con 13º y férias', () => {
    // 1800/mes, 2-2-2026 → 31-7-2026. Saldo: julio completo = 1800,00. 13º: feb (27 días) + mar-jul = 6 → 900,00.
    // Férias: 2-2 → 31-7 = 5 meses 30 días → 6/12 → 1200,00. INSS: 137,69 + 67,50 → neto 3694,81.
    const r = run({ type: 'prazoDeterminado', start: '2026-02-02', end: '2026-07-31', salary: '1800' });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '1800.00', 'br.notice': '0.00', 'br.thirteenth': '900.00',
      'br.vacationDue': '0.00', 'br.vacationProp': '1200.00', 'br.fgtsFine': '0.00',
    });
    expect(c(r, 'br.fgtsFine').reason?.key).toBe('r.br.noFineExpiry');
    expect(r.net).toBe('3694.81');
    expect(hasW(r, 'w.br.earlyTermination')).toBe(true);
  });
});

describe('Brasil · casos límite', () => {
  it('29 de febrero: el año se cumple el 28-2-2025 y el siguiente período empieza el 1 de marzo', () => {
    expect(anniversary('2024-02-29', 1)).toBe('2025-03-01');
    expect(anniversary('2024-02-29', 4)).toBe('2028-02-29');
    // 2000/mes, 29-2-2024 → 28-2-2025: 1 año exacto, 33 días de aviso hasta el 2-4-2025; febrero completo = 30 días.
    const r = run({ start: '2024-02-29', end: '2025-02-28', salary: '2000' });
    expect(r.seniority).toMatchObject({ years: 1, months: 0, days: 0 });
    expect(c(r, 'br.salaryBalance').formula?.vars).toMatchObject({ days: 30 });
    expect(c(r, 'br.notice').amount).toBe('2200.00');
    expect(c(r, 'br.thirteenth').formula?.vars).toMatchObject({ avos: 3, proj: 1 }); // ene, feb y marzo (proyección)
    expect(c(r, 'br.vacationProp').formula?.vars).toMatchObject({ avos: 1 }); // 1-3-2025 → 2-4-2025
    expect(r.warnings.find((w) => w.key === 'w.br.vacationAssumedTaken')?.vars).toEqual({ from: '2024-02-29', to: '2025-02-28' });
    expect(r.params.version).toBe('BR-2025.1');
  });

  it('meses del 13º: cuentan los de 15 días o más', () => {
    expect(monthsWith15('2026-03-16', '2026-11-14')).toBe(8);
    expect(monthsWith15('2026-03-17', '2026-03-31')).toBe(1);
    expect(monthsWith15('2026-03-18', '2026-03-31')).toBe(0);
  });

  it('un solo día en un contrato de plazo: sin 13º ni férias proporcionales', () => {
    const r = run({ type: 'prazoDeterminado', start: '2026-11-08', end: '2026-11-08' });
    expect(c(r, 'br.salaryBalance').amount).toBe('100.00');
    expect(c(r, 'br.thirteenth').reason?.key).toBe('r.br.no13Avos');
    expect(c(r, 'br.vacationProp').reason?.key).toBe('r.br.vacationPropZero');
  });

  it('más de 32 faltas: se pierden las férias proporcionales (art. 130 CLT)', () => {
    const r = run({ advanced: { brAbsences: '40' } });
    expect(c(r, 'br.vacationProp').applies).toBe(false);
    expect(c(r, 'br.vacationProp').reason).toEqual({ key: 'r.br.vacationLostAbsences', vars: { absences: 40 } });
  });

  it('más períodos vencidos de los posibles: se limita y avisa', () => {
    const r = run({ advanced: { brVacationDue: '3' } });
    expect(c(r, 'br.vacationDue').formula?.vars).toMatchObject({ simple: 1, double: 0 });
    expect(r.warnings.find((w) => w.key === 'w.br.vacationDueCapped')?.vars).toEqual({ requested: 3, max: 1 });
  });

  it('un período que se completa con la proyección del aviso se paga entero', () => {
    // 3000/mes, 1-12-2025 → 15-11-2026 (11 meses 15 días). Aviso 30 días → 15-12-2026: se completa el primer período.
    // Férias: período 1-12-2025 → 30-11-2026 en simple = 4000,00 + nuevo período 1-12 → 15-12 (15 días) = 1/12 → 333,33.
    // 13º: ene-nov + diciembre (15 días) = 12 → 3000,00. En la dimisión con los mismos datos: férias 12/12 = 4000,00 y 13º 11/12.
    const r = run({ start: '2025-12-01', end: '2026-11-15' });
    expect(c(r, 'br.vacationDue').amount).toBe('4000.00');
    expect(c(r, 'br.vacationProp').amount).toBe('333.33');
    expect(c(r, 'br.thirteenth').amount).toBe('3000.00');
    expect(hasW(r, 'w.br.vacationProjPeriod')).toBe(true);
    expect(hasW(r, 'w.br.vacationAssumedTaken')).toBe(false);
    const p = run({ type: 'pedidoDemissao', start: '2025-12-01', end: '2026-11-15' });
    expect(c(p, 'br.vacationProp').amount).toBe('4000.00');
    expect(c(p, 'br.thirteenth').amount).toBe('2750.00');
  });

  it('adelanto del 13º: se descuenta, con tope en lo que queda por cobrar', () => {
    // Caso de 1 año sin férias vencidas: 900 + 3300 + 2750 + 333,33 + multa 40 % × (8 % × 3000 × (11,7 + 2/12 + 1/3) + 556)
    // = 1393,60 → bruto 8676,93; − INSS 290,69 − adelanto 1500,00 = 6886,24.
    const r = run({ advanced: { brThirteenthAdvance: '1500' } });
    expect(d(r, 'br.thirteenthAdvance')!.amount).toBe('1500.00');
    expect(c(r, 'br.fgtsFine').amount).toBe('1393.60');
    expect(r.net).toBe('6886.24');
    const huge = run({ type: 'justaCausa', start: '2026-10-01', end: '2026-10-10', advanced: { brThirteenthAdvance: '99999' } });
    expect(huge.net).toBe('0.00');
    expect(d(huge, 'br.thirteenthAdvance')!.cap?.uncapped).toBe('99999.00');
  });

  it('IRRF de hasta R$ 10 no se retiene en el mes (art. 67 Lei 9.430/1996)', () => {
    // Saldo de 5020: base 5020 − 607,20 = 4412,80 → 317,39 por la tabla − reducción 310,23 = 7,16 ≤ 10 → 0.
    const r = run({ type: 'prazoDeterminado', start: '2026-01-01', end: '2026-06-30', salary: '5020' });
    expect(d(r, 'br.irrf')!.amount).toBe('0.00');
    expect(d(r, 'br.irrf')!.taxNote?.key).toBe('tax.br.irrfMin');
  });

  it('salario por debajo del mínimo, fechas fuera de cobertura y reglas anteriores', () => {
    expect(hasW(run({ salary: '1500' }), 'w.br.belowMinWage')).toBe(true);
    expect(hasW(run({ end: '2027-03-01' }), 'w.paramsReview')).toBe(true);
    const old = run({ type: 'acordo', start: '2005-01-01', end: '2010-05-31' });
    expect(hasW(old, 'w.paramsBefore')).toBe(true);
    expect(hasW(old, 'w.br.acordoBefore2017')).toBe(true);
    expect(hasW(old, 'w.br.noticeBefore2011')).toBe(true);
    expect(c(old, 'br.notice').formula?.vars).toMatchObject({ days: 30 }); // Súmula 441 TST
  });

  it('salario anual de enlaces antiguos: anual / 12', () => {
    const r = run({ salary: '36000', salaryUnit: 'year' });
    expect(c(r, 'br.salaryBalance').amount).toBe('900.00');
    expect(hasW(r, 'w.br.annualConverted')).toBe(true);
  });
});

describe('Brasil · tablas oficiales (ejemplos de la Receita Federal y del INSS)', () => {
  // https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/exemplos-de-aplicacao-da-lei-15-270-2025
  // Los ejemplos usan el INSS de 2025 (pago en enero de 2026 del salario de diciembre); aquí se pasa ese INSS tal cual.
  const ir = (income: string, inss: string) => irrfOf(big(income), big(inss), 0, V26, false);
  it('ejemplo 1: R$ 3.036,00 → base en el tramo exento', () => expect(ir('3036', '257.73').amount.toFixed(2)).toBe('0.00'));
  it('ejemplo 2: R$ 4.000,00 → 114,76 por la tabla, reducido a 0', () => {
    const x = ir('4000', '373.41');
    expect([x.table.toFixed(2), x.reduction.toFixed(2), x.amount.toFixed(2), x.simplified]).toEqual(['114.76', '114.76', '0.00', true]);
  });
  it('ejemplo 3: R$ 5.000,00 → 312,89 − 312,89 = 0', () => expect(ir('5000', '509.60').reduction.toFixed(2)).toBe('312.89'));
  it('ejemplo 4: R$ 6.000,00 con INSS 649,60 → 562,63 − 179,75 = 382,88', () => {
    const x = ir('6000', '649.60');
    expect([x.base.toFixed(2), x.table.toFixed(2), x.reduction.toFixed(2), x.amount.toFixed(2), x.simplified]).toEqual(['5350.40', '562.63', '179.75', '382.88', false]);
  });
  it('ejemplo 5: R$ 7.607,20 sin deducciones → 1016,27, sin reducción', () => expect(ir('7607.20', '0').amount.toFixed(2)).toBe('1016.27'));
  it('INSS 2026: descuento máximo 988,09 en el techo; INSS 2025 de los ejemplos de la RFB', () => {
    expect(inssOf(big('8475.55'), V26).amount.toFixed(2)).toBe('988.09');
    const V25 = BR_PARAMS.find((p) => p.version === 'BR-2025.2')!.values;
    expect(inssOf(big('4000'), V25).amount.round(2).toFixed(2)).toBe('373.41');
    expect(inssOf(big('6000'), V25).amount.round(2).toFixed(2)).toBe('649.60');
  });
});

/* ---------- auditoría del 8-11-2026: casos recalculados a mano, sin el código del módulo ----------
   Tablas 2026: INSS (gov.br/inss, Portaria Interministerial MPS/MF nº 13/2026) e IRRF (gov.br/receitafederal, tabelas/2026).
   INSS hasta el techo: 121,575 + 115,3656 + 174,1716 + 576,9792 = 988,09. */
describe('Brasil · auditoría 2026 (cálculo a mano)', () => {
  it('sin justa causa, menos de un año, salida el día 31', () => {
    // 3500/mes, 10-2-2026 → 31-8-2026 (6 meses 22 días): aviso 30 días = 3500,00; proyección hasta el 30-9-2026.
    // Saldo: agosto completo = 30 días = 3500,00. 13º: feb (19 días) + mar-ago + sep (30 días, proyección) = 8 → 2333,33.
    // Férias: 10-2 → 30-9 = 7 meses 21 días → 8/12 → 2333,33 × 4/3 = 3111,11.
    // Multa: 40 % × (1500 + 8 % × (3500 + 3500 + 2333,33) = 746,67) = 40 % × 2246,67 = 898,67. Bruto 13 343,11.
    // INSS saldo: 121,575 + 115,3656 + 597,16 × 12 % = 308,60. IRRF: 3500 − 607,20 = 2892,80 × 15 % − 394,16 = 39,76,
    // reducido a 0 (rendimiento ≤ 5000). INSS 13º: 121,575 + 712,33 × 9 % = 185,68; IRRF 13º: base 1726,13 → 0. Neto 12 848,83.
    // Sin el depósito del aviso en la base (TST): 40 % × 8 % × 3500 = 112,00 menos.
    const r = run({ start: '2026-02-10', end: '2026-08-31', salary: '3500', advanced: { brFgtsBalance: '1500' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '3500.00', 'br.notice': '3500.00', 'br.thirteenth': '2333.33',
      'br.vacationDue': '0.00', 'br.vacationProp': '3111.11', 'br.fgtsFine': '898.67',
    });
    expect([d(r, 'br.inss')!.amount, d(r, 'br.irrf')!.amount, d(r, 'br.inss13')!.amount, d(r, 'br.irrf13')!.amount]).toEqual(['308.60', '0.00', '185.68', '0.00']);
    expect(r.gross).toBe('13343.11');
    expect(r.net).toBe('12848.83');
    expect(r.warnings.find((w) => w.key === 'w.br.fgtsFineNoticeBase')?.vars).toEqual({ diff: '112.00' });
  });

  it('sin justa causa, 25 años, salario sobre el techo del INSS, salida el 28 de febrero', () => {
    // 12 000/mes, 15-1-2001 → 28-2-2026 (25 años): 30 + 75 = 105 → tope 90 días = 36 000,00 (sin tope 42 000,00).
    // Proyección 90 días: 1-3 → 29-5-2026. Saldo: febrero completo = 30 días = 12 000,00. 13º: ene-may = 5 → 5000,00.
    // Férias vencidas: período 15-1-2025 → 14-1-2026, plazo hasta el 14-1-2027 → simple = 16 000,00.
    // Férias proporcionales: 15-1 → 29-5-2026 = 4 meses 15 días → 5/12 → 6666,67.
    // Multa: 40 % × (300 000 + 8 % × 53 000 = 4240) = 121 696,00. Bruto 197 362,67.
    // INSS saldo: techo 988,09. IRRF: (12 000 − 988,09) × 27,5 % − 908,73 = 2119,55, sin reducción (> 7350).
    // INSS 13º: 501,51; IRRF 13º: 5000 − 607,20 = 4392,80 → 312,89 − reducción 312,89 = 0. Neto 193 753,52.
    const r = run({ start: '2001-01-15', end: '2026-02-28', salary: '12000', advanced: { brFgtsBalance: '300000', brVacationDue: '1' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '12000.00', 'br.notice': '36000.00', 'br.thirteenth': '5000.00',
      'br.vacationDue': '16000.00', 'br.vacationProp': '6666.67', 'br.fgtsFine': '121696.00',
    });
    expect(c(r, 'br.notice').cap?.uncapped).toBe('42000.00');
    expect(d(r, 'br.inss')!.cap?.key).toBe('cap.br.inssCeiling');
    expect([d(r, 'br.inss')!.amount, d(r, 'br.irrf')!.amount, d(r, 'br.inss13')!.amount, d(r, 'br.irrf13')!.amount]).toEqual(['988.09', '2119.55', '501.51', '0.00']);
    expect(r.gross).toBe('197362.67');
    expect(r.net).toBe('193753.52');
    expect(r.warnings.find((w) => w.key === 'w.br.fgtsFineNoticeBase')?.vars).toEqual({ diff: '1152.00' });
  });

  it('acuerdo, 5 años', () => {
    // 4000/mes, 1-3-2021 → 30-6-2026: aviso 30 + 15 = 45 días × 50 % = 3000,00; proyección (entera) hasta el 14-8-2026.
    // Saldo 4000,00. 13º: ene-jul = 7 (agosto, 14 días, no cuenta) → 2333,33. Férias: 1-3 → 14-8 = 5 meses 14 días → 5/12 → 2222,22.
    // Multa: 20 % × (20 000 + 8 % × 9333,33 = 746,67) = 4149,33. Bruto 15 704,88.
    // INSS saldo 368,60 (121,575 + 115,3656 + 1097,16 × 12 %); IRRF 114,76 reducido a 0. INSS 13º 185,68. Neto 15 150,60.
    const r = run({ type: 'acordo', start: '2021-03-01', end: '2026-06-30', salary: '4000', advanced: { brFgtsBalance: '20000' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '4000.00', 'br.notice': '3000.00', 'br.thirteenth': '2333.33',
      'br.vacationDue': '0.00', 'br.vacationProp': '2222.22', 'br.fgtsFine': '4149.33',
    });
    expect(r.gross).toBe('15704.88');
    expect(r.net).toBe('15150.60');
    expect(r.warnings.find((w) => w.key === 'w.br.fgtsFineNoticeBase')?.vars).toEqual({ diff: '48.00' }); // 20 % × 8 % × 3000
  });

  it('dimisión con 3 años y aviso trabajado', () => {
    // 2800/mes, 12-9-2023 → 31-10-2026. Saldo: octubre completo = 2800,00. 13º: ene-oct = 10 → 2333,33.
    // Férias: 12-9 → 31-10-2026 = 1 mes 20 días → 2/12 → 622,22. Sin aviso ni multa. Bruto 5755,55.
    // INSS saldo: 121,575 + 1179 × 9 % = 227,685 → 227,69. INSS 13º 185,68. IRRF 0. Neto 5342,18.
    const r = run({ type: 'pedidoDemissao', start: '2023-09-12', end: '2026-10-31', salary: '2800', advanced: { brResignNotice: 'worked' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '2800.00', 'br.notice': '0.00', 'br.thirteenth': '2333.33',
      'br.vacationDue': '0.00', 'br.vacationProp': '622.22', 'br.fgtsFine': '0.00',
    });
    expect(d(r, 'br.inss')!.amount).toBe('227.69');
    expect(r.net).toBe('5342.18');
    expect(hasW(r, 'w.br.fgtsFineNoticeBase')).toBe(false);
  });

  it('justa causa con 2 años y un período vencido', () => {
    // 6000/mes, 20-5-2024 → 15-9-2026. Saldo 15 días = 3000,00. Férias vencidas del período 20-5-2025 → 19-5-2026
    // (plazo hasta el 19-5-2027, simple) = 8000,00. Bruto 11 000,00. INSS 248,60; IRRF 0 (3000 − 607,20 = 2392,80). Neto 10 751,40.
    const r = run({ type: 'justaCausa', start: '2024-05-20', end: '2026-09-15', salary: '6000', advanced: { brVacationDue: '1' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '3000.00', 'br.notice': '0.00', 'br.thirteenth': '0.00',
      'br.vacationDue': '8000.00', 'br.vacationProp': '0.00', 'br.fgtsFine': '0.00',
    });
    expect(r.net).toBe('10751.40');
  });

  it('contrato de experiencia de 90 días que llega a su fecha', () => {
    // 2200/mes, 1-8-2026 → 29-10-2026. Saldo 29 días = 2126,67. 13º: ago, sep, oct (29 días) = 3 → 550,00.
    // Férias: 1-8 → 29-10 = 2 meses 29 días → 3/12 → 733,33. Bruto 3410,00.
    // INSS saldo: 121,575 + 505,67 × 9 % = 167,09; INSS 13º 41,25. Neto 3201,66.
    const r = run({ type: 'prazoDeterminado', start: '2026-08-01', end: '2026-10-29', salary: '2200' });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '2126.67', 'br.notice': '0.00', 'br.thirteenth': '550.00',
      'br.vacationDue': '0.00', 'br.vacationProp': '733.33', 'br.fgtsFine': '0.00',
    });
    expect(c(r, 'br.notice').law).toBe('art. 487 CLT'); // el aviso solo existe "não havendo prazo estipulado"
    expect(r.net).toBe('3201.66');
  });

  it('sin justa causa, 10 años, aviso trabajado y 2 dependientes', () => {
    // 5500/mes, 1-7-2016 → 31-7-2026 (fin del aviso trabajado). Aviso 60 días: 30 trabajados + 30 indemnizados = 5500,00;
    // proyección 30 días hasta el 30-8-2026. Saldo 5500,00. 13º: ene-jul + agosto (30 días) = 8 → 3666,67.
    // Férias: 1-7 → 30-8 = 1 mes 30 días → 2/12 → 1222,22. Multa: 40 % × (60 000 + 8 % × 14 666,67 = 1173,33) = 24 469,33.
    // INSS saldo: 571,51. IRRF: deducción legal 571,51 + 2 × 189,59 = 950,69 > 607,20 → base 4549,31 × 22,5 % − 675,49 = 348,10;
    // reducción 978,62 − 0,133145 × 5500 = 246,32 → 101,78. INSS 13º: 328,60; IRRF 13º: base 2958,89 → 49,67 − 49,67 = 0.
    // Neto 40 358,22 − 571,51 − 101,78 − 328,60 = 39 356,33.
    const r = run({ start: '2016-07-01', end: '2026-07-31', salary: '5500', advanced: { brNotice: 'worked', brFgtsBalance: '60000', brDependents: '2' } });
    expect(amounts(r)).toEqual({
      'br.salaryBalance': '5500.00', 'br.notice': '5500.00', 'br.thirteenth': '3666.67',
      'br.vacationDue': '0.00', 'br.vacationProp': '1222.22', 'br.fgtsFine': '24469.33',
    });
    expect([d(r, 'br.inss')!.amount, d(r, 'br.irrf')!.amount, d(r, 'br.inss13')!.amount, d(r, 'br.irrf13')!.amount]).toEqual(['571.51', '101.78', '328.60', '0.00']);
    expect(r.net).toBe('39356.33');
    expect(r.warnings.find((w) => w.key === 'w.br.fgtsFineNoticeBase')?.vars).toEqual({ diff: '176.00' }); // 40 % × 8 % × 5500
  });
});

/* ---------- textos ---------- */
describe('Brasil · textos', () => {
  const inputs: CalcInput[] = [
    ...BR.terminationTypes.map((t) => base({ type: t.id })),
    base({ advanced: { brVacationDue: '2', brAbsences: '10' }, start: '2004-02-10', end: '2026-08-20', salary: '10000' }),
    base({ advanced: { brAbsences: '40', brVacationDue: '5', brFgtsBalance: '1000', brThirteenthAdvance: '99999', brDependents: '2' } }),
    base({ start: '2018-05-01', end: '2026-06-30', advanced: { brNotice: 'worked' } }),
    base({ type: 'acordo', start: '2000-01-01', end: '2026-06-30', advanced: { brNotice: 'worked' } }),
    base({ type: 'acordo', start: '2026-02-01', end: '2026-10-31', advanced: { brNotice: 'worked' } }),
    base({ type: 'acordo', start: '2005-01-01', end: '2010-05-31' }),
    base({ type: 'pedidoDemissao', advanced: { brResignNotice: 'waived' } }),
    base({ type: 'pedidoDemissao', start: '2026-10-01', end: '2026-10-20', advanced: { brResignNotice: 'discounted' } }),
    base({ type: 'prazoDeterminado', start: '2026-11-08', end: '2026-11-08' }),
    base({ type: 'prazoDeterminado', start: '2026-01-01', end: '2026-06-30', salary: '5020' }),
    base({ start: '2025-12-01', end: '2026-11-15' }),
    base({ salary: '1500' }),
    base({ salary: '36000', salaryUnit: 'year' }),
    base({ end: '2027-03-01' }),
  ];
  it('todas las claves existen en es y en', () => expect(missingI18n(BR, BR_I18N, inputs)).toEqual([]));
  it('es y en tienen las mismas claves', () => expect(flatKeys(BR_I18N.en).sort()).toEqual(flatKeys(BR_I18N.es).sort()));
  it('el contenido SEO tiene las mismas secciones y preguntas en es y en', () => {
    const es = BR_CONTENT.es!, en = BR_CONTENT.en!;
    expect(en.sections.length).toBe(es.sections.length);
    expect(en.faq.length).toBe(es.faq.length);
    expect(es.faq.length).toBeGreaterThanOrEqual(5);
  });
  it('typeChip cabe en 45 caracteres', () => {
    for (const lang of ['es', 'en'] as const) for (const v of Object.values(BR_I18N[lang].typeChip!)) expect(v.length).toBeLessThanOrEqual(45);
  });
});

/* ---------- propiedades ---------- */
const arbDate = (from: number, to: number) => fc.integer({ min: from, max: to }).map((n) => new Date(n * 86400000).toISOString().slice(0, 10));
const addDaysIso = (s: string, n: number) => new Date(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) + n * 86400000).toISOString().slice(0, 10);
const arbInput = fc.record({
  type: fc.constantFrom('semJustaCausa', 'acordo', 'prazoDeterminado', 'pedidoDemissao', 'justaCausa'),
  start: arbDate(7300, 20500), // 1989 → 2026
  len: fc.integer({ min: 0, max: 36 * 365 }),
  salary: fc.integer({ min: 1, max: 100000 }),
  notice: fc.constantFrom('indemnified', 'worked'),
  resign: fc.constantFrom('worked', 'waived', 'discounted'),
  due: fc.constantFrom('0', '1', '2'),
  absences: fc.constantFrom('0', '8', '20', '40'),
  deps: fc.constantFrom('0', '2'),
  advance: fc.constantFrom('0', '800'),
}).map(({ type, start, len, salary, notice, resign, due, absences, deps, advance }) =>
  base({ type, start, end: addDaysIso(start, len), salary: String(salary), advanced: { brNotice: notice, brResignNotice: resign, brVacationDue: due, brAbsences: absences, brDependents: deps, brThirteenthAdvance: advance } }));

describe('Brasil · propiedades', () => {
  it('importes ≥ 0, bruto = suma de conceptos aplicados y neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(BR, input);
      for (const x of [...r.concepts, ...r.deductions]) expect(Number(x.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      expect(r.net).not.toBeNull();
      expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
      expect(Number(r.net)).toBeGreaterThanOrEqual(0);
      const notice = c(r, 'br.notice');
      if (notice.applies) expect(Number(notice.formula?.vars.days)).toBeLessThanOrEqual(90);
    }), { numRuns: 300 });
  });
  it('la multa del FGTS (estimada) no baja si sube el salario o la antigüedad', () => {
    const sev = fc.record({ type: fc.constantFrom('semJustaCausa', 'acordo'), notice: fc.constantFrom('indemnified', 'worked') });
    fc.assert(fc.property(arbInput, sev, fc.integer({ min: 1, max: 5000 }), fc.integer({ min: 1, max: 400 }), (input0, s, moreSalary, moreDays) => {
      const input = { ...input0, type: s.type, advanced: { ...input0.advanced, brNotice: s.notice, brVacationDue: '0' } };
      const a = Number(c(runWith(BR, input), 'br.fgtsFine').amount);
      const richer = runWith(BR, { ...input, salary: String(Number(input.salary) + moreSalary) });
      expect(Number(c(richer, 'br.fgtsFine').amount)).toBeGreaterThanOrEqual(a);
      const longer = runWith(BR, { ...input, end: addDaysIso(input.end, moreDays) });
      expect(Number(c(longer, 'br.fgtsFine').amount)).toBeGreaterThanOrEqual(a);
    }), { numRuns: 200 });
  });
  it('el despido sin justa causa nunca paga menos que la dimisión con los mismos datos', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const a = runWith(BR, { ...input, type: 'semJustaCausa', advanced: { ...input.advanced, brNotice: 'indemnified' } });
      const b = runWith(BR, { ...input, type: 'pedidoDemissao' });
      expect(Number(a.gross)).toBeGreaterThanOrEqual(Number(b.gross));
    }), { numRuns: 150 });
  });
});
