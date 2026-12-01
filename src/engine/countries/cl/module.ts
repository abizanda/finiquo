/* Chile: finiquito e indemnizaciones por término de contrato.
   Código del Trabajo (DFL 1 de 2002), Ley 19.728 (seguro de cesantía), DL 3.500 (AFP y salud)
   y Ley sobre Impuesto a la Renta (impuesto único de segunda categoría, art. 43 N° 1).
   Importes en pesos enteros (el peso chileno no usa decimales), con el formato decimal del motor ("1500000.00"). */
import type { CalcInput, Cap, Concept, CountryModule, ISODate, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, ZERO, type Num } from '../../money';
import { CL_PARAMS } from './params';

type Big = ReturnType<typeof big>;

/** Contratos celebrados antes de esta fecha no tienen el tope de 11 años (art. 7.º transitorio CT). */
const NO_CAP_BEFORE = '1981-08-14';
/** Afiliación obligatoria al seguro de cesantía para contratos iniciados desde esta fecha (Superintendencia de Pensiones). */
const AFC_START = '2002-10-02';
/** Indemnización por tiempo servido en obra o faena: contratos celebrados desde el 1-1-2019 (Ley 21.122, Ord. DT 954/9). */
const OBRA_START = '2019-01-01';

const T161 = new Set(['necesidades', 'desahucio']);
/** Tipos en los que el trabajador puede pedir al juez que declare el despido injustificado (art. 168). */
const COURT_TYPES = new Set(['necesidades', 'desahucio', 'caducidad', 'vencimiento', 'conclusion']);
const AFPS = ['uno', 'modelo', 'planvital', 'habitat', 'capital', 'cuprum', 'provida'];
const AFP_NAME: Record<string, string> = { uno: 'Uno', modelo: 'Modelo', planvital: 'PlanVital', habitat: 'Habitat', capital: 'Capital', cuprum: 'Cuprum', provida: 'ProVida' };

export const CL: CountryModule = {
  code: 'CL',
  currency: 'CLP',
  officialLanguage: 'es',
  paymentName: 'Finiquito',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'necesidades', initiator: 'employer', legalName: 'Despido por necesidades de la empresa', law: 'art. 161 inc. 1 CT', severance: true, art: 'chart' },
    { id: 'desahucio', initiator: 'employer', legalName: 'Desahucio del empleador', law: 'art. 161 inc. 2 CT', severance: true, art: 'scales' },
    { id: 'conclusion', initiator: 'expiry', legalName: 'Conclusión del trabajo o servicio (obra o faena)', law: 'art. 159 N° 5 CT', severance: true, art: 'hourglass' },
    { id: 'caducidad', initiator: 'employer', legalName: 'Despido por causales del artículo 160', law: 'art. 160 CT', severance: false, art: 'gavel' },
    { id: 'vencimiento', initiator: 'expiry', legalName: 'Vencimiento del plazo convenido', law: 'art. 159 N° 4 CT', severance: false, art: 'hourglass' },
    { id: 'renuncia', initiator: 'employee', legalName: 'Renuncia del trabajador', law: 'art. 159 N° 2 CT', severance: false, art: 'door' },
    { id: 'mutuo', initiator: 'mutual', legalName: 'Mutuo acuerdo de las partes', law: 'art. 159 N° 1 CT', severance: false, art: 'signature' },
  ],
  fields: [
    // Vacío = UF del último día del mes anterior al de término (tabla del SII en params). La ley usa la del mes anterior al pago.
    { id: 'clUf', kind: 'number', default: '', min: 10000, max: 100000, step: 0.01, unit: 'currency' },
    { id: 'clNoticeGiven', kind: 'boolean', default: 'false', showIf: (i) => T161.has(i.type) },
    { id: 'clCourt', kind: 'select', default: 'none', options: ['none', 'unjustified', 'noPlausible'], showIf: (i) => COURT_TYPES.has(i.type) },
    { id: 'clContract', kind: 'select', default: 'indefinite', options: ['indefinite', 'fixed'], showIf: (i) => i.type !== 'vencimiento' && i.type !== 'conclusion' },
    { id: 'clFeriadoDays', kind: 'integer', default: '15', min: 15, max: 45, unit: 'days' },
    { id: 'clFeriadoPending', kind: 'number', default: '0', min: 0, max: 120, step: 0.5, unit: 'days' },
    { id: 'clGratificacion', kind: 'number', default: '0', min: 0, unit: 'currency' },
    { id: 'clNoImponible', kind: 'number', default: '0', min: 0, unit: 'currency' },
    { id: 'clAfp', kind: 'select', default: 'uno', options: AFPS },
    { id: 'clAfcBalance', kind: 'number', default: '', min: 0, unit: 'currency', showIf: (i) => (T161.has(i.type) || i.type === 'conclusion') && (i.advanced.clCourt ?? 'none') === 'none' },
  ],
  params: CL_PARAMS,
  ruleVersions: [{ id: 'CL-CT-2003', validFrom: '2003-01-16', law: 'DFL 1 de 2002, Código del Trabajo (con la Ley 21.122 para obra o faena)' }],
  calculate,
};

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return CL.fields.find((f) => f.id === id)?.default ?? '';
};

