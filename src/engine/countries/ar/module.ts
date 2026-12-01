/* Argentina: liquidación final e indemnización por despido.
   Ley de Contrato de Trabajo 20.744 (LCT) en dos versiones, elegidas por la fecha de fin:
   · hasta el 5-3-2026: arts. 231, 233 y 245 según la Ley 25.877 y piso del 67 % de la CSJN en "Vizzoti" (2004);
   · desde el 6-3-2026: Ley 27.802 de Modernización Laboral (B.O. 6-3-2026, vigente desde su publicación, art. 217).

   Qué cambia la Ley 27.802 y cómo se refleja aquí:
   · art. 48 → art. 231.b LCT: en el período de prueba ya no hay preaviso (antes, 15 días).
   · art. 51 → art. 245 LCT: la base es solo la remuneración mensual (sin aguinaldo, vacaciones ni premios no mensuales;
     variables mensuales promediadas); el piso del 67 % pasa a la ley; los topes los calculan los firmantes del convenio;
     el mínimo de 1 mes se calcula "sobre la base del sistema del artículo" (con tope). Antes, sobre la mejor remuneración
     del primer párrafo, sin tope.
   · art. 28 → art. 95 LCT: despido antes de que venza un plazo fijo = indemnizaciones con la antigüedad que se habría
     alcanzado al final del plazo pactado. Antes: indemnizaciones más daños y perjuicios del derecho común.
   · arts. 49 y 50 → arts. 240 y 241 LCT: forma de la renuncia y del mutuo acuerdo (no cambian importes).
   Entre el 30-3 y el 22-4-2026 una cautelar (JNT n.º 63, causa CGT) suspendió buena parte de la ley; la Sala VIII de la
   CNAT le dio efecto suspensivo a la apelación el 23-4-2026, la causa pasó al fuero contencioso administrativo federal,
   que levantó la cautelar en mayo (confirmado por la Sala IV en julio de 2026). El fondo sigue pendiente. Fuentes: prensa
   (Infobae, Perfil, iProfesional); no se ha localizado la resolución en un sitio judicial oficial. Se aplica la ley y se
   avisa (w.ar.reform y, para despidos de esas fechas, w.ar.reformSuspended). */
import type { CalcInput, Concept, CountryModule, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, lt, ZERO, type Num } from '../../money';
import { AR_PARAMS } from './params';

export const REFORM_27802 = '2026-03-06';
const SUSPENSION_FROM = '2026-03-30'; // cautelar del Juzgado Nacional del Trabajo n.º 63 (CGT c/ Estado Nacional)
const SUSPENSION_TO = '2026-04-22'; // el 23-4-2026 la Sala VIII de la CNAT concedió efecto suspensivo a la apelación
const LEY_27742_FROM = '2024-07-09'; // Ley 27.742 (B.O. 8-7-2024): período de prueba de 6 meses (art. 92 bis LCT)

const RULES_PRE: RuleVersion = {
  id: 'AR-LCT-25877', validFrom: '1976-05-13', validTo: '2026-03-05',
  law: 'LCT 20.744 antes de la Ley 27.802 (arts. 231, 233 y 245 según Ley 25.877; piso del 67 % de CSJN "Vizzoti")',
};
const RULES_POST: RuleVersion = {
  id: 'AR-LCT-27802', validFrom: REFORM_27802,
  law: 'LCT 20.744 con la Ley 27.802 de Modernización Laboral (B.O. 6-3-2026)',
};

const SEVERANCE_TYPES = ['sinCausa', 'plazoFijo'];

