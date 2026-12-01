/* Emiratos Árabes Unidos: gratificación de fin de servicio (end-of-service gratuity), preaviso y vacaciones no disfrutadas.
   Federal Decree-Law No. 33 of 2021 Regulating Labour Relations (en vigor desde el 2-2-2022) y su Reglamento
   (Cabinet Resolution No. 1 of 2022). Fuentes y reformas en params.ts.
   Criterios aplicados (ver también los avisos que ve el usuario):
   · Ámbito: trabajador extranjero a tiempo completo del sector privado sujeto a la ley federal (art. 3). Las zonas francas
     financieras (DIFC, ADGM) tienen leyes propias; los emiratíes cobran el fin de servicio según la ley de pensiones (art. 51.1)
     y los nacionales del CCG suelen estar en el régimen de extensión de la GPSSA. Solo aviso (w.ae.scope). A tiempo parcial la
     gratificación es proporcional a las horas (art. 30 del Reglamento, guía de u.ae): solo aviso (w.ae.partTime).
   · Salario: el usuario indica el salario BASE mensual, sin subsidios (art. 1, "Basic Wage"). La gratificación (art. 51.2 y 51.5)
     y las vacaciones no disfrutadas (art. 29.9) se pagan sobre el salario base; el preaviso, sobre el salario total con subsidios
     (art. 43.2-4 y definición de "Wage" del art. 1), que se pide en opciones avanzadas solo cuando hace falta.
     Si llega un salario anual (enlaces antiguos), se divide entre 12.
   · Salario diario = base mensual / 30: el art. 67 fija el mes en 30 días y el año en 365. Lo confirman las cuotas oficiales del
     sistema de ahorro alternativo (5,83 % del básico al mes en los 5 primeros años = 21/30 de mes al año; 8,33 % después = 30/30).
   · Antigüedad de la gratificación: años completos por aniversario + días desde el último aniversario / 365 (año de 365 días del
     art. 67). Las ausencias sin sueldo no cuentan (art. 51.4): se descuentan retrasando la fecha de inicio esos días.
   · Mínimo 1 año completo de servicio continuo (art. 51.2); cumplido, las fracciones de año se pagan a prorrata (art. 51.3).
   · Tope: 2 años de salario (art. 51.6). Se toma el salario base (24 × base mensual), como el Tribunal Laboral de Abu Dabi en la
     sentencia publicada por Gulf News el 25-1-2026 (base 3900 AED → tope 93 600 AED). Aviso cuando se alcanza (w.ae.capBasic).
   · Ningún tipo de terminación hace perder la gratificación: el art. 51 no prevé excepciones y el art. 39.1.g regula el despido
     disciplinario "conservando el derecho a la gratificación". La dimisión ya no la reduce (la Ley 8/1980 sí lo hacía). La empresa
     puede descontar lo que el trabajador le deba por ley o sentencia (art. 51.7): no se resta, se avisa.
   · Preaviso de 30 a 90 días (art. 43.1). Si la empresa termina el contrato y no se trabaja, paga el salario total de esos días
     (art. 43.3). Si dimite el trabajador sin cumplirlo, la deuda es suya: se avisa con el importe (no es una retención y podría
     dejar el neto en negativo). En los arts. 44 y 45, el acuerdo mutuo y el fin de plazo no hay pago de preaviso.
     En el periodo de prueba (hasta 6 meses, art. 9) el preaviso es otro: 14 días si termina la empresa; 14 días o un mes si
     dimite el trabajador. El campo exige 30-90 días (art. 43.1), así que con menos de 6 meses solo se avisa (w.ae.probation).
   · Contratos indefinidos de la Ley 8/1980: el art. 68.3 permite a la empresa calcular la gratificación con esa ley (lo recoge
     también el resumen de la DDA). No está claro si sigue valiendo para el tiempo anterior a la conversión: se aplica la ley
     actual a todo el periodo y el aviso de dimisión lo explica.
   · Sin impuesto sobre la renta de las personas y sin cotizaciones del trabajador extranjero: neto = bruto (w.ae.noTax). */
import type { CalcInput, Concept, CountryModule, ISODate, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, gt, lt, isDecimal, ZERO } from '../../money';
import { AE_PARAMS } from './params';

type B = ReturnType<typeof big>;

const LAW_IN_FORCE = '2022-02-02';
const DL = 'Decree-Law 33/2021';
/** Tipos en los que el contrato prevé preaviso y el usuario puede decir si se trabaja. */
const NOTICE_TYPES = ['employer', 'resignation'];