/** Pesos enteros con el formato decimal del motor. */
const clp = (v: Num): string => round(round(v, 0), 2);

/* ---------------- fechas ---------------- */

/** Suma meses según el art. 48 del Código Civil: si el mes de llegada es más corto, el plazo acaba su último día. */
function addMonthsCC(s: ISODate, k: number): ISODate {
  const p = D.parse(s);
  const t = p.y * 12 + (p.m - 1) + k;
  const y = Math.floor(t / 12), m = (t % 12) + 1;
  return D.iso({ y, m, d: Math.min(p.d, D.daysInMonth(y, m)) });
}

/** Tiempo de servicio como lo cuenta la Dirección del Trabajo: el año (o el mes) se cumple en la misma fecha del año
    (o del mes) siguiente. Contratado el 18-4-2017, cumple el año el 18-4-2018; despedido el 17-4-2018 no llega al año. */
export function serviceTime(start: ISODate, end: ISODate): { months: number; days: number } {
  const a = D.parse(start), b = D.parse(end);
  let k = Math.max(0, (b.y - a.y) * 12 + (b.m - a.m));
  while (k > 0 && addMonthsCC(start, k) > end) k--;
  return { months: k, days: D.dayNumber(end) - D.dayNumber(addMonthsCC(start, k)) };
}

/** 0 = domingo … 6 = sábado (el 1-1-1970 fue jueves). */
const dow = (n: number): number => (((n + 4) % 7) + 7) % 7;

function easterSunday(y: number): ISODate {
  // Algoritmo anónimo gregoriano (Meeus/Jones/Butcher).
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return D.iso({ y, m: month, d: day });
}

/** Día del solsticio de invierno austral en hora de Chile continental (UTC−4), Ley 21.357. Fuera de la tabla, 21 de junio. */
const SOLSTICE: Record<number, number> = { 2021: 21, 2022: 21, 2023: 21, 2024: 20, 2025: 20, 2026: 21, 2027: 21, 2028: 20, 2029: 20, 2030: 21 };

const holidayCache = new Map<number, Set<number>>();

/** Festivos nacionales de un año como números de día. Elecciones y primarias caen en domingo, que ya es inhábil.
    Ley 2.977 (1-1, Viernes y Sábado Santo, 21-5, 29-6, 15-8, 18-9, 19-9, 1-11, 8-12, 25-12), Código del Trabajo (1-5),
    Ley 19.668 (29-6 y 12-10 al lunes), Ley 20.148 (16-7), Ley 20.299 (31-10), Ley 20.983 (17-9 y 2-1), Ley 21.357 (solsticio)
    y art. 35 ter CT (17-9 o 20-9). Los festivos regionales (7-6 en Arica y Parinacota, 20-8 en Chillán) no se incluyen. */
