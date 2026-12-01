/* Brasil: rescisão do contrato de trabalho.
   CLT (Decreto-Lei 5.452/1943), Lei 12.506/2011 (aviso prévio proporcional), Lei 4.090/1962 y Decreto 10.854/2021 (13º),
   Lei 8.036/1990 (FGTS), Lei 8.212/1991 (INSS), Lei 7.713/1988, Lei 8.134/1990 y Lei 9.250/1995 (IRRF).

   Convenciones (práctica general de nómina y de la Justicia del Trabajo):
   · Salario diario = salario mensual / 30 (mes comercial). El mes completo cuenta como 30 días.
   · Aviso prévio: 30 días + 3 por año completo de servicio en la fecha de salida, hasta 90 (Lei 12.506/2011). Sin fracciones
     de año (Nota Técnica 184/2012 CGRT/SRT/MTE). La proporcionalidad solo favorece al trabajador: el aviso que debe el
     trabajador que dimite es de 30 días, y el aviso trabajado no puede pasar de 30 días (el resto se indemniza) (TST).
   · El aviso indemnizado se proyecta en el tiempo de servicio (art. 487 §1º CLT; OJ 82 SDI-1 TST): la fecha final proyectada
     cuenta para el 13º y las férias. El plazo se cuenta desde el día siguiente a la salida (Súmula 380 TST).
   · 13º: 1/12 por mes natural con 15 días o más de trabajo en el año (Decreto 10.854/2021, art. 76 §2º).
   · Férias proporcionales: 1/12 por mes desde el aniversario del contrato, la fracción de 15 días o más cuenta (art. 146 CLT).
   La fecha de fin que indica el usuario es el último día trabajado (en el aviso trabajado, el último día del aviso). */
import type { CalcInput, Concept, CountryModule, ISODate, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, lt, ZERO } from '../../money';
import { BR_PARAMS } from './params';

type B = ReturnType<typeof big>;

const LEI_12506 = '2011-10-13'; // Súmula 441 TST: aviso proporcional solo en rescisiones desde la publicación de la ley
const REFORMA_2017 = '2017-11-11'; // entrada en vigor de la Lei 13.467/2017 (art. 484-A CLT)

export const BR: CountryModule = {
  code: 'BR',
  currency: 'BRL',
  officialLanguage: 'pt',
  paymentName: 'Rescisão',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'semJustaCausa', initiator: 'employer', legalName: 'Dispensa sem justa causa', law: 'arts. 477 e 487 CLT', severance: true, art: 'scales' },
    { id: 'acordo', initiator: 'mutual', legalName: 'Rescisão por acordo', law: 'art. 484-A CLT', severance: true, art: 'signature' },
    { id: 'prazoDeterminado', initiator: 'expiry', legalName: 'Término de contrato por prazo determinado', law: 'arts. 443 e 479-481 CLT', severance: false, art: 'hourglass' },
    { id: 'pedidoDemissao', initiator: 'employee', legalName: 'Pedido de demissão', law: 'art. 487 CLT', severance: false, art: 'door' },
    { id: 'justaCausa', initiator: 'employer', legalName: 'Dispensa por justa causa', law: 'art. 482 CLT', severance: false, art: 'gavel' },
  ],
  fields: [
    { id: 'brNotice', kind: 'select', default: 'indemnified', options: ['indemnified', 'worked'], showIf: (i) => i.type === 'semJustaCausa' || i.type === 'acordo' },
    { id: 'brResignNotice', kind: 'select', default: 'worked', options: ['worked', 'waived', 'discounted'], showIf: (i) => i.type === 'pedidoDemissao' },
    { id: 'brVacationDue', kind: 'integer', default: '0', min: 0, max: 5 },
    { id: 'brAbsences', kind: 'integer', default: '0', min: 0, max: 366, unit: 'days', showIf: (i) => i.type !== 'justaCausa' },
    { id: 'brFgtsBalance', kind: 'number', default: '', min: 0, unit: 'currency', showIf: (i) => i.type === 'semJustaCausa' || i.type === 'acordo' },
    { id: 'brThirteenthAdvance', kind: 'number', default: '0', min: 0, unit: 'currency' },
    { id: 'brDependents', kind: 'integer', default: '0', min: 0, max: 20 },
  ],
  params: BR_PARAMS,
  ruleVersions: [{ id: 'BR-CLT-2017', validFrom: REFORMA_2017, law: 'Lei 13.467/2017 (reforma trabalhista)' }],
  calculate,
};

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return BR.fields.find((f) => f.id === id)?.default ?? '';
};

