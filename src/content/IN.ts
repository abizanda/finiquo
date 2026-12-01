/* Texto explicativo de la página de India (SEO y ayuda). Redactado con el Code on Social Security 2020, el Industrial
   Relations Code 2020, el Code on Wages 2019 y los Income-tax Act 1961 y 2025 a mano; cifras coherentes con el módulo.
   Formato: secciones con párrafos o listas, y preguntas frecuentes que también se publican como FAQPage (JSON-LD). */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'En India, al terminar un empleo se cobra la liquidación final («full and final settlement»): el salario de los días trabajados, las vacaciones acumuladas y, si corresponde, la gratuity y la indemnización por retrenchment. Desde el 21 de noviembre de 2025 rigen los cuatro Códigos Laborales, que sustituyen a la Payment of Gratuity Act y a la Industrial Disputes Act. Esta calculadora aplica la norma vigente en tu fecha de salida y te enseña la fórmula y el artículo de cada concepto.',
  sections: [
    { h: 'Qué incluye la liquidación final en India', ul: [
      'Salario de los días trabajados del último mes. Con el Code on Wages, si te despiden o dimites la empresa debe pagarlo en dos días laborables (art. 17(2)).',
      'Vacaciones acumuladas (earned leave) sin disfrutar, según tu política de vacaciones: (básico + DA) / 30 o / 26 por día.',
      'Gratuity, si cumples la antigüedad mínima.',
      'En el retrenchment: un mes de preaviso o su salario, 15 días de salario por año de servicio y, desde el 21-11-2025, otros 15 días a través del Worker Re-skilling Fund.',
    ] },
    { h: 'Cómo se calcula la gratuity', ul: [
      '15 días de salario por año de servicio: salario mensual / 26 × 15 × años. La fracción de más de seis meses cuenta como un año (art. 53(2) del Code on Social Security).',
      'Hacen falta 5 años de servicio continuo, salvo fallecimiento o incapacidad. En los contratos de duración determinada basta un año si terminan desde el 21-11-2025 (art. 2(o) del IR Code y regla 33 de las Social Security (Central) Rules 2026).',
      'Con 4 años y 240 días trabajados en el quinto, los tribunales no coinciden: el Madras High Court reconoce la gratuity y el Karnataka High Court no. La calculadora exige los 5 años completos y te deja aplicar el otro criterio.',
      'Tope: 20 lakh de rupias (2 000 000 ₹).',
      'En un despido por falta grave solo puede perderse, en parte o del todo, en los casos del art. 53(6): daños a bienes de la empresa, violencia o un delito de «moral turpitude» cometido en el trabajo.',
    ] },
    { h: 'Qué salario se usa', p: [
      'Antes del 21-11-2025, la gratuity se calculaba con básico + dearness allowance (DA) y la indemnización por retrenchment con el salario medio con todos los complementos. Con los Códigos, ambas usan los «wages»: básico + DA + retaining allowance, más lo que el resto de complementos (HRA, special allowance, transporte…) supere del 50 % de la remuneración total. Por ejemplo, con 40 000 ₹ de básico + DA y 60 000 ₹ de complementos, el 50 % de los 100 000 ₹ es 50 000 ₹; los complementos lo superan en 10 000 ₹, así que los «wages» son 50 000 ₹.',
      'La indemnización por retrenchment es para los «workers» con al menos un año de servicio. No lo son quienes tienen funciones directivas o de administración ni los supervisores que cobran más de 18 000 ₹ al mes. En establecimientos industriales con 300 trabajadores o más, la empresa necesita además permiso previo del Gobierno.',
    ] },
    { h: 'Impuestos y EPF', p: [
      'La gratuity está exenta hasta 20 lakh, calculada con la fórmula de la Payment of Gratuity Act sobre básico + DA: si con los Códigos cobras más por la regla del 50 %, la diferencia puede tributar. Las vacaciones están exentas hasta 25 lakh, con un máximo de 10 meses de salario y 30 días por año de servicio. La indemnización por retrenchment está exenta hasta 5 lakh. Desde el 1 de abril de 2026 estas exenciones están en el art. 19 del Income-tax Act 2025; antes, en el art. 10(10), 10(10AA) y 10(10B) del Income-tax Act 1961.',
      'El resto tributa como salario según tus tramos, que dependen de tus otros ingresos y del régimen fiscal elegido. Por eso la calculadora muestra el importe bruto. La aportación del trabajador al EPF es el 12 % del salario del último mes, normalmente hasta el tope legal de 15 000 ₹ al mes (25 000 ₹ desde el 17-9-2026).',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Cuándo tengo derecho a la gratuity?', a: 'Al terminar el empleo por jubilación, dimisión, despido o fin de contrato, si llevas 5 años de servicio continuo en un establecimiento con 10 o más empleados. En los contratos de duración determinada basta un año si el contrato terminó desde el 21-11-2025. En caso de fallecimiento o incapacidad no hace falta antigüedad mínima.' },
    { q: '¿Cuentan 4 años y 7 meses como 5 años?', a: 'No. La regla de que más de seis meses cuentan como un año sirve para calcular el importe, no para cumplir los 5 años. Algunos tribunales (Madras High Court) aceptan 4 años más 240 días trabajados en el quinto y otros (Karnataka High Court) no. Con 4 años y 7 meses ni siquiera se llega a esos 240 días.' },
    { q: '¿Qué cambia con los Códigos Laborales desde el 21 de noviembre de 2025?', a: 'La gratuity y el retrenchment se calculan con los «wages» del Código, con la regla del 50 %. Los contratos de duración determinada dan derecho a gratuity con un año. En el retrenchment se añaden 15 días de salario a través del Worker Re-skilling Fund. La fórmula de 15 días por año y el tope de 20 lakh no cambian.' },
    { q: '¿Me pagan algo si dimito?', a: 'Sí: el salario de los días trabajados, las vacaciones acumuladas y la gratuity si llevas 5 años. No hay indemnización. Si no cumples el preaviso del contrato, la empresa puede descontar ese salario si el contrato lo prevé. La salida de mutuo acuerdo se trata igual, salvo lo que se pacte de más.' },
    { q: '¿Cuánto es la indemnización por retrenchment?', a: '15 días de salario medio por año de servicio (la fracción de más de seis meses cuenta como un año), más un mes de preaviso o su salario, y se suma a la gratuity. Desde el 21-11-2025, la empresa ingresa además 15 días de salario en un fondo público que te los abona en 45 días.' },
    { q: '¿La gratuity paga impuestos?', a: 'Está exenta hasta 20 lakh en toda tu vida laboral, calculada sobre básico + DA. Lo que cobres por encima, por ejemplo por la regla del 50 % de los Códigos, tributa como salario. Los empleados públicos tienen sus propias reglas, que esta calculadora no aplica.' },
  ],
};

const en: CountryContent = {
  intro: 'In India, when a job ends you receive a full and final settlement: pay for the days worked, unused earned leave and, where due, gratuity and retrenchment compensation. Since 21 November 2025 the four Labour Codes have been in force, replacing the Payment of Gratuity Act and the Industrial Disputes Act. This calculator applies the law in force on your last working day and shows the formula and the section behind each item.',
  sections: [
    { h: 'What the full and final settlement includes in India', ul: [
      'Pay for the days worked in the final month. Under the Code on Wages, if you are dismissed, retrenched or resign, the employer must pay it within two working days (s. 17(2)).',
      'Unused earned leave, under your leave policy: (basic + DA) / 30 or / 26 per day.',
      'Gratuity, if you meet the minimum length of service.',
      'On retrenchment: one month’s notice or pay in lieu, 15 days’ pay per year of service and, from 21-11-2025, another 15 days through the Worker Re-skilling Fund.',
    ] },
    { h: 'How gratuity is worked out', ul: [
      '15 days’ wages for each year of service: monthly wages / 26 × 15 × years. A part-year above six months counts as a full year (s. 53(2) of the Code on Social Security).',
      'You need 5 years of continuous service, except on death or disablement. Fixed-term contracts that end on or after 21-11-2025 qualify after one year (s. 2(o) of the IR Code and rule 33 of the Social Security (Central) Rules 2026).',
      'Courts disagree on 4 years plus 240 days worked in the fifth year: the Madras High Court allows gratuity and the Karnataka High Court does not. The calculator requires 5 full years and lets you apply the other view.',
      'Ceiling: ₹20 lakh (₹2,000,000).',
      'On dismissal for misconduct it can only be forfeited, wholly or partly, in the cases of s. 53(6): damage to the employer’s property, violence or an offence involving moral turpitude committed in the course of employment.',
    ] },
    { h: 'Which pay is used', p: [
      'Before 21-11-2025, gratuity was based on basic pay + dearness allowance (DA), and retrenchment compensation on average pay including all allowances. Under the Codes both use “wages”: basic + DA + retaining allowance, plus any amount by which the other allowances (HRA, special allowance, conveyance…) exceed 50 % of total pay. For example, with ₹40,000 of basic + DA and ₹60,000 of allowances, 50 % of the ₹100,000 total is ₹50,000; the allowances exceed it by ₹10,000, so wages are ₹50,000.',
      'Retrenchment compensation is for “workers” with at least one year of service. People in managerial or administrative roles, and supervisors earning more than ₹18,000 a month, are not workers. Industrial establishments with 300 or more workers also need prior government permission.',
    ] },
    { h: 'Tax and EPF', p: [
      'Gratuity is exempt up to ₹20 lakh, worked out with the Payment of Gratuity Act formula on basic + DA: if the 50 % rule under the Codes gives you more, the difference may be taxed. Leave encashment is exempt up to ₹25 lakh, capped at 10 months’ salary and 30 days per year of service. Retrenchment compensation is exempt up to ₹5 lakh. From 1 April 2026 these exemptions are in s. 19 of the Income-tax Act 2025; before that, in s. 10(10), 10(10AA) and 10(10B) of the Income-tax Act 1961.',
      'Everything else is taxed as salary at your slab rates, which depend on your other income and the tax regime you chose. That is why the calculator shows the gross amount. The employee’s EPF contribution is 12 % of the final month’s wages, usually up to the statutory ceiling of ₹15,000 a month (₹25,000 from 17-9-2026).',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'When am I entitled to gratuity?', a: 'When your job ends through retirement, resignation, termination or the end of a contract, if you have 5 years of continuous service in an establishment with 10 or more employees. Fixed-term contracts that ended on or after 21-11-2025 qualify after one year. On death or disablement there is no minimum service.' },
    { q: 'Do 4 years and 7 months count as 5 years?', a: 'No. The rule that more than six months count as a year is for working out the amount, not for reaching the 5 years. Some courts (Madras High Court) accept 4 years plus 240 days worked in the fifth year and others (Karnataka High Court) do not. With 4 years and 7 months you cannot even reach those 240 days.' },
    { q: 'What changed with the Labour Codes from 21 November 2025?', a: 'Gratuity and retrenchment compensation are worked out on the Code’s “wages”, with the 50 % rule. Fixed-term contracts qualify for gratuity after one year. Retrenchment adds 15 days’ wages through the Worker Re-skilling Fund. The 15-days-per-year formula and the ₹20 lakh ceiling have not changed.' },
    { q: 'Do I get anything if I resign?', a: 'Yes: pay for the days worked, unused earned leave and gratuity if you have 5 years. There is no severance. If you do not serve the notice in your contract, the employer may recover that pay if the contract allows it. A mutual separation is treated the same way, apart from any extra amount you agree.' },
    { q: 'How much is retrenchment compensation?', a: '15 days’ average pay for each year of service (a part-year above six months counts as a year), plus one month’s notice or pay in lieu, on top of gratuity. From 21-11-2025 the employer also pays 15 days’ wages into a government fund, which credits them to you within 45 days.' },
    { q: 'Is gratuity taxed?', a: 'It is exempt up to ₹20 lakh across your working life, worked out on basic + DA. Anything above that, for example because of the 50 % rule under the Codes, is taxed as salary. Government employees have their own rules, which this calculator does not apply.' },
  ],
};

export const IN_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en };