export const AE: CountryModule = {
  code: 'AE',
  currency: 'AED',
  officialLanguage: 'en',
  paymentName: 'End-of-service gratuity',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'employer', initiator: 'employer', legalName: 'Termination by the employer with notice', law: `arts. 42(3) and 43 ${DL}`, severance: true, art: 'chart' },
    { id: 'expiry', initiator: 'expiry', legalName: 'Expiry of the fixed-term employment contract', law: `arts. 8 and 42(2) ${DL}`, severance: true, art: 'hourglass' },
    { id: 'mutual', initiator: 'mutual', legalName: 'Termination by written agreement of both parties', law: `art. 42(1) ${DL}`, severance: true, art: 'signature' },
    { id: 'resignation', initiator: 'employee', legalName: 'Resignation by the worker with notice', law: `arts. 42(3) and 43 ${DL}`, severance: true, art: 'door' },
    { id: 'art45', initiator: 'employee', legalName: 'Worker quitting without notice (Article 45)', law: `art. 45 ${DL}`, severance: true, art: 'scales' },
    { id: 'art44', initiator: 'employer', legalName: 'Dismissal without notice (Article 44)', law: `arts. 39 and 44 ${DL}`, severance: true, art: 'gavel' },
  ],
  fields: [
    { id: 'aeLeaveDays', kind: 'number', default: '0', min: 0, max: 365, step: 0.5, unit: 'days' },
    { id: 'aeUnpaidDays', kind: 'integer', default: '0', min: 0, max: 3650, unit: 'days' },
    { id: 'aeNoticeDays', kind: 'integer', default: '30', min: 30, max: 90, unit: 'days', showIf: (i) => NOTICE_TYPES.includes(i.type) },
    { id: 'aeNoticeWorked', kind: 'boolean', default: 'true', showIf: (i) => NOTICE_TYPES.includes(i.type) },
    { id: 'aeTotalWage', kind: 'number', default: '', min: 0, unit: 'currency', showIf: (i) => NOTICE_TYPES.includes(i.type) && i.advanced.aeNoticeWorked === 'false' },
  ],
  params: AE_PARAMS,
  ruleVersions: [{ id: 'AE-FDL33-2021', validFrom: LAW_IN_FORCE, law: 'Federal Decree-Law No. 33 of 2021 Regulating Labour Relations' }],
  calculate,
};

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return AE.fields.find((f) => f.id === id)?.default ?? '';
};

/** Aniversario `n` de una fecha (si es un 29 de febrero, en años no bisiestos se cumple el 1 de marzo). */
function anniversary(start: ISODate, n: number): ISODate {
  const s = D.parse(start);
  const y = s.y + n;
  return s.d <= D.daysInMonth(y, s.m) ? D.iso({ y, m: s.m, d: s.d }) : D.iso({ y, m: s.m + 1, d: 1 });
}

/** Servicio computable para la gratificación: años completos, días desde el último aniversario y años con decimales
    (completos + días / 365, art. 67). Las ausencias sin sueldo retrasan la fecha de inicio (art. 51.4). */
export function serviceYears(start: ISODate, end: ISODate, unpaidDays = 0, daysPerYear = '365'): { full: number; rest: number; years: B } {
  const from = D.addDays(start, unpaidDays);
  const after = D.addDays(end, 1); // el último día trabajado cuenta
  if (from >= after) return { full: 0, rest: 0, years: ZERO };
  let full = D.year(after) - D.year(from);
  while (full > 0 && anniversary(from, full) > after) full--;
  const rest = D.dayNumber(after) - D.dayNumber(anniversary(from, full));
  return { full, rest, years: add(full, div(rest, daysPerYear)) };
}

/** Número con hasta 4 decimales y sin ceros sobrantes ("1.5", "5", "0.0027"), para las fórmulas. */
const short = (v: B): string => v.round(4).toString();

