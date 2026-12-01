/* Arabia Saudí: liquidación final y end-of-service award.
   Labor Law (Real Decreto M/51 de 23/8/1426H) con la reforma del Real Decreto M/44 de 8/2/1446H, en vigor desde el 19-2-2025
   (180 días después de su publicación en Umm Al-Qura el 23-8-2024). Texto vigente leído en el consolidado del HRSD.
   Criterios aplicados (ver también los avisos que ve el usuario):
   · Salario: el "último salario" del art. 84 es el salario real (actual wage) del art. 2: salario base más todas las
     asignaciones fijas (vivienda, transporte…), comisiones y primas habituales. Las prestaciones en especie (p. ej. vivienda
     facilitada por la empresa) cuentan como máximo por 2 meses de salario base al año salvo que el contrato las valore en más.
     Lo indica el usuario en el campo de salario. "Mes" = 30 días (art. 2): salario diario = mensual / 30.
     Si llega un salario anual (enlaces antiguos) se divide entre 12.
   · Antigüedad: años + meses / 12 + días / 365 de calendario, contando el día de fin. La ley solo dice que las fracciones
     de año se pagan "en proporción" (art. 84); el HRSD no publica la convención de días. Se avisa.
     Calendario: el art. 10 dice que todos los plazos de la ley se cuentan en años de la hégira salvo que el contrato o el
     reglamento interno digan otra cosa. Se usan años gregorianos y se avisa (w.sa.hijri): con años de la hégira
     (≈ 354,37 días) la antigüedad sale ≈ 3,07 % mayor y los umbrales de 2, 5 y 10 años llegan ≈ 22, 54 y 109 días antes.
   · End-of-service award (art. 84): ½ mes de salario por año de los 5 primeros y 1 mes por cada año siguiente.
     Se paga entero en toda terminación distinta de la dimisión (infografía del HRSD) salvo el despido del art. 80.
     Dimisión (art. 85): nada con menos de 2 años; 1/3 de 2 a 5 años (5 incluidos); 2/3 de más de 5 a menos de 10;
     entero con 10 o más. Excepciones del art. 87 (fuerza mayor; trabajadora dentro de los 6 meses siguientes a su contrato
     de matrimonio o de los 3 meses siguientes al parto): award entero.
   · Indemnización del art. 77 (texto de M/46 de 1436H, no cambió en 2025): terminación por causa no legítima. Indefinido:
     15 días de salario por año de servicio (fracciones en proporción, criterio de los tribunales, con aviso); temporal: los
     salarios del tiempo que faltaba. En ambos casos, como mínimo 2 meses de salario. Si el contrato fija su propia
     indemnización, prevalece esa (aviso).
   · Preaviso (art. 75 reformado): contrato indefinido con salario mensual, 60 días si termina la empresa y 30 si termina el
     trabajador. Si no se respeta, se paga el salario de ese periodo (art. 76). Solo se calcula el que debe la empresa.
   · Vacaciones no disfrutadas (arts. 109 y 111): 21 días al año, 30 desde 5 años seguidos; se pagan al terminar.
     El usuario indica los días pendientes (por defecto 0).
   · No hay impuesto sobre la renta de los salarios (la Income Tax Law grava sociedades y no residentes). GOSI: solo los
     saudíes cotizan como trabajadores (pensiones + SANED) y solo sobre el salario del último mes; el award, el preaviso,
     la indemnización y las vacaciones no forman parte del salario de cotización (salario base + vivienda). */
import type { CalcInput, Concept, CountryModule, ISODate, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, lt, ZERO } from '../../money';
import { SA_PARAMS } from './params';

type B = ReturnType<typeof big>;

