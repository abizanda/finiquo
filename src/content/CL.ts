/* Texto explicativo de la página de Chile (SEO y ayuda). Redactado con el Código del Trabajo, la Ley 19.728,
   el DL 3.500, la Ley sobre Impuesto a la Renta y los criterios publicados por la Dirección del Trabajo.
   Formato: secciones con párrafos o listas, y preguntas frecuentes que también se publican como FAQPage (JSON-LD). */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'El finiquito es el documento con el que se cierra el contrato de trabajo y en el que se paga lo que la empresa te debe: los días trabajados del último mes, las vacaciones no tomadas y, según la causal, las indemnizaciones. Esta calculadora aplica el Código del Trabajo de Chile, separa cada concepto y muestra la fórmula y el artículo que lo respalda.',
  sections: [
    { h: 'Qué incluye el finiquito en Chile', ul: [
      'Remuneración de los días trabajados del último mes, a razón de un treintavo del sueldo mensual por día.',
      'Vacaciones proporcionales: 1,25 días hábiles por mes trabajado desde el último aniversario del contrato (15 días al año, art. 73). Se pagan como días corridos: se cuentan desde el día siguiente al término y se suman los sábados, domingos y festivos que caen en medio, como indica la Dirección del Trabajo.',
      'Vacaciones de años anteriores que no tomaste, con el mismo método.',
      'Indemnización sustitutiva del aviso previo: un mes de remuneración si la empresa te despide por necesidades de la empresa o por desahucio sin avisarte por escrito con 30 días de anticipación (arts. 161 y 162).',
      'Indemnización por años de servicio en el despido por necesidades de la empresa o por desahucio (art. 163), e indemnización por tiempo servido al terminar una obra o faena (art. 163 inc. 3).',
      'La empresa debe pagar el finiquito dentro de 10 días hábiles desde la separación (art. 177).',
    ] },
    { h: 'Cómo se calcula la indemnización por años de servicio', ul: [
      'Equivale a 30 días de la última remuneración mensual por cada año de servicio y por la fracción superior a seis meses (art. 163).',
      'Exige al menos un año de contrato. Según la Dirección del Trabajo, el año se cumple en la misma fecha del año siguiente: si entraste el 18 de abril de 2017, lo cumpliste el 18 de abril de 2018.',
      'Tiene un máximo de 330 días, es decir, 11 años, salvo en contratos anteriores al 14 de agosto de 1981 (art. 7.º transitorio).',
      'La remuneración que se usa tiene un tope de 90 UF del último día del mes anterior al pago (art. 172). El mismo tope se aplica al aviso previo y a la indemnización por obra o faena.',
      'En obra o faena son 2,5 días de remuneración por mes trabajado y fracción superior a 15 días, si el contrato duró un mes o más. Los contratos firmados entre 2019 y 2021 tienen tramos de 1, 1,5 y 2 días (art. 23 transitorio).',
      'Si un juez declara injustificado el despido, la indemnización por años de servicio sube un 30 % (art. 161), un 50 % (art. 159), un 80 % (art. 160) o un 100 % (art. 160 N° 1, 5 o 6 sin motivo plausible), según el art. 168.',
      'La renuncia, el mutuo acuerdo, el vencimiento del plazo y el despido por causales del art. 160 no dan indemnización legal, pero sí el resto del finiquito.',
    ] },
    { h: 'Qué remuneración se usa en el cálculo', p: [
      'Para las indemnizaciones cuenta la última remuneración mensual del art. 172: todo lo que recibes cada mes por tu trabajo, incluidas las cotizaciones de tu cargo, la gratificación mensual, la colación y la movilización. Se excluyen las horas extra, la asignación familiar y los pagos esporádicos o anuales, como los aguinaldos. Si tu remuneración es variable, se usa el promedio de los últimos tres meses.',
      'Para las vacaciones se usa la remuneración íntegra del art. 71: el sueldo, o el promedio de lo variable de los últimos tres meses. La Dirección del Trabajo excluye de esta base la gratificación, y la colación y la movilización no son remuneración.',
    ] },
    { h: 'Impuestos, cotizaciones y descuentos', p: [
      'Las indemnizaciones legales (aviso previo, años de servicio, obra o faena, recargos) y la compensación de las vacaciones no son remuneración ni renta: no cotizan y no pagan impuesto (arts. 41 y 178 del Código del Trabajo).',
      'La remuneración de los días trabajados sí cotiza: 10 % a la AFP más su comisión, 7 % de salud y, con contrato indefinido, 0,6 % de seguro de cesantía durante los primeros 11 años. Desde febrero de 2026 el tope imponible es de 90 UF para AFP y salud y de 135,2 UF para el seguro de cesantía (89,9 y 135,1 UF en enero). Después paga el impuesto único de segunda categoría según la escala del art. 43 de la Ley sobre Impuesto a la Renta, exento hasta 13,5 UTM.',
      'En el despido por necesidades de la empresa o por desahucio, y al terminar una obra o faena, la empresa puede descontar de la indemnización lo que aportó a tu cuenta individual del seguro de cesantía (1,6 % de la remuneración en contratos indefinidos y 2,8 % en plazo fijo u obra), según el art. 13 de la Ley 19.728. Ese dinero lo retiras tú en la AFC. Si un juez declara injustificado el despido, la Corte Suprema ha resuelto que ese descuento no procede.',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Qué diferencia hay entre finiquito e indemnización?', a: 'El finiquito es el documento que cierra la relación laboral e incluye todo lo que se te debe: días trabajados, vacaciones y, si corresponden, indemnizaciones. Las indemnizaciones solo existen en algunas causales: necesidades de la empresa, desahucio y fin de una obra o faena, o cuando un juez declara injustificado el despido.' },
    { q: '¿Me corresponde indemnización si renuncio?', a: 'No. La renuncia (art. 159 N° 2) no da indemnización por años de servicio, aunque sí cobras los días trabajados y las vacaciones. Si renuncias porque la empresa incumplió gravemente el contrato, puedes demandar por autodespido (art. 171) y el juez puede ordenar las indemnizaciones con un recargo.' },
    { q: '¿Cómo se cuentan los años de servicio?', a: 'Cada año se cumple en la misma fecha del año siguiente, y la fracción de más de seis meses cuenta como un año más. Por ejemplo, con la Dirección del Trabajo: si te contrataron el 18 de abril de 2017 y te despiden el 19 de octubre de 2018, te corresponden dos meses de indemnización; si te despiden el 17 de abril de 2018, no llegas al año y no te corresponde.' },
    { q: '¿Qué es el tope de 90 UF?', a: 'Es la remuneración mensual máxima que se usa para calcular la indemnización por años de servicio, el aviso previo y la indemnización por obra o faena (art. 172). Se calcula con el valor de la UF del último día del mes anterior al pago. Con la UF del 31 de octubre de 2026 (41.247,63 pesos), el tope es de unos 3.712.287 pesos.' },
    { q: '¿Cómo se pagan las vacaciones proporcionales?', a: 'Se calculan 1,25 días hábiles por mes trabajado desde el último aniversario y se cuentan en el calendario desde el día siguiente al término, sumando los sábados, domingos y festivos intermedios. En el ejemplo de la Dirección del Trabajo, un contrato del 15 de marzo al 17 de noviembre de 2021 da 10,08 días hábiles, que se convierten en 14,08 días corridos.' },
    { q: '¿Puede la empresa descontarme el seguro de cesantía?', a: 'Sí, en el despido por necesidades de la empresa o por desahucio y al terminar una obra o faena: puede descontar de la indemnización lo que ella aportó a tu cuenta individual de cesantía, más su rentabilidad. Ese saldo lo cobras en la AFC. No puede descontarlo si un juez declara injustificado el despido.' },
  ],
};

const en: CountryContent = {
  intro: 'In Chile the finiquito is the document that closes the employment contract and settles what the company owes you: the days worked in the final month, untaken holidays and, depending on the ground for termination, severance. This calculator applies the Chilean Labour Code, lists each item separately and shows the formula and the article behind it.',
  sections: [
    { h: 'What the final settlement includes in Chile', ul: [
      'Pay for the days worked in the final month, at one thirtieth of the monthly salary per day.',
      'Pro-rata holidays: 1.25 working days per month worked since the last anniversary of the contract (15 days a year, art. 73). They are paid as calendar days: counted from the day after the contract ends, adding the Saturdays, Sundays and public holidays that fall in between, as the Labour Directorate instructs.',
      'Holidays from previous years that you did not take, using the same method.',
      'Payment in lieu of notice: one month’s pay if the company dismisses you for business needs or by notice of dismissal without 30 days’ written notice (arts. 161 and 162).',
      'Years-of-service severance on dismissal for business needs or notice of dismissal (art. 163), and severance for time served when a project contract ends (art. 163 para. 3).',
      'The company must pay the settlement within 10 working days of your departure (art. 177).',
    ] },
    { h: 'How years-of-service severance is calculated', ul: [
      'It equals 30 days of your last monthly pay for each year of service and for any fraction over six months (art. 163).',
      'It requires at least one year of contract. According to the Labour Directorate, the year is completed on the same date the following year: if you started on 18 April 2017, you completed it on 18 April 2018.',
      'It is capped at 330 days, that is 11 years, except for contracts signed before 14 August 1981 (transitional art. 7).',
      'The pay used is capped at 90 UF, valued on the last day of the month before payment (art. 172). The same cap applies to payment in lieu of notice and to project severance.',
      'For project contracts it is 2.5 days’ pay per month worked and fraction over 15 days, if the contract lasted a month or more. Contracts signed between 2019 and 2021 have phase-in rates of 1, 1.5 and 2 days (transitional art. 23).',
      'If a judge rules the dismissal unfair, years-of-service severance rises by 30 % (art. 161), 50 % (art. 159), 80 % (art. 160) or 100 % (art. 160 no. 1, 5 or 6 with no plausible grounds), under art. 168.',
      'Resignation, mutual agreement, the end of a fixed term and dismissal on the grounds in art. 160 carry no statutory severance, but the rest of the settlement is still due.',
    ] },
    { h: 'Which pay is used in the calculation', p: [
      'Severance uses the last monthly pay defined in art. 172: everything you receive each month for your work, including your own social security contributions, the monthly gratificación and meal and travel allowances. Overtime, family allowance and occasional or yearly payments, such as Christmas bonuses, are left out. If your pay varies, the average of the last three months is used.',
      'Holidays use the full pay of art. 71: the base salary, or the average variable pay of the last three months. The Labour Directorate leaves the gratificación out of this base, and meal and travel allowances are not pay.',
    ] },
    { h: 'Tax, contributions and deductions', p: [
      'Statutory severance (in lieu of notice, years of service, project, surcharges) and holiday compensation are neither pay nor income: they carry no contributions and no tax (arts. 41 and 178 of the Labour Code).',
      'Pay for the days worked does carry contributions: 10 % to the AFP plus its commission, 7 % for health and, on a permanent contract, 0.6 % unemployment insurance during the first 11 years. Since February 2026 the ceiling is 90 UF for AFP and health and 135.2 UF for unemployment insurance (89.9 and 135.1 UF in January). Income tax (impuesto único) then applies under the scale in art. 43 of the Income Tax Act, with the first 13.5 UTM tax-free.',
      'On dismissal for business needs or notice of dismissal, and at the end of a project contract, the company may deduct from severance what it paid into your individual unemployment insurance account (1.6 % of pay on permanent contracts and 2.8 % on fixed-term or project contracts), under art. 13 of Law 19,728. You withdraw that money from the AFC. If a judge rules the dismissal unfair, the Supreme Court has held that the deduction is not allowed.',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'What is the difference between the finiquito and severance?', a: 'The finiquito is the document that ends the employment relationship and includes everything you are owed: days worked, holidays and, where due, severance. Severance only exists for some grounds: business needs, notice of dismissal and the end of a project, or when a judge rules the dismissal unfair.' },
    { q: 'Am I entitled to severance if I resign?', a: 'No. Resignation (art. 159 no. 2) carries no years-of-service severance, although you are still paid for days worked and holidays. If you resign because the company seriously breached the contract, you can sue for constructive dismissal (art. 171) and the judge can order severance with a surcharge.' },
    { q: 'How are years of service counted?', a: 'Each year is completed on the same date the following year, and a fraction over six months counts as one more year. For example, using the Labour Directorate’s own case: hired on 18 April 2017 and dismissed on 19 October 2018, you are owed two months of severance; dismissed on 17 April 2018, you have not completed a year and are owed none.' },
    { q: 'What is the 90 UF cap?', a: 'It is the maximum monthly pay used to calculate years-of-service severance, payment in lieu of notice and project severance (art. 172). It uses the UF value on the last day of the month before payment. With the UF of 31 October 2026 (41,247.63 pesos), the cap is about 3,712,287 pesos.' },
    { q: 'How are pro-rata holidays paid?', a: 'You earn 1.25 working days per month worked since the last anniversary, and they are counted on the calendar from the day after the contract ends, adding the Saturdays, Sundays and public holidays in between. In the Labour Directorate’s example, a contract from 15 March to 17 November 2021 gives 10.08 working days, which become 14.08 calendar days.' },
    { q: 'Can the company deduct the unemployment insurance?', a: 'Yes, on dismissal for business needs or notice of dismissal and at the end of a project contract: it can deduct from severance what it paid into your individual unemployment account, plus returns. You collect that balance from the AFC. It cannot deduct it if a judge rules the dismissal unfair.' },
  ],
};

export const CL_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en };