export function holidays(y: number): Set<number> {
  const cached = holidayCache.get(y);
  if (cached) return cached;
  const n = (m: number, d: number) => D.dayNumber(D.iso({ y, m, d }));
  const set = new Set<number>();
  const add1 = (x: number) => set.add(x);
  const moveToMonday = (x: number) => {
    const w = dow(x);
    if (w >= 2 && w <= 4) return x - (w - 1); // martes a jueves → lunes de esa semana
    if (w === 5) return x + 3; // viernes → lunes siguiente
    return x;
  };
  add1(n(1, 1));
  if (y >= 2017 && dow(n(1, 1)) === 0) add1(n(1, 2));
  const easter = D.dayNumber(easterSunday(y));
  add1(easter - 2);
  add1(easter - 1);
  add1(n(5, 1));
  add1(n(5, 21));
  if (y >= 2021) add1(n(6, SOLSTICE[y] ?? 21));
  add1(moveToMonday(n(6, 29)));
  if (y >= 2007) add1(n(7, 16));
  add1(n(8, 15));
  const s18 = n(9, 18);
  add1(s18);
  add1(n(9, 19));
  if (dow(s18) === 2 || (y >= 2017 && dow(s18) === 6)) add1(n(9, 17)); // 18 en martes (art. 35 ter) o en sábado (Ley 20.983)
  if (dow(s18) === 3) add1(n(9, 20)); // 18 y 19 en miércoles y jueves (art. 35 ter)
  add1(moveToMonday(n(10, 12)));
  if (y >= 2008) {
    const o31 = n(10, 31), w = dow(o31);
    add1(w === 2 ? o31 - 4 : w === 3 ? o31 + 2 : o31); // martes → viernes anterior; miércoles → viernes siguiente
  }
  add1(n(11, 1));
  add1(n(12, 8));
  add1(n(12, 25));
  holidayCache.set(y, set);
  return set;
}

const isHoliday = (n: number): boolean => holidays(D.year(D.fromDayNumber(n))).has(n);
/** Día hábil a efectos del feriado: lunes a viernes no festivo (el sábado es siempre inhábil, art. 69 CT). */
const isWorkingDay = (n: number): boolean => dow(n) >= 1 && dow(n) <= 5 && !isHoliday(n);

/** Días corridos que cubren `habiles` días hábiles contados desde el día siguiente al término (DT, dictamen 826/13):
    se suman los sábados, domingos y festivos intermedios; la fracción de día pasa al siguiente día hábil y arrastra los inhábiles previos. */
function calendarSpan(end: ISODate, habiles: Big): { off: number; last: number } {
  if (!gt(habiles, 0)) return { off: 0, last: D.dayNumber(end) };
  const full = Number(habiles.round(0, 0)); // parte entera (redondeo hacia abajo)
  const target = gt(sub(habiles, full), 0) ? full + 1 : full;
  let h = 0, off = 0, n = D.dayNumber(end);
  while (h < target) {
    n++;
    if (isWorkingDay(n)) h++;
    else off++;
  }
  // Días corridos = hábiles (con su fracción) + `off` inhábiles intermedios.
  return { off, last: n };
}

/** Días de indemnización por mes trabajado en obra o faena según la fecha (art. 23 transitorio CT, Ord. DT 954/9). */
function obraRate(firstOfMonth: ISODate): string {
  if (firstOfMonth <= '2020-06-30') return '1';
  if (firstOfMonth <= '2021-06-30') return '1.5';
  if (firstOfMonth <= '2021-12-31') return '2';
  return '2.5';
}

/** Valor de una tabla mensual de params (`uf2026-10-31`, `utm2026-11`): exacto o el más cercano disponible. */
function lookupTable(V: Record<string, string>, prefix: string, key: string): { value: string; key: string; exact: boolean } {
  if (V[prefix + key] !== undefined) return { value: V[prefix + key]!, key, exact: true };
  const keys = Object.keys(V).filter((k) => k.startsWith(prefix) && /\d/.test(k.charAt(prefix.length))).map((k) => k.slice(prefix.length)).sort();
  const before = keys.filter((k) => k <= key);
  const pick = before.length ? before[before.length - 1]! : keys[0]!;
  return { value: V[prefix + pick]!, key: pick, exact: false };
}

/** Impuesto único de segunda categoría, escala marginal del art. 43 N° 1 LIR en UTM. */
function impuestoUnico(taxable: Big, utm: Big, V: Record<string, string>): Big {
  let tax = ZERO;
  for (let i = 1; i <= 7; i++) {
    const lower = mul(V[`iuscFrom${i}`]!, utm);
    const upper = i < 7 ? mul(V[`iuscFrom${i + 1}`]!, utm) : null;
    if (!gt(taxable, lower)) break;
    const top = upper && gt(taxable, upper) ? upper : taxable;
    tax = add(tax, pct(sub(top, lower), V[`iuscRate${i}`]!));
  }
  return tax;
}