/** Valor decimal de un campo ya validado (acepta "1500", "1500.5" y, por si acaso, notación que entienda Number). */
const dec = (raw: string): B => (isDecimal(raw) ? big(raw.trim()) : big(String(Number(raw) || 0)));

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];
  const perMonth = V.daysPerMonth!;

  /* ---- salario ---- */
  const monthly = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary);
  const daily = div(monthly, perMonth);

  /* ---- antigüedad ---- */
  const seniority = { ...D.diffYMD(start, end), totalDays: D.daysInclusive(start, end) };
  const unpaid = Math.max(0, Math.trunc(Number(adv(input, 'aeUnpaidDays')) || 0));
  const svc = serviceYears(start, end, unpaid, V.daysPerYear!);

  const concepts: Concept[] = [];

  /* 1. Gratificación de fin de servicio (art. 51) */
  {
    const base = { id: 'ae.gratuity', category: 'severance' as const, law: `art. 51 ${DL}`, legalName: 'End-of-service gratuity' };
    if (svc.full < Number(V.gratuityMinYears!)) {
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: 'r.ae.underOneYear', vars: { days: svc.rest } } });
    } else {
      const tier = big(V.gratuityTierYears!);
      const first = min(svc.years, tier);
      const extra = max(ZERO, sub(svc.years, tier));
      const days = add(mul(V.gratuityDaysFirst!, first), mul(V.gratuityDaysAfter!, extra));
      const uncapped = div(mul(monthly, days), perMonth);
      const capAmount = mul(monthly, V.gratuityCapMonths!);
      const capped = gt(uncapped, capAmount);
      const over5 = gt(extra, 0);
      concepts.push({
        ...base, amount: round(capped ? capAmount : uncapped), applies: true, tax: 'exempt',
        formula: {
          key: over5 ? 'f.ae.gratuityOver5' : 'f.ae.gratuity',
          vars: { years: short(svc.years), extra: short(extra), days: short(days), daily: round(daily), monthly: round(monthly) },
        },
        ...(capped ? { cap: { key: 'cap.ae.twoYears', vars: { max: round(capAmount), monthly: round(monthly), months: Number(V.gratuityCapMonths!) }, uncapped: round(uncapped) } } : {}),
      });
      if (capped) warnings.push({ level: 'info', key: 'w.ae.capBasic' });
      warnings.push({ level: 'info', key: 'w.ae.savings' });
    }
    if (unpaid > 0) warnings.push({ level: 'info', key: 'w.ae.unpaidExcluded', vars: { days: unpaid } });
  }

  /* 2. Preaviso no trabajado (art. 43) */
  {
    const base = { id: 'ae.noticePay', category: 'notice' as const, law: `art. 43 ${DL}`, legalName: 'Notice period allowance' };
    const noticeDays = Number(adv(input, 'aeNoticeDays')) || Number(V.noticeMinDays!);
    const worked = adv(input, 'aeNoticeWorked') !== 'false';
    const totalRaw = adv(input, 'aeTotalWage');
    const relevant = NOTICE_TYPES.includes(type) && !worked;
    let total: B = monthly;
    if (relevant && totalRaw !== '') {
      const given = dec(totalRaw);
      if (lt(given, monthly)) warnings.push({ level: 'warn', key: 'w.ae.totalBelowBasic' });
      else total = given;
    }
    if (relevant && totalRaw === '') warnings.push({ level: 'warn', key: 'w.ae.totalWageMissing' });
    const noticeAmount = round(div(mul(total, noticeDays), perMonth));
    if (type === 'employer' && !worked) {
      concepts.push({
        ...base, amount: noticeAmount, applies: true, tax: 'exempt',
        formula: { key: 'f.ae.notice', vars: { days: noticeDays, daily: round(div(total, perMonth)), total: round(total) } },
      });
    } else {
      const reason: Record<string, string> = {
        employer: 'r.ae.noticeWorked', resignation: 'r.ae.noticeResignation', art44: 'r.ae.noticeArt44',
        art45: 'r.ae.noticeArt45', mutual: 'r.ae.noticeMutual', expiry: 'r.ae.noticeExpiry',
      };
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: reason[type] ?? 'r.ae.noticeExpiry', vars: { days: noticeDays } } });
      if (type === 'resignation' && !worked) warnings.push({ level: 'warn', key: 'w.ae.noticeOwed', vars: { days: noticeDays, amount: noticeAmount } });
    }
    // Art. 9.1, 9.3 y 9.4: el periodo de prueba dura como máximo 6 meses y tiene su propio preaviso (14 días o un mes).
    if (NOTICE_TYPES.includes(type) && seniority.years === 0 && seniority.months < 6) warnings.push({ level: 'info', key: 'w.ae.probation' });
  }

  /* 3. Vacaciones anuales no disfrutadas (art. 29.9: con el salario base) */
  {
    const leaveDays = dec(adv(input, 'aeLeaveDays'));
    const applies = gt(leaveDays, 0);
    concepts.push({
      id: 'ae.leave', category: 'vacation', amount: applies ? round(div(mul(monthly, leaveDays), perMonth)) : '0.00', applies,
      law: `art. 29 ${DL}`, tax: applies ? 'exempt' : 'none', legalName: 'Wage for unused annual leave',
      formula: { key: 'f.ae.leave', vars: { days: short(leaveDays), daily: round(daily), monthly: round(monthly) } },
      ...(applies ? {} : { reason: { key: 'r.ae.noLeave' } }),
    });
  }

  /* ---- avisos según el tipo y el ámbito ---- */
  const typeNote: Record<string, string> = {
    employer: 'w.ae.arbitrary', expiry: 'w.ae.expiryNote', mutual: 'w.ae.mutualNote',
    resignation: 'w.ae.resignationNote', art45: 'w.ae.art45Note', art44: 'w.ae.art44Note',
  };
  if (typeNote[type]) warnings.unshift({ level: 'info', key: typeNote[type]! });
  warnings.unshift({ level: 'info', key: 'w.ae.scope' });
  warnings.push({ level: 'info', key: 'w.ae.partTime' });
  warnings.push({ level: 'info', key: 'w.ae.noTax' });
  if (end < LAW_IN_FORCE) warnings.push({ level: 'warn', key: 'w.ae.preLaw' });

  /* ---- totales: sin impuesto sobre la renta ni cotizaciones del trabajador extranjero ---- */
  const gross = sum(concepts.filter((c) => c.applies).map((c) => c.amount));
  return { country: 'AE', type, currency: 'AED', seniority, concepts, deductions: [], gross, deducted: '0.00', net: gross, warnings, params, rules };
}