/* ---------- utilidades de fechas ---------- */
const addMonths = (s: string, n: number): string => {
  const p = D.parse(s);
  const total = p.y * 12 + (p.m - 1) + n;
  const y = Math.floor(total / 12), m = (total % 12) + 1;
  return D.iso({ y, m, d: Math.min(p.d, D.daysInMonth(y, m)) });
};
/** Fecha legible para los avisos (dd/mm/aaaa). */
const dmy = (s: string): string => { const p = D.parse(s); return `${String(p.d).padStart(2, '0')}/${String(p.m).padStart(2, '0')}/${p.y}`; };
type YMD = { years: number; months: number; days: number };
/** ¿La antigüedad supera `n` años? ("no exceda de cinco años" = hasta 5 años justos). */
const over = (s: YMD, n: number): boolean => s.years > n || (s.years === n && (s.months > 0 || s.days > 0));
/** Años del art. 245: cada año y la fracción mayor de 3 meses. 3 meses justos no cuentan. */
const computableYears = (s: YMD): number => s.years + (s.months > 3 || (s.months === 3 && s.days > 0) ? 1 : 0);
/** Días de lunes a viernes (5) o de lunes a sábado (6) entre dos fechas, ambas incluidas. */
function countWorkdays(from: string, to: string, perWeek: number): number {
  let c = 0;
  for (let i = D.dayNumber(from), b = D.dayNumber(to); i <= b; i++) if ((i + 3) % 7 < perWeek) c++; // 1-1-1970 fue jueves
  return c;
}
/** Entró ese mismo año y no llegó a la mitad del año natural (arts. 151 y 153: aproximación por días naturales). */
const art153 = (start: string, end: string): boolean => {
  const y = D.year(end);
  return start >= `${y}-01-01` && D.daysInclusive(start, end) * 2 < D.daysInYear(y);
};
const datesOk = (i: CalcInput): boolean => D.isISODate(i.start) && D.isISODate(i.end) && i.start <= i.end;

export const AR: CountryModule = {
  code: 'AR',
  currency: 'ARS',
  officialLanguage: 'es',
  paymentName: 'Liquidación final',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'sinCausa', initiator: 'employer', legalName: 'Despido sin justa causa', law: 'arts. 231-233 y 245 LCT', severance: true, art: 'scales' },
    { id: 'plazoFijo', initiator: 'expiry', legalName: 'Vencimiento del contrato a plazo fijo', law: 'arts. 93-95 y 250 LCT', severance: true, art: 'hourglass' },
    { id: 'conCausa', initiator: 'employer', legalName: 'Despido con justa causa', law: 'art. 242 LCT', severance: false, art: 'gavel' },
    { id: 'renuncia', initiator: 'employee', legalName: 'Renuncia', law: 'art. 240 LCT', severance: false, art: 'door' },
    { id: 'mutuoAcuerdo', initiator: 'mutual', legalName: 'Extinción por mutuo acuerdo', law: 'art. 241 LCT', severance: false, art: 'signature' },
  ],
  fields: [
    { id: 'arBestSalary', kind: 'number', default: '', min: 0, unit: 'currency', showIf: (i) => SEVERANCE_TYPES.includes(i.type) },
    { id: 'arCctCap', kind: 'number', default: '', min: 0, unit: 'currency', showIf: (i) => SEVERANCE_TYPES.includes(i.type) },
    { id: 'arNoticeGiven', kind: 'boolean', default: 'false', showIf: (i) => i.type === 'sinCausa' },
    { id: 'arFixedTermMonths', kind: 'integer', default: '', min: 1, max: 60, unit: 'months', showIf: (i) => i.type === 'sinCausa' },
    { id: 'arTrialMonths', kind: 'integer', default: '6', min: 0, max: 12, unit: 'months', showIf: (i) => i.type === 'sinCausa' && !i.advanced.arFixedTermMonths },
    { id: 'arFixedNotice', kind: 'boolean', default: 'true', showIf: (i) => i.type === 'plazoFijo' },
    { id: 'arVacTaken', kind: 'integer', default: '0', min: 0, max: 35, unit: 'days' },
    { id: 'arWeekDays', kind: 'select', default: '5', options: ['5', '6'], showIf: (i) => datesOk(i) && art153(i.start, i.end) },
    { id: 'arWithholding', kind: 'percent', default: '', min: 0, max: 35, unit: 'percent' },
  ],
  params: AR_PARAMS,
  ruleVersions: [RULES_PRE, RULES_POST],
  calculate,
};