/* Constantes del Labor Law (texto vigente). */
const MONTH_DAYS = 30; // art. 2: "mes" = 30 días
const AWARD_FIRST_YEARS = 5; // art. 84: ½ mes por año de los 5 primeros, 1 mes por cada año siguiente
const RESIGN_MIN_YEARS = 2; // art. 85
const RESIGN_THIRD_UPTO = 5; // art. 85: 1/3 si no supera 5 años
const RESIGN_FULL_FROM = 10; // art. 85: entero desde 10 años
const ART77_DAYS_PER_YEAR = 15; // art. 77.1
const ART77_MIN_MONTHS = 2; // art. 77.3
const NOTICE_EMPLOYER_DAYS = 60; // art. 75.1.b (reforma 2025; ya eran 60 días con el texto de 1436H para salario mensual)
const NOTICE_EMPLOYEE_DAYS = 30; // art. 75.1.a (reforma 2025)
const LEAVE_DAYS = 21; // art. 109.1
const LEAVE_DAYS_AFTER_5 = 30; // art. 109.1, tras 5 años seguidos con la misma empresa
const PROBATION_MAX_DAYS = 180; // art. 53: el periodo de prueba no puede pasar de 180 días
const REFORM_2025: ISODate = '2025-02-19';

const LAW = 'Labor Law';

export const SA: CountryModule = {
  code: 'SA',
  currency: 'SAR',
  officialLanguage: 'en',
  paymentName: 'End-of-service award',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'unfair', initiator: 'employer', legalName: 'Termination by the employer for an illegitimate reason', law: `arts. 77 and 84 ${LAW}`, severance: true, art: 'scales' },
    { id: 'employer', initiator: 'employer', legalName: 'Termination by the employer for a legitimate reason', law: `arts. 74, 75 and 84 ${LAW}`, severance: true, art: 'chart' },
    { id: 'article81', initiator: 'employee', legalName: 'Leaving work without notice under Article 81', law: `arts. 81 and 84 ${LAW}`, severance: true, art: 'scales' },
    { id: 'expiry', initiator: 'expiry', legalName: 'Expiry of a fixed-term contract', law: `arts. 74(2) and 84 ${LAW}`, severance: true, art: 'hourglass' },
    { id: 'mutual', initiator: 'mutual', legalName: 'Termination by agreement of both parties', law: `arts. 74(1) and 84 ${LAW}`, severance: true, art: 'signature' },
    { id: 'resignation', initiator: 'employee', legalName: 'Resignation', law: `arts. 85 and 87 ${LAW}`, severance: true, art: 'door' },
    { id: 'article80', initiator: 'employer', legalName: 'Termination under Article 80', law: `art. 80 ${LAW}`, severance: false, art: 'gavel' },
  ],
  fields: [
    { id: 'saContract', kind: 'select', default: 'indefinite', options: ['indefinite', 'fixed'], showIf: (i) => ['unfair', 'employer', 'resignation'].includes(i.type) },
    { id: 'saRemainingMonths', kind: 'number', default: '0', min: 0, max: 600, step: 0.5, unit: 'months', showIf: (i) => i.type === 'unfair' && i.advanced.saContract === 'fixed' },
    { id: 'saNoticeGiven', kind: 'boolean', default: 'true', showIf: (i) => (i.type === 'unfair' || i.type === 'employer') && (i.advanced.saContract ?? 'indefinite') === 'indefinite' },
    { id: 'saResignReason', kind: 'select', default: 'ordinary', options: ['ordinary', 'forceMajeure', 'marriage', 'childbirth'], showIf: (i) => i.type === 'resignation' },
    { id: 'saLeaveDays', kind: 'number', default: '0', min: 0, max: 400, step: 0.5, unit: 'days' },
    { id: 'saSalaryDays', kind: 'integer', default: '', min: 0, max: 30, unit: 'days' },
    { id: 'saSaudi', kind: 'boolean', default: 'false' },
    { id: 'saGosiScheme', kind: 'select', default: 'legacy', options: ['legacy', 'new'], showIf: (i) => i.advanced.saSaudi === 'true' },
    { id: 'saGosiWage', kind: 'number', default: '', min: 0, max: 500000, unit: 'currency', showIf: (i) => i.advanced.saSaudi === 'true' },
  ],
  params: SA_PARAMS,
  ruleVersions: [
    // Antes del 19-2-2025: texto con las reformas hasta M/5 de 1442H (art. 75 de M/46 de 1436H, sin art. 79 bis).
    { id: 'SA-LL-1436', validFrom: '2015-01-01', validTo: '2025-02-18', law: 'Labor Law, Royal Decree M/51 of 23/8/1426H, as amended up to Royal Decree M/5 of 7/1/1442H' },
    // Reforma de 2025: preaviso de 60/30 días (art. 75), dimisión y su aceptación (arts. 2, 74 y 79 bis).
    { id: 'SA-LL-2025', validFrom: REFORM_2025, law: 'Royal Decree M/44 of 8/2/1446H (in force 19-2-2025)' },
  ],
  calculate,
};

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return SA.fields.find((f) => f.id === id)?.default ?? '';
};

