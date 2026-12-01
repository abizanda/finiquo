/* India: parámetros versionados por fecha. Cada valor lleva su fuente oficial.
   Importes en rupias (INR) y porcentajes como texto decimal.

   Tramos (cada corte es un cambio de norma):
   · IN-2023.1  1-4-2023 → 20-11-2025  Payment of Gratuity Act 1972, Industrial Disputes Act 1947, Income-tax Act 1961.
                                        Empieza el 1-4-2023 porque desde esa fecha rige el tope de 25 lakh de la exención
                                        de las vacaciones (CBDT, Notificación 31/2023 de 24-5-2023).
   · IN-2025.2  21-11-2025 → 31-3-2026  Entran en vigor los cuatro Códigos Laborales (nota PIB de 21-11-2025; FAQ del
                                        Ministerio de Trabajo, ene-2026). Sigue el Income-tax Act 1961.
   · IN-2026.1  1-4-2026 → 16-9-2026    Income-tax Act 2025 (n.º 30 de 2025, Gaceta de 21-8-2025, art. 1(3)).
   · IN-2026.2  desde 17-9-2026         Tope salarial del EPF de 25 000 ₹ (Gabinete, nota PIB de 16-9-2026;
                                        notificación S.O. 5109(E) de 17-9-2026).

   Las notificaciones dictadas bajo el Income-tax Act 1961 (topes de 20 lakh, 25 lakh y 5 lakh) siguen vigentes con el Act
   de 2025 (art. 536(2)(j) del Income-tax Act 2025). Las de la Payment of Gratuity Act (tope de 20 lakh, S.O. 1420(E) de
   29-3-2018) siguen aplicándose con el Código: el Ministerio de Trabajo confirma que el máximo "is currently ₹ 20 lakhs"
   (FAQ on Labour Codes, P. 12). 1 lakh = 100 000 ₹. */
import type { ParamSet } from '../../types';

// --- Leyes laborales anteriores a los Códigos (hasta el 20-11-2025) ---
// Payment of Gratuity Act, 1972 (39 of 1972): arts. 2(s) (salario = básico + DA), 2A (servicio continuo), 4 (gratuity).
const PGA = 'https://labour.py.gov.in/sites/default/files/payment_of_gratuity_act_1972.pdf'; // texto publicado por el Labour Department de Puducherry
// Nota PIB de 29-3-2018: Payment of Gratuity (Amendment) Act 2018 y tope de 20 lakh notificado (S.O. 1420(E)).
const PGA_CAP = 'https://www.pib.gov.in/newsite/PrintRelease.aspx?relid=178218';
// Industrial Disputes Act, 1947 (14 of 1947): arts. 2(aaa) average pay, 2(rr) wages, 2(s) workman, 25B, 25F, 25K.
const IDA = 'https://thc.nic.in/Central%20Governmental%20Acts/Industrial%20Disputes%20Act,%201947.pdf';
// EPFO: aportación del 12 % sobre salario básico + DA (EPF Act 1952, art. 6).
const EPF_OLD = 'https://www.epfindia.gov.in/site_docs/PDFs/Updates/19_05_2020_Press_brief_reduction_in_EPF_contribution.pdf';

// --- Códigos Laborales (desde el 21-11-2025) ---
// Code on Social Security, 2020 (36 of 2020), Gaceta de 29-9-2020: art. 2(88) wages (regla del 50 %), art. 2(34) fixed term
// employment, art. 53 gratuity (15 días, /26, 5 años, FTE, tope notificado, pérdida por falta), art. 54 servicio continuo.
const COSS = 'https://thc.nic.in/Central%20Governmental%20Ordinances/2020/Code%20on%20Social%20Security,%202020.pdf';
// Social Security (Central) Rules, 2026, G.S.R. 344(E) de 8-5-2026: regla 33(1)(a), 2.º proviso (FTE: 1 año y fracción
// de más de seis meses = un año más).
const SS_RULES = 'https://www.labour.gov.in/static/uploads/2026/05/49aa9b62c2125499c37399b90e969d67.pdf';
// Industrial Relations Code, 2020 (35 of 2020): arts. 2(d) average pay, 2(o) FTE, 2(zh) retrenchment, 2(zq) wages,
// 2(zr) worker (supervisores con más de 18 000 ₹), 70 (preaviso + 15 días), 77-79 (permiso, 300 trabajadores), 83 (re-skilling fund).
const IRC = 'https://egazette.gov.in/WriteReadData/2020/222118.pdf';
// Code on Wages, 2019 (29 of 2019): art. 2(y) wages, art. 17(2) pago en dos días laborables tras la baja.
const COW = 'https://egazette.gov.in/WriteReadData/2019/210356.pdf';
// Ministerio de Trabajo, "FAQs on Labour Codes" (ene-2026): régimen transitorio, regla del 50 % con ejemplo, gratuity desde
// el 21-11-2025, tope actual de 20 lakh, umbral de 18 000 ₹ del "worker".
const MOLE_FAQ = 'https://www.labour.gov.in/static/uploads/2026/01/9fb60321f0028fc2fe08d3b3d8626dd7.pdf';
// Nota PIB de 21-11-2025 (Ministry of Labour & Employment) sobre la entrada en vigor de los cuatro Códigos, copia publicada
// por el Labour Department de Tamil Nadu. Incluye: "Gratuity eligibility after just one year" para los FTE.
const CODES_PIB = 'https://labour.tn.gov.in/pdf/PressRelease.pdf';
// Nota PIB de 16-9-2026: el Gabinete aprueba subir el tope salarial del EPFO de 15 000 a 25 000 ₹ al mes.
const EPF_25K = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2310812';

