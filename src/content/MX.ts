/* Texto explicativo de la página de MX (SEO y ayuda). Redactado con la Ley Federal del Trabajo, la LISR y la LSS a mano;
   cifras de 2026 coherentes con src/engine/countries/mx/params.ts. */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'En México, al terminar la relación laboral siempre se paga el finiquito: los días trabajados, las vacaciones y la prima vacacional pendientes y la parte proporcional del aguinaldo. La liquidación suma la indemnización cuando el despido es injustificado o cuando te vas por una falta grave de la empresa. Esta calculadora separa ambas cosas, aplica la Ley Federal del Trabajo (LFT) y muestra la fórmula y el artículo de cada concepto.',
  sections: [
    { h: 'Qué incluye el finiquito en México', ul: [
      'Salario de los días trabajados que todavía no te han pagado (arts. 82 a 89 LFT). El salario diario es el sueldo mensual entre 30.',
      'Vacaciones no disfrutadas: la parte proporcional del año de servicio en curso y las de años anteriores que no tomaste. Desde 2023 son 12 días el primer año, 14 el segundo, 16 el tercero, 18 el cuarto y 20 el quinto; a partir del sexto, 2 días más por cada cinco años (arts. 76 y 79 LFT).',
      'Prima vacacional: al menos el 25 % del salario de esas vacaciones (art. 80 LFT).',
      'Aguinaldo proporcional: como mínimo 15 días de salario al año, en proporción a los días trabajados del año (art. 87 LFT).',
      'Prima de antigüedad cuando corresponde: 12 días por año de servicio (art. 162 LFT). Se paga en todo despido, justificado o no, y en la renuncia solo con 15 años de servicio o más.',
    ] },
    { h: 'Cuánto es la liquidación por despido injustificado', ul: [
      'Indemnización constitucional de 3 meses de salario (art. 123 A fr. XXII de la Constitución y art. 48 LFT), que se calcula como 90 días de salario diario integrado.',
      'Prima de antigüedad de 12 días por año, con el salario topado al doble del salario mínimo de tu zona: 630.08 pesos al día en 2026, o 881.74 en la Zona Libre de la Frontera Norte (arts. 162, 485 y 486 LFT).',
      '20 días de salario por año de servicio (art. 50 fr. II LFT): solo si pediste la reinstalación y el patrón se negó en los casos del art. 49, o si rescindes la relación por una falta grave de la empresa (arts. 51 y 52 LFT).',
      'Si el despido se discute en juicio y lo ganas, se añaden salarios vencidos de hasta 12 meses (art. 48 LFT), que esta calculadora no incluye.',
      'En la renuncia, el mutuo consentimiento y el fin de un contrato por obra o tiempo determinado no hay indemnización legal: solo el finiquito y, si corresponde, la prima de antigüedad.',
    ] },
    { h: 'Con qué salario se calcula', p: [
      'El finiquito (días pendientes, vacaciones, prima vacacional y aguinaldo) se paga con el salario diario: el sueldo mensual entre 30 (art. 89 LFT). Las indemnizaciones usan el salario diario integrado, que suma la parte proporcional de las prestaciones (arts. 84 y 89 LFT). La calculadora integra el aguinaldo y la prima vacacional con el mismo factor que la calculadora oficial de los Centros de Conciliación: 1 + (15 + días de vacaciones × 25 %) / 365. Si recibes bonos, vales o comisiones fijas, tu salario integrado es mayor.',
      'Los salarios mínimos de 2026 son 315.04 pesos diarios en general y 440.87 en la Zona Libre de la Frontera Norte (resolución de la CONASAMI publicada en el DOF el 9 de diciembre de 2025).',
    ] },
    { h: 'ISR y cuotas al IMSS', p: [
      'Parte del pago está exenta de ISR (art. 93 de la Ley del ISR): el aguinaldo hasta 30 UMA, la prima vacacional hasta 15 UMA al año y los pagos por separación (indemnización, 20 días por año y prima de antigüedad) hasta 90 UMA por cada año de servicio, contando como año completo toda fracción de más de seis meses. Desde el 1 de febrero de 2026 la UMA vale 117.31 pesos diarios (INEGI); en enero se aplica la de 2025, 113.14.',
      'La empresa retiene el ISR de la parte gravada del finiquito con la tarifa mensual del art. 96 del Anexo 8 de la Resolución Miscelánea Fiscal 2026, menos el subsidio para el empleo si los ingresos del mes no pasan de 11,492.66 pesos. La parte gravada de la indemnización retiene a la tasa que resulta de dividir el ISR de tu último sueldo mensual entre ese sueldo (art. 96). Sobre los días de salario se descuentan las cuotas obreras del IMSS: 2.375 % del salario base de cotización más 0.40 % de lo que exceda de 3 UMA. Quien gana el salario mínimo no tiene retención de ISR por salarios y sus cuotas al IMSS las paga el patrón (art. 36 LSS).',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Cuál es la diferencia entre finiquito y liquidación?', a: 'El finiquito es lo que ya ganaste y se paga siempre, termine como termine la relación: días trabajados, vacaciones, prima vacacional y aguinaldo proporcional. La liquidación es el finiquito más la indemnización, que solo corresponde en el despido injustificado y en la rescisión por culpa de la empresa.' },
    { q: '¿Me pagan los 20 días por año si me despiden?', a: 'No siempre. Según el art. 50 de la LFT y la jurisprudencia de la Suprema Corte, los 20 días por año se pagan cuando el patrón se niega a reinstalarte en los casos del art. 49 o cuando tú rescindes la relación por una falta grave de la empresa (art. 52). Si eliges la indemnización de 3 meses en lugar de la reinstalación, no se suman.' },
    { q: '¿Tengo derecho a prima de antigüedad si renuncio?', a: 'Solo si llevas al menos 15 años de servicio (art. 162 fr. III LFT). Si te despiden, la prima se paga con cualquier antigüedad y aunque el despido sea justificado. En los dos casos son 12 días por año con el salario topado al doble del salario mínimo.' },
    { q: '¿Cuántos días de vacaciones me corresponden?', a: 'Desde 2023, 12 días al cumplir el primer año, 14 el segundo, 16 el tercero, 18 el cuarto y 20 el quinto. Del sexto al décimo año son 22, del undécimo al decimoquinto 24, y así sucesivamente: 2 días más cada cinco años (art. 76 LFT). Si sales antes de cumplir el año, se paga la parte proporcional y la prima vacacional del 25 %.' },
    { q: '¿La liquidación paga ISR?', a: 'Solo la parte que supera las exenciones del art. 93 de la Ley del ISR: 90 UMA por año de servicio para la indemnización y la prima de antigüedad (10,557.90 pesos por año en 2026), 30 UMA para el aguinaldo y 15 UMA para la prima vacacional. La empresa retiene sobre el resto y el impuesto definitivo se ajusta en tu declaración anual.' },
    { q: '¿Qué pasa si firmo un convenio de terminación?', a: 'El convenio debe constar por escrito, detallar lo que se paga y ratificarse ante el Centro de Conciliación; es nulo en lo que suponga renunciar a salarios devengados o prestaciones (art. 33 LFT). La ley no fija indemnización para el mutuo consentimiento: lo que se pague de más es lo que se pacte. Tu contrato colectivo o individual puede mejorar estas cantidades.' },
  ],
};

const en: CountryContent = {
  intro: 'In Mexico the final settlement ("finiquito") is always due when employment ends: days worked, outstanding holiday and holiday bonus, and the pro-rata Christmas bonus (aguinaldo). Severance ("liquidación") adds compensation when the dismissal is unfair or when you leave because of a serious breach by the company. This calculator keeps both apart, applies the Federal Labour Law (LFT) and shows the formula and the article behind each item.',
  sections: [
    { h: 'What the final settlement includes in Mexico', ul: [
      'Pay for the days worked that have not yet been paid (arts. 82 to 89 LFT). The daily wage is the monthly salary divided by 30.',
      'Untaken holiday: the pro-rata share of the current year of service plus any days from previous years that you did not take. Since 2023 the entitlement is 12 days in the first year, 14 in the second, 16 in the third, 18 in the fourth and 20 in the fifth; from the sixth year it rises by 2 days for every five years (arts. 76 and 79 LFT).',
      'Holiday bonus (prima vacacional): at least 25 % of the pay for those holiday days (art. 80 LFT).',
      'Pro-rata Christmas bonus: at least 15 days’ pay a year, in proportion to the days worked in the year (art. 87 LFT).',
      'Seniority premium where it applies: 12 days per year of service (art. 162 LFT). It is paid on any dismissal, justified or not, and on resignation only after 15 or more years of service.',
    ] },
    { h: 'How much severance is for unfair dismissal', ul: [
      'Constitutional compensation of 3 months’ pay (art. 123 A fr. XXII of the Constitution and art. 48 LFT), worked out as 90 days of integrated daily wage.',
      'Seniority premium of 12 days per year, with the wage capped at twice the minimum wage in your zone: 630.08 pesos a day in 2026, or 881.74 in the Northern Border Free Zone (arts. 162, 485 and 486 LFT).',
      '20 days’ pay per year of service (art. 50 fr. II LFT): only if you asked to be reinstated and the employer refused in the cases listed in art. 49, or if you end the relationship because of a serious breach by the company (arts. 51 and 52 LFT).',
      'If the dismissal goes to court and you win, back pay of up to 12 months is added (art. 48 LFT); this calculator does not include it.',
      'Resignation, mutual agreement and the end of a project or fixed-term contract carry no statutory severance: only the final settlement and, where it applies, the seniority premium.',
    ] },
    { h: 'Which wage is used', p: [
      'The final settlement (outstanding days, holiday, holiday bonus and Christmas bonus) is paid at the daily wage: the monthly salary divided by 30 (art. 89 LFT). Severance uses the integrated daily wage, which adds the pro-rata share of benefits (arts. 84 and 89 LFT). The calculator integrates the Christmas bonus and the holiday bonus with the same factor as the official calculator of the Conciliation Centres: 1 + (15 + holiday days × 25 %) / 365. If you receive fixed bonuses, vouchers or commissions, your integrated wage is higher.',
      'The 2026 minimum wages are 315.04 pesos a day in general and 440.87 in the Northern Border Free Zone (CONASAMI resolution published in the DOF on 9 December 2025).',
    ] },
    { h: 'Income tax and IMSS contributions', p: [
      'Part of the payment is exempt from income tax (art. 93 of the Income Tax Law): the Christmas bonus up to 30 UMA, the holiday bonus up to 15 UMA a year and separation payments (severance, 20 days per year and seniority premium) up to 90 UMA per year of service, with any fraction of more than six months counting as a full year. From 1 February 2026 the UMA is 117.31 pesos a day (INEGI); in January the 2025 value, 113.14, applies.',
      'The employer withholds income tax on the taxable part of the final settlement using the art. 96 monthly table in Annex 8 of the 2026 Miscellaneous Tax Resolution, less the employment subsidy if the month’s income does not exceed 11,492.66 pesos. The taxable part of severance is withheld at the rate obtained by dividing the tax on your last monthly salary by that salary (art. 96). Employee IMSS contributions are deducted from the days of pay: 2.375 % of the contribution wage plus 0.40 % of the amount above 3 UMA. Minimum-wage earners have no income tax withheld on their pay, and the employer covers their IMSS contributions (art. 36 LSS).',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'What is the difference between the final settlement and severance?', a: 'The final settlement is what you have already earned and is always due, however the relationship ends: days worked, holiday, holiday bonus and the pro-rata Christmas bonus. Severance is the final settlement plus compensation, which only applies to unfair dismissal and to resignation for the employer’s breach.' },
    { q: 'Am I paid 20 days per year if I am dismissed?', a: 'Not always. Under art. 50 LFT and Supreme Court case law, the 20 days per year are paid when the employer refuses to reinstate you in the cases listed in art. 49, or when you end the relationship because of a serious breach by the company (art. 52). If you choose the 3 months’ compensation instead of reinstatement, they are not added.' },
    { q: 'Do I get the seniority premium if I resign?', a: 'Only with at least 15 years of service (art. 162 fr. III LFT). If you are dismissed, the premium is paid whatever your length of service and even if the dismissal is justified. In both cases it is 12 days per year, with the wage capped at twice the minimum wage.' },
    { q: 'How many days of holiday am I entitled to?', a: 'Since 2023: 12 days on completing the first year, 14 in the second, 16 in the third, 18 in the fourth and 20 in the fifth. From the sixth to the tenth year it is 22, from the eleventh to the fifteenth 24, and so on, 2 more days every five years (art. 76 LFT). If you leave before completing the year, you receive the pro-rata share plus the 25 % holiday bonus.' },
    { q: 'Is severance taxed?', a: 'Only the part above the art. 93 Income Tax Law exemptions: 90 UMA per year of service for severance and the seniority premium (10,557.90 pesos per year in 2026), 30 UMA for the Christmas bonus and 15 UMA for the holiday bonus. The company withholds tax on the rest, and the final tax is settled in your annual return.' },
    { q: 'What happens if I sign a termination agreement?', a: 'The agreement must be in writing, list what is being paid and be ratified before the Conciliation Centre; any clause that waives earned wages or benefits is void (art. 33 LFT). The law sets no compensation for a mutual agreement: anything paid on top is whatever is agreed. Your collective or individual contract may improve these amounts.' },
  ],
};

export const MX_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en };