/** Días de salario del último mes si el usuario no los indica: mes completo = 30 (art. 2). */
export function autoSalaryDays(start: ISODate, end: ISODate): number {
  const from = D.maxDate(start, D.firstOfMonth(end));
  const e = D.parse(end);
  if (e.d === D.daysInMonth(e.y, e.m) && D.day(from) === 1) return MONTH_DAYS;
  return Math.min(MONTH_DAYS, D.daysInclusive(from, end));
}

/** Años de servicio con fracción: años + meses / 12 + días / 365 (de calendario, contando el día de fin). */
export function serviceYears(start: ISODate, end: ISODate): B {
  const { years, months, days } = D.diffYMD(start, end);
  return add(add(years, div(months, 12)), div(days, 365));
}

/** Award entero del art. 84 con el salario mensual y los años de servicio. */
export function fullAward(monthly: B, years: B): B {
  const first = min(years, AWARD_FIRST_YEARS);
  const rest = max(ZERO, sub(years, AWARD_FIRST_YEARS));
  return add(mul(mul(monthly, '0.5'), first), mul(monthly, rest));
}

/** Parte del award que corresponde en la dimisión (art. 85): 0, 1/3, 2/3 o 1. */
export function resignationShare(years: B): { num: number; den: number } {
  if (lt(years, RESIGN_MIN_YEARS)) return { num: 0, den: 1 };
  if (!gt(years, RESIGN_THIRD_UPTO)) return { num: 1, den: 3 };
  if (lt(years, RESIGN_FULL_FROM)) return { num: 2, den: 3 };
  return { num: 1, den: 1 };
}

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];

  /* ---- salario ---- */
  const monthly = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary);
  const daily = div(monthly, MONTH_DAYS);
  const contract = type === 'expiry' ? 'fixed' : adv(input, 'saContract') === 'fixed' ? 'fixed' : 'indefinite';

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };
  const years = serviceYears(start, end);
  const yearsTxt = round(years, 4);
  const fractional = ymd.months > 0 || ymd.days > 0;

  const concepts: Concept[] = [];

  /* 1. Salario de los días trabajados del último mes (art. 88: se liquida con lo demás) */
  const salaryRaw = adv(input, 'saSalaryDays');
  const salaryDays = salaryRaw !== '' ? Number(salaryRaw) : autoSalaryDays(start, end);
  {
    const applies = salaryDays > 0;
    concepts.push({
      id: 'sa.salaryDays', category: 'salary', amount: applies ? round(mul(daily, salaryDays)) : '0.00', applies, law: `arts. 2 and 88 ${LAW}`,
      tax: 'conditional', legalName: 'Wages for days worked', taxNote: { key: 'tax.sa.salaryGosi' },
      formula: { key: 'f.sa.salaryDays', vars: { monthly: round(monthly), daily: round(daily), days: salaryDays } },
      ...(applies ? {} : { reason: { key: 'r.sa.salaryPaid' } }),
    });
  }

  /* 2. Vacaciones devengadas y no disfrutadas (arts. 109 y 111) */
  {
    const leaveDays = big(adv(input, 'saLeaveDays') || '0');
    const applies = gt(leaveDays, 0);
    const entitled = ymd.years >= AWARD_FIRST_YEARS ? LEAVE_DAYS_AFTER_5 : LEAVE_DAYS;
    concepts.push({
      id: 'sa.leave', category: 'vacation', amount: applies ? round(mul(daily, leaveDays)) : '0.00', applies, law: `arts. 109 and 111 ${LAW}`,
      tax: 'exempt', legalName: 'Pay for accrued annual leave', taxNote: { key: 'tax.sa.noGosi' },
      formula: { key: 'f.sa.leave', vars: { days: leaveDays.toString(), daily: round(daily), monthly: round(monthly) } },
      ...(applies ? {} : { reason: { key: 'r.sa.noLeave', vars: { entitled } } }),
    });
  }

  /* 3. Preaviso no respetado por la empresa (arts. 75 y 76) */
  if (type === 'unfair' || type === 'employer' || type === 'article80') {
    const base = { id: 'sa.notice', category: 'notice' as const, law: `arts. 75 and 76 ${LAW}`, legalName: 'Compensation for the notice period' };
    const formula = { key: 'f.sa.notice', vars: { days: NOTICE_EMPLOYER_DAYS, daily: round(daily) } };
    if (type === 'article80') {
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', law: `art. 80 ${LAW}`, reason: { key: 'r.sa.noticeArt80' } });
    } else if (contract === 'fixed') {
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: 'r.sa.noticeFixed' } });
    } else if (adv(input, 'saNoticeGiven') !== 'false') {
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: 'r.sa.noticeGiven', vars: { days: NOTICE_EMPLOYER_DAYS } } });
    } else {
      concepts.push({ ...base, amount: round(mul(daily, NOTICE_EMPLOYER_DAYS)), applies: true, tax: 'exempt', taxNote: { key: 'tax.sa.noGosi' }, formula });
    }
  }

  /* 4. End-of-service award (arts. 84, 85 y 87) */
  concepts.push(award(input, monthly, years, yearsTxt, warnings));

  /* 5. Indemnización por terminación sin causa legítima (art. 77) */
  concepts.push(art77(input, contract, monthly, daily, years, yearsTxt, fractional, warnings));

  /* ---- totales ---- */
  const applied = concepts.filter((c) => c.applies);
  const gross = sum(applied.map((c) => c.amount));

  /* ---- GOSI del trabajador saudí sobre el salario del último mes ---- */
  const deductions: Concept[] = [];
  if (adv(input, 'saSaudi') === 'true') {
    const legacy = adv(input, 'saGosiScheme') !== 'new';
    const annuity = legacy ? V.gosiAnnuityLegacy! : V.gosiAnnuityNew!;
    const saned = legacy ? V.gosiSanedLegacy! : V.gosiSanedNew!;
    const rate = add(annuity, saned);
    const wageRaw = adv(input, 'saGosiWage');
    const gosiWage = wageRaw !== '' && gt(wageRaw, 0) ? big(wageRaw) : monthly;
    if (wageRaw === '') warnings.push({ level: 'info', key: 'w.sa.gosiWageAssumed' });
    const capped = gt(gosiWage, V.gosiMaxWage!);
    const wage = capped ? big(V.gosiMaxWage!) : gosiWage;
    const base = div(mul(wage, salaryDays), MONTH_DAYS);
    if (gt(base, 0)) {
      deductions.push({
        id: 'sa.gosi', category: 'deduction', amount: round(pct(base, rate)), applies: true, law: legacy ? 'Social Insurance Law (1421H) and SANED Law' : 'Social Insurance Law (1445H)', tax: 'none',
        formula: { key: 'f.sa.gosi', vars: { wage: round(wage), days: salaryDays, base: round(base), rate: rate.toString(), annuity, saned } },
        ...(capped ? { cap: { key: 'cap.sa.gosiMax', vars: { max: V.gosiMaxWage! }, uncapped: round(pct(div(mul(gosiWage, salaryDays), MONTH_DAYS), rate)) } } : {}),
      });
      warnings.push({ level: 'info', key: 'w.sa.gosiNote' });
      if (!legacy) warnings.push({ level: 'info', key: 'w.sa.gosiNew', vars: { annuity } });
    }
  }
  const deducted = sum(deductions.map((d) => d.amount));
  const net = round(sub(gross, deducted));

  /* ---- avisos ---- */
  if (seniority.totalDays <= PROBATION_MAX_DAYS && type !== 'article80') warnings.push({ level: 'info', key: 'w.sa.probation', vars: { days: PROBATION_MAX_DAYS } });
  if (fractional && concepts.some((c) => c.id === 'sa.award' && c.applies)) warnings.push({ level: 'info', key: 'w.sa.fractions' });
  // Art. 10: plazos en años de la hégira salvo pacto; aquí, años gregorianos. No afecta al despido del art. 80 (sin award ni art. 77).
  if (type !== 'article80') warnings.push({ level: 'info', key: 'w.sa.hijri' });
  if (rules.id === 'SA-LL-1436') warnings.push({ level: 'info', key: 'w.sa.preReform' });
  if (type === 'unfair') warnings.push({ level: 'info', key: 'w.sa.unfairNote' });
  if (type === 'employer' && contract === 'fixed') warnings.push({ level: 'warn', key: 'w.sa.employerFixed' });
  if (type === 'article81') warnings.push({ level: 'info', key: 'w.sa.art81Note' });
  if (type === 'mutual') warnings.push({ level: 'info', key: 'w.sa.mutualNote' });
  if (type === 'expiry') warnings.push({ level: 'info', key: 'w.sa.expiryNote' });
  if (type === 'article80') warnings.push({ level: 'info', key: 'w.sa.art80Note' });
  // El preaviso de 30 días del trabajador y el art. 79 bis son de la reforma de 2025; antes lo cubre w.sa.preReform.
  if (type === 'resignation' && rules.id !== 'SA-LL-1436') {
    if (contract === 'indefinite') warnings.push({ level: 'info', key: 'w.sa.resignNotice', vars: { days: NOTICE_EMPLOYEE_DAYS } });
    else warnings.push({ level: 'info', key: 'w.sa.resignFixed' });
  }

  return { country: 'SA', type, currency: 'SAR', seniority, concepts, deductions, gross, deducted, net, warnings, params, rules };
}