// --- Impuesto sobre la renta ---
// Income Tax Department (FAQ): tope de 20 lakh del art. 10(10) por Notificación S.O. 1213(E) de 8-3-2019.
const ITA61_GRATUITY = 'https://www.incometaxindia.gov.in/w/what-is-the-effective-date-of-enhancement-of-limit-of-gratuity-from-rs-10-lakh-to-20-lakh-for-purpose-of-tax-exemption-computation-under-section-10-10-ii-';
// Income-tax Act 1961, art. 10 (10(10), 10(10AA), 10(10B), 10(10C)).
const ITA61 = 'https://www.incometaxindia.gov.in/w/section-10-1';
// Tope de 5 lakh del art. 10(10B) ITA 1961 / tabla n.º 10 letra c ITA 2025. La ley remite a "such amount, not being less
// than fifty thousand rupees, as the Central Government may, by notification ... specify". No se ha localizado la
// notificación en un sitio oficial, pero el Income Tax Appellate Tribunal lo aplica: ITAT Chandigarh, ITA 136/CHD/2025
// (Satinder Paul v. ITO), orden de 30-10-2025, párr. 10 ("shall not exceed five lakh rupees"); y ITA 42/CHD/2025
// (Harish Kumar v. ITO), orden de 30-5-2025 (la Administración limita la exención a 5 lakh).
const TAX_RETRENCH = 'https://itat.gov.in/public/files/upload/1761889099-m6HEHR-1-TO.pdf';
// CBDT, nota de prensa de 25-5-2023: exención de las vacaciones de 25 lakh desde el 1-4-2023 (Notificación 31/2023).
const TAX_LEAVE = 'https://www.incometaxindia.gov.in/documents/20117/14628360/PressRelease-Increased-limit-for-tax-exemption-on-leave-encashment-for-non-government-salaried-employees-notified-25-5-23.pdf/650b48a1-95fc-dca7-809a-62242bde2f2e?t=1767813873886';
// Income-tax Act, 2025 (30 of 2025), Gaceta Extraordinaria n.º 35 de 21-8-2025: art. 1(3) (vigor 1-4-2026), art. 15-18
// (salarios), art. 19(1) tabla: n.º 5 (gratuity de la PGA), 6 (otra gratuity), 10 (retrenchment), 12 (VRS, 5 lakh),
// 14 (vacaciones), art. 19(2)(b) ("salary" = básico + DA), art. 392 (retención), art. 536 (derogación y notificaciones).
const ITA25 = 'https://thc.nic.in/Central%20Governmental%20Acts/Income%20Tax%20Act,%202025.pdf';

/** Valores comunes a todos los tramos. */
const COMMON = {
  gratuityDays: '15', // 15 días de salario por año (art. 4(2) PGA; art. 53(2) CoSS)
  gratuityDivisor: '26', // mensual / 26 (explicación del art. 4(2) PGA; Explanation 3 del art. 53 CoSS)
  gratuityMinYears: '5', // art. 4(1) PGA; art. 53(1) CoSS
  gratuityCap: '2000000', // 20 lakh: S.O. 1420(E) de 29-3-2018 (PGA, art. 4(3)); FAQ del Ministerio para el art. 53(3) CoSS
  retrenchDays: '15', // 15 días de average pay por año (art. 25F(b) ID Act; art. 70(b) IR Code)
  noticeMonthDays: '30', // un mes de preaviso (art. 25F(a) ID Act; art. 70(a) IR Code) = 30 días de salario
  taxGratuityCap: '2000000', // art. 10(10) ITA 1961 (S.O. 1213(E) de 8-3-2019); art. 19 tabla n.º 6 ITA 2025
  taxLeaveCap: '2500000', // art. 10(10AA)(ii) ITA 1961 (Notificación 31/2023); art. 19 tabla n.º 14 ITA 2025
  taxLeaveMonths: '10', // 10 meses de salario medio (art. 10(10AA)(ii); tabla n.º 14 letra b)
  taxLeaveDaysPerYear: '30', // máximo 30 días de vacaciones por año de servicio (ídem, letra a)
  taxRetrenchCap: '500000', // art. 10(10B) ITA 1961 / tabla n.º 10 letra c ITA 2025: importe notificado (5 lakh), ver TAX_RETRENCH
  taxVrsCap: '500000', // art. 10(10C) ITA 1961; art. 19 tabla n.º 12 ITA 2025 (₹ 500000)
  epfRate: '12', // aportación del trabajador
};