/** Valor que ha escrito el usuario ('' si nada). */
const raw = (i: CalcInput, id: string): string => (i.advanced[id] ?? '').trim();
/** Valor del usuario o el de por defecto. */
const adv = (i: CalcInput, id: string): string => raw(i, id) || (AR.fields.find((f) => f.id === id)?.default ?? '');

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const post = rules.id === RULES_POST.id;
  const warnings: Warning[] = [];

  /* ---- salario mensual ----
     El país solo acepta salario mensual. Si llega uno anual (enlaces antiguos) se divide entre 13:
     en Argentina el bruto anual incluye el aguinaldo, que es 1/12 de lo cobrado en el año (art. 121 LCT). */
  const monthly = input.salaryUnit === 'year' ? div(input.salary, 13) : big(input.salary);
  if (input.salaryUnit === 'year') warnings.push({ level: 'info', key: 'w.ar.yearUnit', vars: { monthly: round(monthly) } });
  const monthlyTxt = round(monthly);

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };

  /* ---- despido antes del vencimiento de un plazo fijo (art. 95 LCT) ---- */
  let agreedEnd: string | null = null;
  const ftRaw = raw(input, 'arFixedTermMonths');
  if (type === 'sinCausa' && ftRaw !== '') {
    const ae = D.addDays(addMonths(start, Number(ftRaw)), -1);
    if (ae > end) agreedEnd = ae;
    else warnings.push({ level: 'warn', key: 'w.ar.fixedTermPast', vars: { date: dmy(ae) } });
  }

  /* ---- período de prueba (art. 92 bis LCT) ----
     6 meses desde la Ley 27.742 (contratos desde el 9-7-2024, Decreto 847/2024 art. 4); 3 meses antes (Ley 25.877). El convenio puede ampliarlo
     (8 o 12 meses en empresas pequeñas). No existe en los contratos a plazo fijo. */
  const trialRaw = raw(input, 'arTrialMonths');
  const trialMonths = agreedEnd ? 0 : trialRaw !== '' ? Number(trialRaw) : start < LEY_27742_FROM ? 3 : 6;
  const trialLast = trialMonths > 0 ? D.addDays(addMonths(start, trialMonths), -1) : null;
  const inTrial = type === 'sinCausa' && trialLast !== null && end <= trialLast;
  if (inTrial) warnings.push({ level: 'info', key: post ? 'w.ar.trialPost' : 'w.ar.trialPre', vars: { months: trialMonths, date: dmy(trialLast!) } });

  /* Antigüedad para las indemnizaciones: con la Ley 27.802, en el despido anticipado de un plazo fijo, la que se habría
     alcanzado al final del plazo pactado ("a ese solo efecto", art. 95). También fija la duración del preaviso. */
  const sevYmd: YMD = post && agreedEnd ? D.diffYMD(start, agreedEnd) : ymd;
  if (agreedEnd) warnings.push(post
    ? { level: 'info', key: 'w.ar.fixedEarlyPost', vars: { date: dmy(agreedEnd), years: sevYmd.years, months: sevYmd.months } }
    : { level: 'warn', key: 'w.ar.fixedEarlyPre', vars: { date: dmy(agreedEnd) } });

  const e = D.parse(end);
  const dim = D.daysInMonth(e.y, e.m);
  const concepts: Concept[] = [];

  /* 1. Días trabajados del mes de salida */
  const salaryDays = (() => {
    const fromDay = D.year(start) === e.y && D.month(start) === e.m ? D.day(start) : 1;
    const days = e.d - fromDay + 1;
    const amount = round(div(mul(monthly, days), dim));
    concepts.push({
      id: 'ar.salaryDays', category: 'salary', amount, applies: true, law: 'arts. 103 y 255 bis LCT', tax: 'taxable',
      formula: { key: 'f.ar.salaryDays', vars: { monthly: monthlyTxt, days, dim } },
    });
    return amount;
  })();

  /* 2. Aguinaldo (SAC) proporcional: 50 % de la mejor remuneración del semestre × tiempo trabajado en él
        (art. 123 LCT, Ley 23.041 y Decreto 1078/1984). Se toma el salario indicado como la mejor remuneración del semestre. */
  const h1 = e.m <= 6;
  const semStart = h1 ? `${e.y}-01-01` : `${e.y}-07-01`;
  const semDays = D.daysInclusive(semStart, h1 ? `${e.y}-06-30` : `${e.y}-12-31`);
  const semWorked = D.daysInclusive(D.maxDate(start, semStart), end);
  const sac = round(div(mul(mul(monthly, '0.5'), semWorked), semDays));
  concepts.push({
    id: 'ar.sac', category: 'bonus', amount: sac, applies: true, law: 'arts. 121-123 LCT, Ley 23.041', tax: 'taxable',
    legalName: 'Sueldo anual complementario (aguinaldo)',
    formula: { key: 'f.ar.sac', vars: { monthly: monthlyTxt, days: semWorked, semDays } },
  });

  /* 3. Vacaciones no gozadas (art. 156 LCT): salario del descanso "proporcional a la fracción del año trabajada".
        Días según la antigüedad al 31-12 del año (art. 150, último párrafo): 14 / 21 / 28 / 35, × días trabajados / días del año.
        Ingreso en el mismo año sin llegar a la mitad de sus días hábiles (art. 151): 1 día por cada 20 de trabajo efectivo
        (art. 153). La doctrina no es unánime en quien viene de años anteriores y sale antes de mitad de año: se aplica la
        proporción del art. 156 (criterio de la práctica habitual) y se avisa con el resultado del art. 153.
        La mitad se aproxima con días naturales y el trabajo efectivo con días de lunes a viernes (o a sábado).
        Valor del día: sueldo mensual / 25 (art. 155.a). */
  const vac = (() => {
    const sen31 = D.diffYMD(start, `${e.y}-12-31`);
    const entitled = over(sen31, 20) ? 35 : over(sen31, 10) ? 28 : over(sen31, 5) ? 21 : 14;
    const from = D.maxDate(start, `${e.y}-01-01`);
    const worked = D.daysInclusive(from, end);
    const diy = D.daysInYear(e.y);
    const lessThanHalf = worked * 2 < diy;
    const short = lessThanHalf && start >= `${e.y}-01-01`; // art. 153
    const proportional = div(mul(entitled, worked), diy);
    const effective = lessThanHalf ? countWorkdays(from, end, adv(input, 'arWeekDays') === '6' ? 6 : 5) : 0;
    const by153 = div(effective, 20);
    const accrued = short ? by153 : proportional;
    const taken = Number(adv(input, 'arVacTaken')) || 0;
    const pending = max(ZERO, sub(accrued, taken));
    const daily = div(monthly, 25);
    const applies = gt(pending, 0);
    if (short) warnings.push({ level: 'info', key: 'w.ar.vacation153', vars: { worked, alt: round(proportional), entitled } });
    else if (lessThanHalf) warnings.push({ level: 'info', key: 'w.ar.vacationProportional', vars: { worked, alt: round(by153) } });
    concepts.push({
      id: 'ar.vacation', category: 'vacation', amount: applies ? round(mul(pending, daily)) : '0.00', applies,
      law: 'arts. 150-156 LCT', tax: 'taxedOnly', legalName: 'Indemnización por vacaciones no gozadas',
      taxNote: { key: 'tax.ar.vacation' },
      formula: short
        ? { key: 'f.ar.vacation153', vars: { effective, accrued: round(accrued), taken, pending: round(pending), daily: round(daily), monthly: monthlyTxt } }
        : { key: 'f.ar.vacation', vars: { entitled, worked, diy, accrued: round(accrued), taken, pending: round(pending), daily: round(daily), monthly: monthlyTxt } },
      ...(applies ? {} : { reason: { key: 'r.ar.vacationTaken', vars: { accrued: round(accrued), taken } } }),
    });
    return applies ? concepts[concepts.length - 1]!.amount : null;
  })();
  if (vac) concepts.push(sacOn('ar.vacationSac', 'vacation', vac, 'arts. 121 y 156 LCT'));

  if (e.m <= 5 && start < `${e.y}-01-01`) warnings.push({ level: 'info', key: 'w.ar.vacationPrevYear', vars: { year: e.y - 1 } });

  /* 4. Preaviso omitido (arts. 231 y 232 LCT): 1 mes hasta 5 años de antigüedad, 2 meses si supera los 5.
        En el período de prueba: 15 días con la ley anterior; nada desde la Ley 27.802. */
  const noticeGiven = adv(input, 'arNoticeGiven') === 'true';
  const notice = ((): Concept => {
    const base = { id: 'ar.notice', category: 'notice' as const, law: 'arts. 231 y 232 LCT', legalName: 'Indemnización sustitutiva del preaviso' };
    const off = (key: string, vars?: Record<string, string | number>): Concept => ({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key, ...(vars ? { vars } : {}) } });
    if (type === 'plazoFijo') return off('r.ar.noticeFixed');
    if (type === 'conCausa') return off('r.ar.noticeJustCause');
    if (type === 'renuncia') return off('r.ar.noticeResignation');
    if (type === 'mutuoAcuerdo') return off('r.ar.noticeMutual');
    if (noticeGiven) return off('r.ar.noticeGiven');
    if (inTrial && post) return off('r.ar.noticeTrial');
    const on = { ...base, applies: true, tax: 'taxedOnly' as const, taxNote: { key: 'tax.ar.notice' } };
    if (inTrial) return { ...on, amount: round(div(mul(monthly, 15), 30)), formula: { key: 'f.ar.noticeTrial', vars: { monthly: monthlyTxt } } };
    const months = over(sevYmd, 5) ? 2 : 1;
    return { ...on, amount: round(mul(monthly, months)), formula: { key: 'f.ar.notice', vars: { months, monthly: monthlyTxt } } };
  })();
  concepts.push(notice);
  if (notice.applies) concepts.push(sacOn('ar.noticeSac', 'notice', notice.amount, 'arts. 121 y 232 LCT'));

  /* 5. Integración del mes de despido (art. 233 LCT): sin preaviso y fuera del último día del mes, salvo en el período
        de prueba. Los días se reparten sobre los del mes, así días trabajados + integración = un mes de sueldo. */
  const integration = ((): Concept => {
    const base = { id: 'ar.integration', category: 'notice' as const, law: 'art. 233 LCT', legalName: 'Integración del mes de despido' };
    const off = (key: string): Concept => ({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key } });
    if (type !== 'sinCausa') return off('r.ar.integrationType');
    if (noticeGiven) return off('r.ar.integrationNotice');
    if (inTrial) return off('r.ar.integrationTrial');
    if (e.d === dim) return off('r.ar.integrationLastDay');
    const days = dim - e.d;
    return {
      ...base, amount: round(div(mul(monthly, days), dim)), applies: true, tax: 'taxedOnly', taxNote: { key: 'tax.ar.integration' },
      formula: { key: 'f.ar.integration', vars: { monthly: monthlyTxt, days, dim } },
    };
  })();
  concepts.push(integration);
  if (integration.applies) concepts.push(sacOn('ar.integrationSac', 'notice', integration.amount, 'arts. 121 y 233 LCT'));
  if (concepts.some((c) => c.applies && /^ar\.(vacation|notice|integration)Sac$/.test(c.id))) warnings.push({ level: 'info', key: 'w.ar.sacIncidence' });

  /* 6. Indemnización por antigüedad (art. 245) o por vencimiento del plazo fijo (arts. 250 y 247: la mitad) */
  concepts.push(severance(input, { monthly, post, inTrial, trialMonths, sevYmd, ymd, warnings }));

  /* ---- tipo y reforma ---- */
  if (SEVERANCE_TYPES.includes(type)) {
    warnings.push({ level: 'info', key: post ? 'w.ar.reform' : 'w.ar.preReform' });
    if (end >= SUSPENSION_FROM && end <= SUSPENSION_TO) warnings.push({ level: 'warn', key: 'w.ar.reformSuspended' });
  }
  if (type === 'plazoFijo') {
    if (adv(input, 'arFixedNotice') === 'false') warnings.push({ level: 'warn', key: 'w.ar.fixedNoNotice' });
    if (over(ymd, 5)) warnings.push({ level: 'warn', key: 'w.ar.fixedTooLong' });
  }
  if (type === 'conCausa') warnings.push({ level: 'info', key: 'w.ar.justCause' });
  if (type === 'renuncia') warnings.push({ level: 'info', key: 'w.ar.resignation' });
  if (type === 'mutuoAcuerdo') warnings.push({ level: 'info', key: 'w.ar.mutual' });

  /* ---- totales ---- */
  const applied = concepts.filter((c) => c.applies);
  const gross = sum(applied.map((c) => c.amount));

  /* ---- aportes del trabajador: 11 % jubilación + 3 % INSSJP + 3 % obra social ----
     Solo sobre lo remunerativo: días trabajados y aguinaldo proporcional. No son remuneración las indemnizaciones por la
     extinción (antigüedad, preaviso, integración y su aguinaldo) ni las vacaciones no gozadas (art. 7 Ley 24.241; la Ley
     23.660, art. 18, remite a esa definición). Tope: base imponible máxima del mes (art. 9 Ley 24.241), que ARCA aplica a
     los tres aportes; para el aguinaldo, el 50 % del tope en proporción a los días del semestre (Decreto 433/1994,
     reglamentación del art. 9, punto 2). */
  const deductions: Concept[] = [];
  const maxBase = big(V.sipaMaxBase!);
  const capSac = div(mul(mul(maxBase, '0.5'), semWorked), semDays);
  const baseSalary = round(min(salaryDays, maxBase));
  const baseSac = round(min(sac, capSac));
  const aporteBase = sum([baseSalary, baseSac]);
  const uncappedBase = sum([salaryDays, sac]);
  const capped = gt(uncappedBase, aporteBase);
  const aportes: [string, string, string][] = [
    ['ar.jubilacion', V.aporteJubilacion!, 'art. 11 Ley 24.241'],
    ['ar.inssjp', V.aporteInssjp!, 'art. 8.d Ley 19.032'],
    ['ar.obraSocial', V.aporteObraSocial!, 'art. 16.b Ley 23.660'],
  ];
  for (const [id, rate, law] of aportes) {
    deductions.push({
      id, category: 'deduction', amount: round(pct(aporteBase, rate)), applies: true, law, tax: 'none',
      formula: { key: 'f.ar.aporte', vars: { salary: baseSalary, sac: baseSac, base: aporteBase, rate } },
      ...(capped ? { cap: { key: 'cap.ar.sipaMax', vars: { max: V.sipaMaxBase! }, uncapped: round(pct(uncappedBase, rate)) } } : {}),
    });
  }

  /* ---- Ganancias: solo con el % de retención que indique el usuario ----
     Exenta la indemnización por antigüedad en el despido (art. 26 inc. i LIG). Tributan el preaviso (la misma norma lo
     excluye de la exención), la integración, las vacaciones no gozadas, el aguinaldo y los días trabajados.
     Los aportes se restan de la base (son deducibles). */
  const wRaw = raw(input, 'arWithholding');
  let net: string | null = null;
  let netNote: Result['netNote'];
  if (wRaw !== '') {
    const taxable = sum(applied.filter((c) => c.category !== 'severance').map((c) => c.amount));
    const aportesTotal = sum(deductions.map((d) => d.amount));
    const base = round(max(ZERO, sub(taxable, aportesTotal)));
    if (gt(wRaw, 0)) {
      deductions.push({
        id: 'ar.ganancias', category: 'deduction', amount: round(pct(base, wRaw)), applies: true, law: 'arts. 26 inc. i y 82 LIG', tax: 'none',
        formula: { key: 'f.ar.ganancias', vars: { taxable, aportes: aportesTotal, base, rate: wRaw } },
      });
    }
  } else {
    netNote = { key: 'net.ar.needWithholding' };
  }
  const deducted = sum(deductions.map((d) => d.amount));
  if (wRaw !== '') net = round(sub(gross, deducted));

  return { country: 'AR', type, currency: 'ARS', seniority, concepts, deductions, gross, deducted, net, netNote, warnings, params, rules };
}