/** End-of-service award según el tipo de terminación. */
function award(input: CalcInput, monthly: B, years: B, yearsTxt: string, warnings: Warning[]): Concept {
  const base = { id: 'sa.award', category: 'severance' as const, legalName: 'End-of-service award' };
  const paid = { ...base, applies: true, tax: 'exempt' as const, taxNote: { key: 'tax.sa.awardNoGosi' } };
  const full = fullAward(monthly, years);
  const over5 = gt(years, AWARD_FIRST_YEARS);
  const vars = {
    monthly: round(monthly), years: yearsTxt,
    y1: round(min(years, AWARD_FIRST_YEARS), 4), y2: round(max(ZERO, sub(years, AWARD_FIRST_YEARS)), 4), full: round(full),
  };
  const fullConcept = (law: string): Concept => ({ ...paid, amount: round(full), law, formula: { key: over5 ? 'f.sa.awardOver5' : 'f.sa.awardUpTo5', vars } });

  switch (input.type) {
    case 'article80':
      return { ...base, amount: '0.00', applies: false, tax: 'none', law: `art. 80 ${LAW}`, reason: { key: 'r.sa.awardArt80' } };
    case 'resignation': {
      const reason = adv(input, 'saResignReason');
      if (reason === 'forceMajeure' || reason === 'marriage' || reason === 'childbirth') {
        warnings.push({ level: 'info', key: reason === 'forceMajeure' ? 'w.sa.art87ForceMajeure' : reason === 'marriage' ? 'w.sa.art87Marriage' : 'w.sa.art87Childbirth' });
        return fullConcept(`arts. 84 and 87 ${LAW}`);
      }
      const share = resignationShare(years);
      if (share.num === 0) {
        return { ...base, amount: '0.00', applies: false, tax: 'none', law: `art. 85 ${LAW}`, reason: { key: 'r.sa.resignUnder2', vars: { years: yearsTxt } } };
      }
      if (share.den === 1) return fullConcept(`arts. 84 and 85 ${LAW}`);
      return {
        ...paid, amount: round(div(mul(full, share.num), share.den)), law: `arts. 84 and 85 ${LAW}`,
        formula: { key: over5 ? 'f.sa.awardShareOver5' : 'f.sa.awardShareUpTo5', vars: { ...vars, share: `${share.num}/${share.den}` } },
      };
    }
    case 'article81':
      return fullConcept(`arts. 81 and 84 ${LAW}`);
    case 'expiry':
      return fullConcept(`arts. 74(2) and 84 ${LAW}`);
    case 'mutual':
      return fullConcept(`arts. 74(1) and 84 ${LAW}`);
    default:
      return fullConcept(`art. 84 ${LAW}`);
  }
}