/** Antes de los Códigos: Industrial Disputes Act. */
const PRE_CODES = {
  ...COMMON,
  workerWage: '10000', // supervisores con salario > 10 000 ₹ no son "workman" (art. 2(s)(iv) ID Act)
  permissionThreshold: '100', // permiso previo para despedir en establecimientos con 100+ trabajadores (art. 25K ID Act)
  epfCeiling: '15000', // tope salarial del EPF (vigente desde septiembre de 2014, nota PIB de 16-9-2026)
};

/** Con los Códigos: Industrial Relations Code y Code on Social Security. */
const CODES = {
  ...COMMON,
  fteMinYears: '1', // art. 2(o)(c) IR Code; regla 33(1)(a) SS (Central) Rules 2026
  reskillDays: '15', // art. 83(2)(a) y (3) IR Code
  wagesShare: '50', // "one-half" del art. 2(88) CoSS / 2(y) CoW / 2(zq) IR Code
  workerWage: '18000', // art. 2(zr)(iv) IR Code; FAQ del Ministerio, P. 14
  permissionThreshold: '300', // art. 77 IR Code
  epfCeiling: '15000',
};

const CODES_SOURCES = {
  'in.coss': COSS,
  'in.ssRules': SS_RULES,
  'in.irCode': IRC,
  'in.codeWages': COW,
  'in.moleFaq': MOLE_FAQ,
  'in.codesPib': CODES_PIB,
};

export const IN_PARAMS: ParamSet[] = [
  {
    version: 'IN-2023.1',
    validFrom: '2023-04-01',
    validTo: '2025-11-20',
    nextReview: '2025-11-20',
    sources: {
      'in.pga': PGA,
      'in.pgaCap': PGA_CAP,
      'in.ida': IDA,
      'in.ita61': ITA61,
      'in.taxGratuityCap': ITA61_GRATUITY,
      'in.taxLeaveCap': TAX_LEAVE,
      'in.taxRetrenchCap': TAX_RETRENCH,
      'in.epf': EPF_OLD,
    },
    values: { ...PRE_CODES },
  },
  {
    version: 'IN-2025.2',
    validFrom: '2025-11-21',
    validTo: '2026-03-31',
    nextReview: '2026-03-31',
    sources: {
      ...CODES_SOURCES,
      'in.ita61': ITA61,
      'in.taxGratuityCap': ITA61_GRATUITY,
      'in.taxLeaveCap': TAX_LEAVE,
      'in.taxRetrenchCap': TAX_RETRENCH,
      'in.epf': EPF_25K, // la nota de 16-9-2026 confirma que hasta entonces el tope era de 15 000 ₹
    },
    values: { ...CODES },
    // epfRate: el art. 16(1)(a) CoSS fija el 10 % salvo notificación del 12 %; durante la transición siguen el EPF Scheme 1952
    // y el 12 % (FAQ del Ministerio, P. 1), pero la notificación del 12 % bajo el Código solo se ha visto en fuentes secundarias.
    pending: ['in.epfRate'],
  },
  {
    version: 'IN-2026.1',
    validFrom: '2026-04-01',
    validTo: '2026-09-16',
    nextReview: '2026-09-16',
    sources: {
      ...CODES_SOURCES,
      'in.ita25': ITA25,
      'in.taxGratuityCap': ITA61_GRATUITY,
      'in.taxLeaveCap': TAX_LEAVE,
      'in.taxRetrenchCap': TAX_RETRENCH,
      'in.epf': EPF_25K,
    },
    values: { ...CODES },
    pending: ['in.epfRate'],
  },
  {
    version: 'IN-2026.2',
    validFrom: '2026-09-17',
    nextReview: '2027-04-01', // nuevo año fiscal (tax year 2027-28)
    sources: {
      ...CODES_SOURCES,
      'in.ita25': ITA25,
      'in.taxGratuityCap': ITA61_GRATUITY,
      'in.taxLeaveCap': TAX_LEAVE,
      'in.taxRetrenchCap': TAX_RETRENCH,
      'in.epf': EPF_25K,
    },
    values: { ...CODES, epfCeiling: '25000' },
    // epfCeiling: la cifra de 25 000 ₹ la aprueba el Gabinete (nota PIB oficial); el número y la fecha de la notificación
    // (S.O. 5109(E), en vigor el 17-9-2026) solo se han confirmado en fuentes secundarias.
    pending: ['in.epfRate', 'in.epfCeiling'],
  },
];