/* ---------------- cálculo ---------------- */

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];
  const concepts: Concept[] = [];
  const deductions: Concept[] = [];

  /* ---- remuneraciones ---- */
  // Si llega un salario anual (enlaces antiguos), se usa la doceava parte: en Chile se habla siempre de remuneración mensual.
  const monthly = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary);
  const gratRaw = big(adv(input, 'clGratificacion') || '0');
  const noImpRaw = big(adv(input, 'clNoImponible') || '0');
  if (gt(add(gratRaw, noImpRaw), monthly)) warnings.push({ level: 'warn', key: 'w.cl.partsExceed' });
  const noImp = min(noImpRaw, monthly);
  const grat = min(gratRaw, sub(monthly, noImp));
  const imponibleMonthly = sub(monthly, noImp); // remuneración del art. 41 (sin colación, movilización ni viáticos)
  // Remuneración íntegra del art. 71: sin gratificación ni horas extra (DT, dictamen 322/28 y https://www.dt.gob.cl/portal/1628/w3-article-60204.html).
  const feriadoBase = sub(imponibleMonthly, grat);

  /* ---- antigüedad (criterio de la Dirección del Trabajo) ---- */
  const st = serviceTime(start, end);
  const years = Math.floor(st.months / 12), monthsRem = st.months % 12;
  const seniority = { years, months: monthsRem, days: st.days, totalDays: D.dayNumber(end) - D.dayNumber(start) };

  /* ---- UF para el tope de 90 UF y los topes imponibles ---- */
  const ufUser = input.advanced.clUf ?? '';
  const ufWanted = D.addDays(D.firstOfMonth(end), -1);
  let uf: Big, ufDate = ufWanted, ufExact = true;
  const ufFromUser = ufUser !== '';
  if (ufFromUser) uf = big(ufUser);
  else {
    const found = lookupTable(V, 'uf', ufWanted);
    uf = big(found.value);
    ufDate = found.key;
    ufExact = found.exact;
  }
  const cap90 = mul(V.ufCap!, uf);
  const base172 = min(monthly, cap90); // última remuneración mensual del art. 172 con su tope
  const capped172 = gt(monthly, cap90);
  const cap90Vars = { cap: clp(cap90), uf: round(uf), ufCap: V.ufCap! };

  /* ---- UF de los topes imponibles de AFP, salud y seguro de cesantía ----
     Es la del último día del mes anterior al pago de la cotización (art. 84 DL 3.500 y art. 6 Ley 19.728), y las cotizaciones
     de la remuneración de un mes se pagan dentro de los 10 primeros días del mes siguiente (art. 19 DL 3.500, art. 10 Ley 19.728):
     para la remuneración del último mes se usa la UF del último día del mes de término. Así lo aplican la Superintendencia de
     Pensiones (https://www.spensiones.cl/inf_estadistica/cotprev/cotprev.html) y Previred (remuneraciones de octubre de 2026:
     90 UF × UF del 31-10-2026 = 3.712.287). No depende de la UF que indique el usuario, que es la del art. 172. */
  const eEnd = D.parse(end);
  const ufTopeWanted = D.iso({ y: eEnd.y, m: eEnd.m, d: D.daysInMonth(eEnd.y, eEnd.m) });
  const ufTopeFound = lookupTable(V, 'uf', ufTopeWanted);
  const ufTope = big(ufTopeFound.value);

  const is161 = T161.has(type);
  const courtRaw = COURT_TYPES.has(type) ? adv(input, 'clCourt') : 'none';
  const court = courtRaw !== 'none';
  if (courtRaw === 'noPlausible' && type !== 'caducidad') warnings.push({ level: 'warn', key: 'w.cl.noPlausibleOnly160' });
  const contract = type === 'vencimiento' || type === 'conclusion' ? 'fixed' : adv(input, 'clContract');

  /* 1. Remuneración de los días trabajados del último mes (mes de 30 días) */
  const e = D.parse(end);
  const monthFrom = D.maxDate(start, D.firstOfMonth(end));
  const fullMonth = monthFrom === D.firstOfMonth(end) && e.d === D.daysInMonth(e.y, e.m);
  const salaryDays = fullMonth ? 30 : Math.min(30, D.daysInclusive(monthFrom, end));
  const salaryAmount = clp(div(mul(monthly, salaryDays), 30));
  concepts.push({
    id: 'cl.salary', category: 'salary', amount: salaryAmount, applies: true, law: 'arts. 42 y 55 CT', tax: 'taxable',
    legalName: 'Remuneración pendiente', taxNote: { key: 'tax.cl.salary' },
    formula: { key: 'f.cl.salary', vars: { monthly: clp(monthly), days: salaryDays } },
  });

  /* 2. Feriado: pendiente de años anteriores y proporcional (arts. 67, 71 y 73 CT; DT, dictámenes 8413/143 y 826/13) */
  {
    const perYear = Number(adv(input, 'clFeriadoDays')) || 15;
    const pending = big(adv(input, 'clFeriadoPending') || '0');
    // 1,25 días por mes y 1,25/30 por día con 15 días al año; una sola división (y redondeo a 10 decimales)
    // para que 7 meses y 30 días den 10 días justos y no 10,000…01, que arrastraría un día hábil más.
    const prop = big(round(div(mul(perYear, monthsRem * 30 + st.days), 360), 10));
    const daily = div(feriadoBase, 30);
    // Se cuentan juntos (primero los pendientes y a continuación los proporcionales) desde el día siguiente al término.
    const total = calendarSpan(end, add(pending, prop));
    const pend = calendarSpan(end, pending);
    const pendDays = big(round(add(pending, pend.off))); // días corridos, con 2 decimales como en el ejemplo de la DT
    const propOff = total.off - pend.off;
    const propDays = big(round(add(prop, propOff)));
    if (spansRegional(end, total.last)) warnings.push({ level: 'info', key: 'w.cl.feriadoRegional' });
    const fvars = { base: clp(feriadoBase), daily: round(daily) };
    if (gt(pending, 0)) {
      concepts.push({
        id: 'cl.feriadoPendiente', category: 'vacation', amount: clp(mul(daily, pendDays)), applies: true, law: 'art. 73 inc. 2 CT', tax: 'exempt',
        legalName: 'Feriado legal pendiente', taxNote: { key: 'tax.cl.feriado' },
        formula: { key: 'f.cl.feriadoPendiente', vars: { ...fvars, habiles: round(pending), inhabiles: pend.off, corridos: round(pendDays) } },
      });
    }
    const applies = gt(prop, 0);
    concepts.push({
      id: 'cl.feriadoProporcional', category: 'vacation', amount: applies ? clp(mul(daily, propDays)) : '0.00', applies, law: 'art. 73 inc. 3 CT', tax: applies ? 'exempt' : 'none',
      legalName: 'Feriado proporcional',
      formula: { key: 'f.cl.feriadoProporcional', vars: { ...fvars, perYear, months: monthsRem, days: st.days, habiles: round(prop), inhabiles: propOff, corridos: round(propDays) } },
      ...(applies ? { taxNote: { key: 'tax.cl.feriado' } } : { reason: { key: 'r.cl.feriadoNone' } }),
    });
  }

  /* 3. Indemnización sustitutiva del aviso previo (arts. 161 inc. 2 y 162 inc. 4 CT; base del art. 172 con tope de 90 UF) */
  {
    const noticeGiven = is161 && adv(input, 'clNoticeGiven') === 'true';
    const applies = (is161 && !noticeGiven) || (court && !is161);
    const amount = clp(base172);
    concepts.push({
      id: 'cl.aviso', category: 'notice', amount: applies ? amount : '0.00', applies, law: type === 'desahucio' ? 'art. 161 inc. 2 CT' : 'art. 162 inc. 4 CT', tax: 'exempt',
      legalName: 'Indemnización sustitutiva del aviso previo', taxNote: { key: 'tax.cl.indemnizacion' },
      formula: { key: 'f.cl.aviso', vars: { base: clp(base172) } },
      ...(applies && capped172 ? { cap: { key: 'cap.cl.uf90', vars: cap90Vars, uncapped: clp(monthly) } } : {}),
      ...(applies ? {} : { reason: { key: noticeGiven ? 'r.cl.noticeGiven' : 'r.cl.avisoOnly161' } }),
    });
  }

  /* 4. Indemnización por años de servicio (art. 163 CT; con sentencia, art. 168) */
  let iasAmount = ZERO;
  {
    const eligible = is161 || court;
    const base = { id: 'cl.ias', category: 'severance' as const, law: 'art. 163 inc. 2 CT', tax: 'exempt' as const, legalName: 'Indemnización por años de servicio' };
    if (eligible && years >= 1) {
      // Cada año y la fracción superior a seis meses (seis meses justos no cuentan).
      const fraction = monthsRem > 6 || (monthsRem === 6 && st.days > 0);
      const raw = years + (fraction ? 1 : 0);
      const noCap = start < NO_CAP_BEFORE;
      const maxYears = Number(V.iasMaxYears);
      const counted = noCap ? raw : Math.min(raw, maxYears);
      const yearsCapped = counted < raw;
      if (noCap) warnings.push({ level: 'info', key: 'w.cl.pre1981' });
      const amount = clp(mul(base172, counted));
      iasAmount = big(amount);
      let cap: Cap | undefined;
      if (capped172 || yearsCapped) {
        const key = capped172 && yearsCapped ? 'cap.cl.uf90years' : capped172 ? 'cap.cl.uf90' : 'cap.cl.years';
        cap = { key, vars: { ...cap90Vars, years: maxYears }, uncapped: clp(mul(monthly, raw)) };
      }
      concepts.push({
        ...base, amount, applies: true, taxNote: { key: 'tax.cl.indemnizacion' },
        formula: { key: 'f.cl.ias', vars: { base: clp(base172), years: counted, y: years, m: monthsRem, d: st.days } },
        ...(cap ? { cap } : {}),
      });
    } else {
      const reasonKey = eligible ? 'r.cl.iasUnderYear'
        : type === 'caducidad' ? 'r.cl.iasCaducidad'
          : type === 'vencimiento' ? 'r.cl.iasVencimiento'
            : type === 'conclusion' ? 'r.cl.iasConclusion'
              : type === 'renuncia' ? 'r.cl.iasRenuncia' : 'r.cl.iasMutuo';
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: reasonKey, vars: { months: st.months, days: st.days } } });
    }
  }

  /* 5. Obra o faena: indemnización por tiempo servido (art. 163 inc. 3 y 23 transitorio CT) */
  let obraAmount = ZERO;
  if (type === 'conclusion') {
    const base = { id: 'cl.obra', category: 'severance' as const, law: 'art. 163 inc. 3 CT', legalName: 'Indemnización por tiempo servido (obra o faena)' };
    let reason: string | null = null;
    if (court) reason = 'r.cl.obraCourt';
    else if (start < OBRA_START) reason = 'r.cl.obraPre2019';
    else if (st.months < 1) reason = 'r.cl.obraUnderMonth';
    if (reason) {
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: reason } });
    } else {
      // Cada mes trabajado y la fracción superior a quince días; el número de días por mes depende del tramo
      // vigente el primer día del mes calendario en que empieza ese mes de servicio.
      const counted = st.months + (st.days > 15 ? 1 : 0);
      const byRate: Record<string, number> = { '1': 0, '1.5': 0, '2': 0, '2.5': 0 };
      let days = ZERO;
      for (let i = 0; i < counted; i++) {
        const r = obraRate(D.firstOfMonth(addMonthsCC(start, i)));
        byRate[r]! += 1;
        days = add(days, r);
      }
      const daily = div(base172, 30);
      const amount = clp(mul(days, daily));
      obraAmount = big(amount);
      const mixed = byRate['1']! + byRate['1.5']! + byRate['2']! > 0;
      concepts.push({
        ...base, amount, applies: true, tax: 'exempt', taxNote: { key: 'tax.cl.indemnizacion' },
        formula: mixed
          ? { key: 'f.cl.obraTramos', vars: { m1: byRate['1']!, m2: byRate['1.5']!, m3: byRate['2']!, m4: byRate['2.5']!, months: counted, days: round(days, 1), daily: round(daily) } }
          : { key: 'f.cl.obra', vars: { months: counted, perMonth: V.obraDaysPerMonth!, days: round(days, 1), daily: round(daily) } },
        ...(capped172 ? { cap: { key: 'cap.cl.uf90', vars: cap90Vars, uncapped: clp(div(mul(days, monthly), 30)) } } : {}),
      });
    }
  }

  /* 6. Recargo si un juez declara el despido injustificado, indebido o improcedente (art. 168 CT) */
  if (court) {
    const rate = is161 ? V.recargo161! : type === 'caducidad' ? (courtRaw === 'noPlausible' ? V.recargo160Grave! : V.recargo160!) : V.recargo159!;
    const applies = gt(iasAmount, 0);
    concepts.push({
      id: 'cl.recargo', category: 'severance', amount: applies ? clp(pct(iasAmount, rate)) : '0.00', applies, law: 'art. 168 CT', tax: applies ? 'exempt' : 'none',
      legalName: 'Recargo legal de la indemnización',
      ...(applies ? { taxNote: { key: 'tax.cl.indemnizacion' } } : { reason: { key: 'r.cl.recargoNoIas' } }),
      formula: { key: 'f.cl.recargo', vars: { ias: clp(iasAmount), rate } },
    });
    if (T161.has(type) || type === 'conclusion') warnings.push({ level: 'info', key: 'w.cl.afcCourt' });
  }

  /* ---- cotizaciones del trabajador sobre la remuneración del último mes (las indemnizaciones no son imponibles) ---- */
  const salaryImponible = big(clp(div(mul(imponibleMonthly, salaryDays), 30)));
  let contributions = ZERO;
  let topeBinding = false;
  {
    const afp = AFP_NAME[adv(input, 'clAfp')] ? adv(input, 'clAfp') : 'uno';
    const commission = V[`afp${afp.charAt(0).toUpperCase()}${afp.slice(1)}`]!; // afpUno, afpModelo, afpPlanvital…
    const topeAfp = mul(V.topeAfpUf!, ufTope);
    const baseAfp = min(salaryImponible, topeAfp);
    const cappedAfp = gt(salaryImponible, topeAfp);
    topeBinding ||= cappedAfp;
    const topeVars = { date: ufTopeFound.key, uf: round(ufTope) };
    const capAfp = (rate: Num) => (cappedAfp ? { cap: { key: 'cap.cl.topeAfp', vars: { tope: V.topeAfpUf!, amount: clp(topeAfp), ...topeVars }, uncapped: clp(pct(salaryImponible, rate)) } } : {});
    const afpRate = add(V.afpRate!, commission).toString();
    const afpAmount = clp(pct(baseAfp, afpRate));
    deductions.push({
      id: 'cl.afp', category: 'deduction', amount: afpAmount, applies: true, law: 'art. 17 DL 3.500', tax: 'none',
      formula: { key: 'f.cl.afp', vars: { base: clp(baseAfp), rate: afpRate, afp: AFP_NAME[afp]!, commission } }, ...capAfp(afpRate),
    });
    const saludAmount = clp(pct(baseAfp, V.saludRate!));
    deductions.push({
      id: 'cl.salud', category: 'deduction', amount: saludAmount, applies: true, law: 'art. 84 DL 3.500', tax: 'none',
      formula: { key: 'f.cl.salud', vars: { base: clp(baseAfp), rate: V.saludRate! } }, ...capAfp(V.saludRate!),
    });
    contributions = add(afpAmount, saludAmount);
    // Supuesto: el tope imponible es mensual y no se reduce a los días trabajados en un mes incompleto (no se ha encontrado
    // una instrucción oficial que lo prorratee). Solo cambia algo si la remuneración mensual supera el tope.
    if (salaryDays < 30 && gt(imponibleMonthly, topeAfp)) warnings.push({ level: 'info', key: 'w.cl.topePartialMonth' });
    // Seguro de cesantía: 0,6 % solo en contratos indefinidos, si el trabajador está afiliado (contratos desde el 2-10-2002)
    // y durante los primeros 11 años de la relación laboral (arts. 5 y 9 Ley 19.728).
    if (contract === 'indefinite' && start >= AFC_START && st.months < Number(V.afcMaxMonths)) {
      const topeCes = mul(V.topeCesUf!, ufTope);
      const baseCes = min(salaryImponible, topeCes);
      const cappedCes = gt(salaryImponible, topeCes);
      topeBinding ||= cappedCes;
      const cesAmount = clp(pct(baseCes, V.cesWorkerIndefinite!));
      deductions.push({
        id: 'cl.cesantia', category: 'deduction', amount: cesAmount, applies: true, law: 'art. 5 a) Ley 19.728', tax: 'none',
        formula: { key: 'f.cl.cesantia', vars: { base: clp(baseCes), rate: V.cesWorkerIndefinite! } },
        ...(cappedCes ? { cap: { key: 'cap.cl.topeCes', vars: { tope: V.topeCesUf!, amount: clp(topeCes), ...topeVars }, uncapped: clp(pct(salaryImponible, V.cesWorkerIndefinite!)) } } : {}),
      });
      contributions = add(contributions, cesAmount);
    }
  }

  /* ---- impuesto único de segunda categoría sobre la remuneración del mes (art. 43 N° 1 LIR) ---- */
  {
    const month = end.slice(0, 7);
    const found = lookupTable(V, 'utm', month);
    if (!found.exact) warnings.push({ level: 'warn', key: 'w.cl.utmFallback', vars: { month, used: found.key, utm: found.value } });
    const utm = big(found.value);
    const taxable = max(ZERO, sub(salaryImponible, contributions));
    const tax = impuestoUnico(taxable, utm, V);
    deductions.push({
      id: 'cl.impuesto', category: 'deduction', amount: clp(tax), applies: true, law: 'art. 43 N° 1 LIR', tax: 'none',
      formula: { key: 'f.cl.impuesto', vars: { salary: clp(salaryImponible), contrib: clp(contributions), taxable: clp(taxable), utmCount: round(div(taxable, utm)), utm: clp(utm), month: found.key } },
    });
  }

  /* ---- imputación del aporte del empleador al seguro de cesantía (art. 13 Ley 19.728) ----
     Se descuenta de la indemnización por años de servicio (art. 161) o por tiempo servido (obra o faena), no del resto del finiquito.
     No procede si un juez declara injustificado el despido (Corte Suprema, rol 92.645-2021 y siguientes). */
  {
    const target = is161 && !court ? iasAmount : type === 'conclusion' && !court ? obraAmount : ZERO;
    if (gt(target, 0)) {
      const userBalance = input.advanced.clAfcBalance ?? '';
      const rate = contract === 'fixed' ? V.afcCicFixed! : V.afcCicIndefinite!;
      let raw: Big | null = null;
      let formula: Concept['formula'];
      if (userBalance !== '') {
        raw = big(userBalance);
        formula = { key: 'f.cl.afcOffsetUser', vars: { amount: clp(raw) } };
      } else if (start >= AFC_START) {
        // Estimación: aportes de toda la relación con la remuneración actual; el tope en pesos se toma con la UF del art. 172.
        const topeCes = mul(V.topeCesUf!, uf);
        const base = min(imponibleMonthly, topeCes);
        const months = min(add(st.months, div(st.days, 30)), V.afcMaxMonths!);
        raw = mul(pct(base, rate), months);
        formula = { key: 'f.cl.afcOffset', vars: { rate, base: clp(base), months: round(months) } };
        warnings.push({ level: 'info', key: 'w.cl.afcEstimate' });
      } else {
        warnings.push({ level: 'info', key: 'w.cl.afcPre2002' });
      }
      if (raw && gt(raw, 0)) {
        const limited = gt(raw, target);
        deductions.push({
          id: 'cl.afcOffset', category: 'deduction', amount: clp(limited ? target : raw), applies: true, law: 'art. 13 Ley 19.728', tax: 'none',
          formula, ...(limited ? { cap: { key: 'cap.cl.afcLimit', uncapped: clp(raw) } } : {}),
        });
      }
    }
  }

  /* ---- avisos ---- */
  // La UF del art. 172 solo importa si la base máxima de 90 UF limita alguna indemnización.
  if (!ufFromUser && concepts.some((c) => c.applies && c.cap?.key.startsWith('cap.cl.uf90'))) {
    warnings.push(ufExact
      ? { level: 'info', key: 'w.cl.ufDefault', vars: { date: ufDate, uf: round(uf) } }
      : { level: 'warn', key: 'w.cl.ufFallback', vars: { wanted: ufWanted, date: ufDate, uf: round(uf) } });
  }
  // La UF de los topes imponibles (último día del mes de término) puede no estar publicada todavía.
  if (topeBinding && !ufTopeFound.exact) {
    warnings.push({ level: 'info', key: 'w.cl.ufTopeFallback', vars: { wanted: ufTopeWanted, date: ufTopeFound.key, uf: round(ufTope) } });
  }
  if (type === 'desahucio') warnings.push({ level: 'warn', key: 'w.cl.desahucioScope' });
  if (type === 'caducidad' && !court) warnings.push({ level: 'info', key: 'w.cl.caducidad' });
  if (type === 'vencimiento' && !court) warnings.push({ level: 'info', key: 'w.cl.vencimiento' });
  if (type === 'renuncia') warnings.push({ level: 'info', key: 'w.cl.renuncia' });
  if (type === 'mutuo') warnings.push({ level: 'info', key: 'w.cl.mutuo' });

  /* ---- totales ---- */
  const gross = sum(concepts.filter((c) => c.applies).map((c) => c.amount));
  const deducted = sum(deductions.map((d) => d.amount));
  const net = round(sub(gross, deducted));
  return { country: 'CL', type, currency: 'CLP', seniority, concepts, deductions, gross, deducted, net, warnings, params, rules };
}

/** ¿El periodo de feriado contado tras el término incluye el 7 de junio o el 20 de agosto (festivos regionales)? */
function spansRegional(end: ISODate, last: number): boolean {
  for (let n = D.dayNumber(end) + 1; n <= last; n++) {
    const md = D.fromDayNumber(n).slice(5);
    if (md === '06-07' || md === '08-20') return true;
  }
  return false;
}