/** Indemnización del art. 77: solo en la terminación por la empresa sin causa legítima. */
function art77(input: CalcInput, contract: string, monthly: B, daily: B, years: B, yearsTxt: string, fractional: boolean, warnings: Warning[]): Concept {
  const base = { id: 'sa.art77', category: 'severance' as const, law: `art. 77 ${LAW}`, legalName: 'Compensation for termination for an illegitimate reason' };
  if (input.type !== 'unfair') {
    const reasons: Record<string, string> = {
      employer: 'r.sa.art77Legit', article80: 'r.sa.art77Art80', article81: 'r.sa.art77Art81', expiry: 'r.sa.art77Expiry', mutual: 'r.sa.art77Mutual', resignation: 'r.sa.art77Resignation',
    };
    return { ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: reasons[input.type] ?? 'r.sa.art77Legit' } };
  }
  const minimum = mul(monthly, ART77_MIN_MONTHS);
  const common = { ...base, applies: true, tax: 'exempt' as const, taxNote: { key: 'tax.sa.noGosi' } };
  if (contract === 'fixed') {
    const months = big(adv(input, 'saRemainingMonths') || '0');
    const calc = mul(monthly, months);
    const useMin = lt(calc, minimum);
    return {
      ...common, amount: round(useMin ? minimum : calc), law: `art. 77(2) and (3) ${LAW}`,
      formula: { key: useMin ? 'f.sa.art77FixedMin' : 'f.sa.art77Fixed', vars: { months: months.toString(), monthly: round(monthly), calc: round(calc), min: ART77_MIN_MONTHS } },
    };
  }
  const calc = mul(mul(daily, ART77_DAYS_PER_YEAR), years);
  const useMin = lt(calc, minimum);
  // Las fracciones de año se cuentan en proporción; solo importa cuando se supera el mínimo de 2 meses (más de 4 años).
  if (!useMin && fractional) warnings.push({ level: 'info', key: 'w.sa.art77Fraction' });
  return {
    ...common, amount: round(useMin ? minimum : calc), law: `art. 77(1) and (3) ${LAW}`,
    formula: { key: useMin ? 'f.sa.art77IndefiniteMin' : 'f.sa.art77Indefinite', vars: { days: ART77_DAYS_PER_YEAR, daily: round(daily), years: yearsTxt, calc: round(calc), monthly: round(monthly), min: ART77_MIN_MONTHS } },
  };
}