/* ---------- fechas ---------- */

/** k-ésimo aniversario del contrato. Un contrato que empieza el 29 de febrero cumple el 1 de marzo en años no bisiestos
    (así cuadra con `diffYMD`: el primer año va del 29-2-2024 al 28-2-2025). */
export function anniversary(s: ISODate, k: number): ISODate {
  const p = D.parse(s);
  const y = p.y + k;
  return p.d > D.daysInMonth(y, p.m) ? D.iso({ y, m: p.m + 1, d: 1 }) : D.iso({ y, m: p.m, d: p.d });
}

/** Meses naturales del intervalo con 15 días o más (avos del 13º). */
export function monthsWith15(from: ISODate, to: ISODate): number {
  if (to < from) return 0;
  const a = D.parse(from), b = D.parse(to);
  let y = a.y, m = a.m, n = 0;
  while (y < b.y || (y === b.y && m <= b.m)) {
    const ms = D.iso({ y, m, d: 1 }), me = D.iso({ y, m, d: D.daysInMonth(y, m) });
    if (D.daysInclusive(D.maxDate(from, ms), D.minDate(to, me)) >= 15) n++;
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return n;
}

/** Meses ya pagados antes del mes de salida, en mes comercial (mes completo = 1; parcial = días / 30). */
function paidMonths(start: ISODate, end: ISODate): B {
  const a = D.parse(start), e = D.parse(end);
  let y = a.y, m = a.m, total = ZERO;
  while (y < e.y || (y === e.y && m < e.m)) {
    const dim = D.daysInMonth(y, m);
    const fromDay = y === a.y && m === a.m ? a.d : 1;
    total = add(total, fromDay === 1 ? 1 : div(Math.min(dim - fromDay + 1, 30), 30));
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return total;
}

/* ---------- tablas ---------- */

/** INSS del empleado: tabla progresiva por tramos con techo (art. 28 Lei 8.212/1991 y portaria anual). */
export function inssOf(base: B, V: Record<string, string>): { amount: B; uncapped: B; capped: boolean } {
  const limits = [V.inss1!, V.inss2!, V.inss3!, V.inss4!];
  const rates = [V.inssRate1!, V.inssRate2!, V.inssRate3!, V.inssRate4!];
  let prev = ZERO, amount = ZERO;
  for (let k = 0; k < 4; k++) {
    if (gt(base, prev)) amount = add(amount, pct(sub(min(base, limits[k]!), prev), rates[k]!));
    prev = big(limits[k]!);
  }
  const capped = gt(base, V.inss4!);
  const uncapped = capped ? add(amount, pct(sub(base, V.inss4!), V.inssRate4!)) : amount;
  return { amount, uncapped, capped };
}

export interface Irrf { amount: B; base: B; ded: B; simplified: boolean; table: B; reduction: B; belowMin: boolean; }

/** IRRF mensual o del 13º (tributación exclusiva).
    · Deducción: la mayor entre las legales (INSS + dependientes) y el desconto simplificado mensal (art. 4º §2º Lei 9.250/1995).
      Para el 13º se aplica la misma alternativa: Lei 8.134/1990 art. 16 IV remite a las deducciones mensuales (criterio
      de las nóminas; la RFB no lo ha aclarado de forma expresa → aviso informativo).
    · Reducción de la Lei 15.270/2025 sobre el rendimiento tributable bruto, también en el 13º (art. 3º-A §3º Lei 9.250).
    · Retenciones de hasta R$ 10 no se practican en el cálculo mensual (art. 67 Lei 9.430/1996); en el 13º sí. */
export function irrfOf(income: B, inss: B, dependents: number, V: Record<string, string>, exclusive: boolean): Irrf {
  const legal = add(inss, mul(dependents, V.irrfDependent!));
  const simplified = gt(V.irrfSimplified!, legal);
  const ded = simplified ? big(V.irrfSimplified!) : legal;
  const base = max(ZERO, sub(income, ded));
  const bands: [string, string, string][] = [
    [V.irrf2!, V.irrfRate2!, V.irrfDed2!],
    [V.irrf3!, V.irrfRate3!, V.irrfDed3!],
    [V.irrf4!, V.irrfRate4!, V.irrfDed4!],
  ];
  let table = ZERO;
  if (gt(base, V.irrf1!)) {
    const band = bands.find(([limit]) => !gt(base, limit)) ?? [V.irrf4!, V.irrfRate5!, V.irrfDed5!];
    table = big(round(max(ZERO, sub(pct(base, band[1]), band[2]))));
  }
  let reduction = ZERO;
  if (V.irrfRedA !== undefined && gt(table, 0)) {
    if (!gt(income, V.irrfRedFullUpTo!)) reduction = min(table, V.irrfRedFullMax!);
    else if (!gt(income, V.irrfRedUpTo!)) reduction = min(table, max(ZERO, big(round(sub(V.irrfRedA!, mul(V.irrfRedB!, income))))));
  }
  let amount = sub(table, reduction);
  let belowMin = false;
  if (!exclusive && gt(amount, 0) && !gt(amount, V.irrfMinWithholding!)) { amount = ZERO; belowMin = true; }
  return { amount, base, ded, simplified, table, reduction, belowMin };
}

/** Días de férias del período según las faltas injustificadas (art. 130 CLT). */
export function vacationDays(absences: number): number {
  if (absences <= 5) return 30;
  if (absences <= 14) return 24;
  if (absences <= 23) return 18;
  if (absences <= 32) return 12;
  return 0;
}

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];
  const concepts: Concept[] = [];
  const sal = (n: B | number | string) => round(n);

  /* ---- salario base ---- */
  // Brasil habla de salario mensual. Un enlace antiguo con salario anual se convierte a anual / 12.
  const S = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary);
  if (input.salaryUnit === 'year') warnings.push({ level: 'info', key: 'w.br.annualConverted', vars: { monthly: sal(S) } });
  if (lt(S, V.minWage!)) warnings.push({ level: 'warn', key: 'w.br.belowMinWage', vars: { min: V.minWage! } });
  const perDay = (days: number | B) => div(mul(S, days), 30);

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };
  const employerEnds = type === 'semJustaCausa' || type === 'acordo';
  const half = type === 'acordo';
  if (type === 'acordo' && end < REFORMA_2017) warnings.push({ level: 'warn', key: 'w.br.acordoBefore2017' });

  /* ---- 1. Aviso prévio (art. 487 CLT y Lei 12.506/2011) ---- */
  const fullYears = ymd.years;
  const proportional = end >= LEI_12506;
  const uncappedDays = proportional ? 30 + 3 * fullYears : 30;
  const noticeDays = Math.min(90, uncappedDays);
  let projection = 0; // días que el aviso indemnizado añade al contrato
  let noticePaid = ZERO;
  if (employerEnds) {
    if (!proportional) warnings.push({ level: 'info', key: 'w.br.noticeBefore2011' });
    const worked = adv(input, 'brNotice') === 'worked';
    // Aviso trabajado: como máximo 30 días; los días proporcionales que exceden se indemnizan (TST).
    const payDays = worked ? noticeDays - 30 : noticeDays;
    projection = payDays;
    const factor = half ? '0.5' : '1';
    const amount = round(mul(perDay(payDays), factor));
    const law = half ? 'art. 484-A, I, a CLT; Lei 12.506/2011' : 'art. 487 §1º CLT; Lei 12.506/2011';
    if (payDays > 0) {
      noticePaid = big(amount);
      const key = worked ? (half ? 'f.br.noticeExtraHalf' : 'f.br.noticeExtra') : half ? 'f.br.noticeHalf' : 'f.br.notice';
      const uncappedPay = worked ? uncappedDays - 30 : uncappedDays;
      concepts.push({
        id: 'br.notice', category: 'notice', amount, applies: true, law, tax: 'exempt', legalName: 'Aviso prévio indenizado',
        taxNote: { key: 'tax.br.noticeExempt' },
        formula: { key, vars: { salary: sal(S), days: noticeDays, years: fullYears, extra: payDays } },
        ...(uncappedDays > 90 ? { cap: { key: 'cap.br.notice90', vars: { days: uncappedDays }, uncapped: round(mul(perDay(uncappedPay), factor)) } } : {}),
      });
      if (worked) warnings.push({ level: 'info', key: 'w.br.workedNoticeExtra', vars: { days: noticeDays, extra: payDays } });
    } else {
      concepts.push({ id: 'br.notice', category: 'notice', amount: '0.00', applies: false, law, tax: 'none', legalName: 'Aviso prévio', reason: { key: 'r.br.noticeWorked' } });
    }
  } else if (type === 'pedidoDemissao') {
    const mode = adv(input, 'brResignNotice');
    const reason = mode === 'discounted' ? 'r.br.noticeResignDiscounted' : mode === 'waived' ? 'r.br.noticeResignWaived' : 'r.br.noticeResignWorked';
    concepts.push({ id: 'br.notice', category: 'notice', amount: '0.00', applies: false, law: 'art. 487 §2º CLT', tax: 'none', legalName: 'Aviso prévio', reason: { key: reason } });
  } else if (type === 'justaCausa') {
    concepts.push({ id: 'br.notice', category: 'notice', amount: '0.00', applies: false, law: 'art. 487 CLT', tax: 'none', legalName: 'Aviso prévio', reason: { key: 'r.br.noticeJustaCausa' } });
  } else {
    // El aviso solo existe "não havendo prazo estipulado" (art. 487 caput CLT). El art. 481 (cláusula de rescisión anticipada)
    // es la excepción, que se explica en el aviso w.br.earlyTermination.
    concepts.push({ id: 'br.notice', category: 'notice', amount: '0.00', applies: false, law: 'art. 487 CLT', tax: 'none', legalName: 'Aviso prévio', reason: { key: 'r.br.noticeExpiry' } });
  }
  const projEnd = D.addDays(end, projection);

  /* ---- 2. Saldo de salário: días trabajados del mes de salida ---- */
  let balance = ZERO;
  {
    const e = D.parse(end);
    const dim = D.daysInMonth(e.y, e.m);
    const fromDay = D.year(start) === e.y && D.month(start) === e.m ? D.day(start) : 1;
    const days = fromDay === 1 && e.d === dim ? 30 : Math.min(e.d - fromDay + 1, 30);
    const amount = round(perDay(days));
    balance = big(amount);
    concepts.unshift({
      id: 'br.salaryBalance', category: 'salary', amount, applies: true, law: 'arts. 457 e 477 CLT', tax: 'taxable', legalName: 'Saldo de salário',
      formula: { key: 'f.br.salaryBalance', vars: { salary: sal(S), days } },
    });
  }

  /* ---- 3. 13º salário proporcional (Lei 4.090/1962; Decreto 10.854/2021, arts. 76 y 82) ---- */
  let thirteenth = ZERO;
  if (type !== 'justaCausa') {
    const from = D.maxDate(start, D.firstOfYear(D.year(end)));
    const avos = monthsWith15(from, projEnd);
    const proj = avos - monthsWith15(from, end);
    const amount = round(div(mul(S, avos), 12));
    const law = 'Lei 4.090/1962; Decreto 10.854/2021, arts. 76 e 82';
    if (avos > 0) {
      thirteenth = big(amount);
      concepts.push({
        id: 'br.thirteenth', category: 'bonus', amount, applies: true, law, tax: 'taxable', legalName: '13º salário proporcional',
        taxNote: { key: 'tax.br.thirteenth' },
        formula: { key: proj > 0 ? 'f.br.thirteenthProj' : 'f.br.thirteenth', vars: { salary: sal(S), avos, proj, projDays: projection } },
      });
    } else {
      concepts.push({ id: 'br.thirteenth', category: 'bonus', amount: '0.00', applies: false, law, tax: 'none', legalName: '13º salário proporcional', reason: { key: 'r.br.no13Avos' } });
    }
  } else {
    concepts.push({ id: 'br.thirteenth', category: 'bonus', amount: '0.00', applies: false, law: 'art. 3º Lei 4.090/1962; art. 82 Decreto 10.854/2021', tax: 'none', legalName: '13º salário proporcional', reason: { key: 'r.br.no13JustaCausa' } });
  }

  /* ---- 4. Férias vencidas + 1/3 (arts. 137 y 146 CLT; art. 7º XVII CF) ----
     El usuario indica cuántos períodos completos en la fecha de salida no disfrutó (por defecto, ninguno: se avisa).
     Un período que se completa durante la proyección del aviso no se ha podido disfrutar: se paga siempre, en simple.
     Las faltas del campo avanzado solo reducen las férias proporcionales del período que sigue incompleto. */
  const periodsAtEnd = ymd.years;
  const periodsDone = D.diffYMD(start, projEnd).years; // períodos aquisitivos completos con la proyección del aviso
  const projPeriods = periodsDone - periodsAtEnd;
  const requested = Math.max(0, Math.floor(Number(adv(input, 'brVacationDue')) || 0));
  const userDue = Math.min(requested, periodsAtEnd);
  if (requested > periodsAtEnd) warnings.push({ level: 'warn', key: 'w.br.vacationDueCapped', vars: { requested, max: periodsAtEnd } });
  if (projPeriods > 0) warnings.push({ level: 'info', key: 'w.br.vacationProjPeriod' });
  const due = userDue + projPeriods;
  {
    let simple = 0, double = 0;
    for (let k = periodsDone; k > periodsDone - due; k--) {
      // Período k: período concesivo hasta el día anterior al aniversario k + 1. Pasado ese plazo, se pagan en doble (art. 137).
      const concessiveEnd = D.addDays(anniversary(start, k + 1), -1);
      if (projEnd > concessiveEnd) double++;
      else simple++;
    }
    const law = 'arts. 137 e 146 CLT; art. 7º, XVII, CF';
    if (due > 0) {
      const amount = round(div(mul(mul(S, 4), simple + 2 * double), 3));
      concepts.push({
        id: 'br.vacationDue', category: 'vacation', amount, applies: true, law, tax: 'exempt', legalName: 'Férias vencidas + 1/3',
        taxNote: { key: 'tax.br.vacationExempt' },
        formula: { key: double > 0 ? 'f.br.vacationDueDouble' : 'f.br.vacationDue', vars: { salary: sal(S), third: round(div(S, 3)), simple, double } },
      });
    } else {
      concepts.push({
        id: 'br.vacationDue', category: 'vacation', amount: '0.00', applies: false, law, tax: 'none', legalName: 'Férias vencidas + 1/3',
        reason: { key: periodsDone === 0 ? 'r.br.vacationDueNone' : 'r.br.vacationDueTaken' },
      });
    }
    if (requested === 0 && periodsAtEnd > 0) {
      warnings.push({ level: 'info', key: 'w.br.vacationAssumedTaken', vars: { from: anniversary(start, periodsAtEnd - 1), to: D.addDays(anniversary(start, periodsAtEnd), -1) } });
    }
  }

  /* ---- 5. Férias proporcionales + 1/3 (arts. 130, 146 y 147 CLT; Súmulas 171, 261 y 328 TST) ---- */
  if (type !== 'justaCausa') {
    const cur = anniversary(start, periodsDone);
    let avos = 0;
    if (cur <= projEnd) {
      const d = D.diffYMD(cur, projEnd);
      avos = d.years * 12 + d.months + (d.days >= 15 ? 1 : 0);
    }
    const absences = Math.max(0, Math.floor(Number(adv(input, 'brAbsences')) || 0));
    const entitlement = vacationDays(absences);
    const law = type === 'pedidoDemissao' ? 'arts. 130 e 146 CLT; Súmulas 171 e 261 TST' : 'arts. 130, 146 e 147 CLT; Súmula 171 TST';
    const calc = (days: number) => round(div(mul(mul(mul(S, days), avos), 4), 30 * 12 * 3));
    if (avos > 0 && entitlement > 0) {
      const amount = calc(entitlement);
      concepts.push({
        id: 'br.vacationProp', category: 'vacation', amount, applies: true, law, tax: 'exempt', legalName: 'Férias proporcionais + 1/3',
        taxNote: { key: 'tax.br.vacationExempt' },
        formula: { key: projection > 0 ? 'f.br.vacationPropProj' : 'f.br.vacationProp', vars: { salary: sal(S), days: entitlement, avos, projDays: projection } },
        ...(entitlement < 30 ? { cap: { key: 'cap.br.absences', vars: { absences, days: entitlement }, uncapped: calc(30) } } : {}),
      });
    } else {
      concepts.push({
        id: 'br.vacationProp', category: 'vacation', amount: '0.00', applies: false, law, tax: 'none', legalName: 'Férias proporcionais + 1/3',
        reason: entitlement === 0 ? { key: 'r.br.vacationLostAbsences', vars: { absences } } : { key: 'r.br.vacationPropZero' },
      });
    }
  } else {
    concepts.push({ id: 'br.vacationProp', category: 'vacation', amount: '0.00', applies: false, law: 'art. 146, parágrafo único, CLT; Súmula 171 TST', tax: 'none', legalName: 'Férias proporcionais + 1/3', reason: { key: 'r.br.noVacationPropJustaCausa' } });
  }

  /* ---- 6. Multa rescisória do FGTS (art. 18 §1º Lei 8.036/1990; art. 484-A, I, b CLT) ----
     Base: todos los depósitos del contrato, sin restar retiradas, más los depósitos de la propia rescisión
     (saldo de salário, aviso indemnizado — Súmula 305 TST — y 13º; las férias indemnizadas no llevan FGTS, OJ 195 SDI-1 TST).
     Es la base que usa el FGTS Digital del MTE ("incluídos os valores de FGTS decorrentes da rescisão"; FAQ 04.02: el saldo
     incluye "depósitos de FGTS mensal ou da própria rescisão").
     Criterio no unánime: el TST excluye de la base la proyección del aviso indemnizado (OJ 42, II, SDI-1; tesis reafirmada por
     el Pleno en el IRR 255, RR-0011516-07.2023.5.03.0065, DEJT 29-8-2025). Se mantiene el criterio del MTE, que es el que
     calcula la guía, y se avisa con la diferencia (w.br.fgtsFineNoticeBase). */
  {
    const fineRate = type === 'semJustaCausa' ? V.fgtsFine! : type === 'acordo' ? V.fgtsFineAgreement! : null;
    const law = type === 'acordo' ? 'art. 484-A, I, b CLT; art. 18 §1º Lei 8.036/1990' : 'art. 18 §1º Lei 8.036/1990';
    if (fineRate) {
      const resc = round(pct(add(add(balance, noticePaid), thirteenth), V.fgtsRate!));
      const given = adv(input, 'brFgtsBalance');
      let base: B, formula: Concept['formula'];
      if (given !== '') {
        base = add(given, resc);
        formula = { key: 'f.br.fgtsFine', vars: { rate: fineRate, fgts: round(given), resc, base: round(base) } };
      } else {
        // Estimación: 8 % del salario actual por cada mes ya pagado, por el 13º de años anteriores y por el 1/3 de las férias
        // disfrutadas (Lei 8.036, art. 15: remuneración de los arts. 457-458 CLT y gratificación de Navidad). Sin JAM.
        const months = paidMonths(start, end);
        let prevAvos = 0;
        for (let y = D.year(start); y < D.year(end); y++) prevAvos += monthsWith15(D.maxDate(start, D.firstOfYear(y)), D.lastOfYear(y));
        const enjoyed = Math.max(0, periodsAtEnd - userDue);
        const est = round(pct(mul(S, add(add(months, div(prevAvos, 12)), div(enjoyed, 3))), V.fgtsRate!));
        base = add(est, resc);
        formula = { key: 'f.br.fgtsFineEstimated', vars: { rate: fineRate, fgtsRate: V.fgtsRate!, salary: sal(S), months: round(months), avos13: prevAvos, enjoyed, est, resc, base: round(base) } };
        warnings.push({ level: 'warn', key: 'w.br.fgtsEstimated' });
      }
      const fine = round(pct(base, fineRate));
      concepts.push({
        id: 'br.fgtsFine', category: 'severance', amount: fine, applies: true, law, tax: 'exempt', legalName: 'Multa rescisória do FGTS',
        taxNote: { key: 'tax.br.fgtsFine' }, formula,
      });
      if (gt(noticePaid, 0)) {
        // Multa sin el depósito del aviso indemnizado (criterio del TST), para mostrar la diferencia.
        const rescNoNotice = round(pct(add(balance, thirteenth), V.fgtsRate!));
        const diff = round(sub(fine, round(pct(add(sub(base, resc), rescNoNotice), fineRate))));
        warnings.push({ level: 'info', key: 'w.br.fgtsFineNoticeBase', vars: { diff } });
      }
    } else {
      const reason = type === 'pedidoDemissao' ? 'r.br.noFineResignation' : type === 'justaCausa' ? 'r.br.noFineJustaCausa' : 'r.br.noFineExpiry';
      concepts.push({ id: 'br.fgtsFine', category: 'severance', amount: '0.00', applies: false, law, tax: 'none', legalName: 'Multa rescisória do FGTS', reason: { key: reason } });
    }
  }

  /* ---- totales ---- */
  const applied = concepts.filter((c) => c.applies);
  const gross = sum(applied.map((c) => c.amount));

  /* ---- deducciones del trabajador ----
     INSS y IRRF se calculan aparte sobre el saldo de salário y sobre el 13º (INSS: tabla del INSS, punto 3; IRRF:
     art. 16 Lei 8.134/1990). No cotizan ni tributan: aviso indemnizado (RFB, tabla de incidencia; STJ Tema 478;
     IN RFB 1.500/2014 art. 7º III), férias indemnizadas + 1/3 (art. 28 §9º d Lei 8.212/1991; IN RFB 1.500/2014 art. 62;
     Súmula 386 STJ) y multa del FGTS (art. 28 §9º e.1 Lei 8.212/1991; art. 6º V Lei 7.713/1988). */
  const deductions: Concept[] = [];
  const dependents = Math.max(0, Math.floor(Number(adv(input, 'brDependents')) || 0));
  const portaria = params.validFrom >= '2026-01-01' ? 'Portaria Interministerial MPS/MF nº 13/2026' : 'Portaria Interministerial MPS/MF nº 6/2025';
  const irrfLaw = params.values.irrfRedA !== undefined ? 'Lei 9.250/1995, arts. 3º-A e 4º; Lei 15.191/2025; Lei 15.270/2025' : 'Lei 9.250/1995, art. 4º; Lei 11.482/2007, art. 1º';
  const inssVars = { l1: V.inss1!, l2: V.inss2!, l3: V.inss3!, l4: V.inss4!, r1: V.inssRate1!, r2: V.inssRate2!, r3: V.inssRate3!, r4: V.inssRate4! };
  const pushTaxes = (income: B, inssId: string, irrfId: string, exclusive: boolean) => {
    if (!gt(income, 0)) return;
    const inss = inssOf(income, V);
    const inssAmt = round(inss.amount);
    deductions.push({
      id: inssId, category: 'deduction', amount: inssAmt, applies: true, law: `art. 28 Lei 8.212/1991; ${portaria}`, tax: 'none', legalName: 'Contribuição previdenciária (INSS)',
      formula: { key: 'f.br.inss', vars: { base: round(income), ...inssVars } },
      ...(inss.capped ? { cap: { key: 'cap.br.inssCeiling', vars: { ceiling: V.inss4! }, uncapped: round(inss.uncapped) } } : {}),
    });
    const ir = irrfOf(income, big(inssAmt), dependents, V, exclusive);
    deductions.push({
      id: irrfId, category: 'deduction', amount: round(ir.amount), applies: true, tax: 'none', legalName: exclusive ? 'IRRF sobre o 13º salário' : 'IRRF',
      law: exclusive ? `art. 26 Lei 7.713/1988; art. 16 Lei 8.134/1990; ${irrfLaw}` : irrfLaw,
      formula: { key: ir.simplified ? 'f.br.irrfSimplified' : 'f.br.irrfLegal', vars: { income: round(income), ded: round(ir.ded), base: round(ir.base), table: round(ir.table), reduction: round(ir.reduction), deps: dependents } },
      ...(ir.belowMin ? { taxNote: { key: 'tax.br.irrfMin' } } : gt(ir.reduction, 0) ? { taxNote: { key: 'tax.br.irrfReduction' } } : {}),
    });
  };
  pushTaxes(balance, 'br.inss', 'br.irrf', false);
  pushTaxes(thirteenth, 'br.inss13', 'br.irrf13', true);

  // Descuentos que no son impuestos: no pueden superar lo que queda por cobrar.
  let available = max(ZERO, sub(gross, sum(deductions.map((d) => d.amount))));
  if (type === 'pedidoDemissao' && adv(input, 'brResignNotice') === 'discounted') {
    // Aviso no cumplido por el trabajador: 30 días de salario (art. 487 §2º CLT), nunca el proporcional.
    const owed = big(round(S));
    const amount = round(min(owed, available));
    available = sub(available, amount);
    deductions.push({
      id: 'br.noticeDiscount', category: 'deduction', amount, applies: true, law: 'art. 487 §2º CLT', tax: 'none', legalName: 'Desconto do aviso prévio',
      formula: { key: 'f.br.noticeDiscount', vars: { salary: sal(S), days: 30 } },
      ...(gt(owed, amount) ? { cap: { key: 'cap.br.discountAvailable', uncapped: round(owed) } } : {}),
    });
  }
  const advanceRaw = adv(input, 'brThirteenthAdvance');
  if (advanceRaw !== '' && gt(advanceRaw, 0)) {
    // Adelanto del 13º (art. 78 Decreto 10.854/2021): se compensa en la rescisión (art. 82, parágrafo único).
    const amount = round(min(advanceRaw, available));
    available = sub(available, amount);
    deductions.push({
      id: 'br.thirteenthAdvance', category: 'deduction', amount, applies: true, law: 'arts. 78 e 82 Decreto 10.854/2021', tax: 'none', legalName: 'Adiantamento do 13º salário',
      formula: { key: 'f.br.thirteenthAdvance', vars: { advance: round(advanceRaw) } },
      ...(gt(advanceRaw, amount) ? { cap: { key: 'cap.br.discountAvailable', uncapped: round(advanceRaw) } } : {}),
    });
  }
  const deducted = sum(deductions.map((d) => d.amount));
  const net = round(sub(gross, deducted));
  warnings.push({ level: 'info', key: 'w.br.irrfAssumptions' });

  /* ---- avisos por tipo ---- */
  if (type === 'semJustaCausa') warnings.push({ level: 'info', key: 'w.br.fgtsWithdraw' });
  if (type === 'acordo') warnings.push({ level: 'info', key: 'w.br.acordoNote' });
  if (type === 'prazoDeterminado') warnings.push({ level: 'info', key: 'w.br.earlyTermination' });
  if (type === 'pedidoDemissao') warnings.push({ level: 'info', key: 'w.br.resignNotice' });
  if (type === 'justaCausa') warnings.push({ level: 'info', key: 'w.br.justaCausaNote' });

  return { country: 'BR', type, currency: 'BRL', seniority, concepts, deductions, gross, deducted, net, warnings, params, rules };
}