/** Aguinaldo sobre un concepto indemnizatorio: 1/12 de su importe (criterio mayoritario de la CNAT; ver w.ar.sacIncidence). */
function sacOn(id: string, category: 'vacation' | 'notice', amount: Num, law: string): Concept {
  return {
    id, category, amount: round(div(amount, 12)), applies: true, law, tax: 'taxedOnly', taxNote: { key: 'tax.ar.sacOn' },
    formula: { key: 'f.ar.sacOn', vars: { base: round(amount) } },
  };
}

interface SevCtx {
  monthly: ReturnType<typeof big>;
  post: boolean;
  inTrial: boolean;
  trialMonths: number;
  sevYmd: YMD;
  ymd: YMD;
  warnings: Warning[];
}

function severance(input: CalcInput, ctx: SevCtx): Concept {
  const { type } = input;
  const { monthly, post, inTrial, trialMonths, sevYmd, ymd, warnings } = ctx;
  const fixed = type === 'plazoFijo';
  const base0 = {
    id: 'ar.severance', category: 'severance' as const,
    legalName: fixed ? 'Indemnización por vencimiento del plazo (arts. 250 y 247 LCT)' : 'Indemnización por antigüedad (art. 245 LCT)',
  };
  const off = (key: string, law: string, vars?: Record<string, string | number>): Concept => ({
    ...base0, amount: '0.00', applies: false, law, tax: 'none', reason: { key, ...(vars ? { vars } : {}) },
  });
  if (type === 'conCausa') return off('r.ar.noSeveranceJustCause', 'art. 242 LCT');
  if (type === 'renuncia') return off('r.ar.noSeveranceResignation', 'art. 240 LCT');
  if (type === 'mutuoAcuerdo') return off('r.ar.noSeveranceMutual', 'art. 241 LCT');
  if (inTrial) return off('r.ar.noSeveranceTrial', 'arts. 92 bis y 245 LCT', { months: trialMonths });
  // Plazo fijo: indemnización solo si el contrato duró al menos un año (art. 250).
  if (fixed && ymd.years < 1) return off('r.ar.noSeveranceFixedShort', 'art. 250 LCT');

  /* Base del art. 245: mejor remuneración mensual, normal y habitual del último año (o del tiempo trabajado).
     Con tope de convenio: no más del tope, pero nunca menos del 67 % de esa remuneración (Vizzoti / art. 245 nuevo). */
  const bestRaw = raw(input, 'arBestSalary');
  const best = bestRaw !== '' && gt(bestRaw, 0) ? big(bestRaw) : monthly;
  const capRaw = raw(input, 'arCctCap');
  const hasCap = capRaw !== '' && gt(capRaw, 0);
  const floor = div(mul(best, 67), 100);
  const capBinds = hasCap && gt(best, capRaw);
  const base = capBinds ? max(capRaw, floor) : best;
  const years = computableYears(sevYmd);

  // Mínimo de 1 mes de sueldo. Ley anterior: "sobre la base del primer párrafo" (mejor remuneración, sin tope).
  // Ley 27.802: "sobre la base del sistema establecido en el presente artículo" (con tope y piso).
  const minBase = post ? base : best;
  const minBinds = lt(mul(years, base), minBase);
  const shownYears = minBinds ? 1 : years;
  const shownBase = minBinds ? minBase : base;
  const full = mul(shownYears, shownBase); // importe del art. 245
  const amount = round(fixed ? div(full, 2) : full);
  const uncappedFull = max(mul(years, best), best);
  const uncapped = round(fixed ? div(uncappedFull, 2) : uncappedFull);

  if (!hasCap) warnings.push({ level: 'info', key: 'w.ar.noCap' });
  if (capBinds && gt(floor, capRaw)) warnings.push({ level: 'info', key: post ? 'w.ar.floorPost' : 'w.ar.vizzoti', vars: { floor: round(floor), cap: round(capRaw) } });
  if (minBinds && !post && capBinds) warnings.push({ level: 'info', key: 'w.ar.minUncapped', vars: { best: round(best) } });

  const vars = { years: shownYears, base: round(shownBase), y: sevYmd.years, m: sevYmd.months, d: sevYmd.days, full: round(full) };
  const formulaKey = fixed ? 'f.ar.severanceHalf' : minBinds && years === 0 ? 'f.ar.severanceMin' : 'f.ar.severance';
  return {
    ...base0, amount, applies: true,
    law: fixed ? 'arts. 95, 247 y 250 LCT' : post ? 'art. 245 LCT (Ley 27.802)' : 'art. 245 LCT (Ley 25.877)',
    tax: fixed ? 'conditional' : 'exempt',
    taxNote: { key: fixed ? 'tax.ar.fixedSeverance' : 'tax.ar.severance' },
    formula: { key: formulaKey, vars },
    ...(capBinds && gt(uncapped, amount) ? { cap: { key: 'cap.ar.cct', vars: { cap: round(capRaw), floor: round(floor) }, uncapped } } : {}),
  };
}
