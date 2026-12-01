/* Texto explicativo de la página de Türkiye (SEO y ayuda). Redactado con el art. 14 de la Ley 1475, la Ley del Trabajo 4857,
   la GVK, la DVK y la Ley 5510 a mano. Cifras coherentes con src/engine/countries/tr/params.ts. */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'En Turquía, al terminar el contrato la empresa te debe siempre el salario pendiente y las vacaciones no disfrutadas. Según cómo termine, se suman la indemnización por antigüedad (kıdem tazminatı) y la compensación por no darte el preaviso (ihbar tazminatı). Esta calculadora separa cada concepto y te enseña la fórmula y el artículo que lo respalda.',
  sections: [
    { h: 'Qué incluye la liquidación en Turquía', ul: [
      'Salario de los días trabajados del último mes: salario mensual / 30 por cada día (art. 32 de la Ley 4857).',
      'Vacaciones generadas y no disfrutadas, pagadas con el salario del último día (art. 59). El mínimo es de 14 días laborables por año hasta 5 años de antigüedad, 20 hasta 15 años y 26 desde entonces (art. 53).',
      'Preaviso (ihbar tazminatı) si la empresa termina un contrato indefinido sin avisarte: 2 semanas con menos de 6 meses, 4 hasta año y medio, 6 hasta 3 años y 8 con más de 3 años (art. 17).',
      'Indemnización por antigüedad (kıdem tazminatı) en los casos que fija el art. 14 de la Ley 1475, con al menos un año en la empresa.',
    ] },
    { h: 'Cuándo se cobra la kıdem y cuánto es', ul: [
      'Se cobra si la empresa te despide sin una falta grave del art. 25/II, si te vas por una causa justificada del art. 24 (impago, acoso, salud), y si dimites por servicio militar, por jubilación, por haber cumplido los años de seguro y los días cotizados sin la edad o, en el caso de la trabajadora, dentro del año siguiente a su boda.',
      'No se cobra en la dimisión sin esos motivos, en el despido por falta grave ni, por regla general, en el mutuo acuerdo (ikale), donde vale lo que se pacte.',
      'En un contrato temporal que termina solo al llegar la fecha no hay kıdem; sí la hay si la empresa anunció antes que no lo renovaría sin causa justificada (Yargıtay, Pleno civil, 2014).',
      'Son 30 días de salario por año completo, y la fracción de año en proporción. Cada año está limitado por el tope vigente el día de la baja: 64.948,77 TL del 1 de enero al 30 de junio de 2026 y 73.729,87 TL desde el 1 de julio de 2026.',
    ] },
    { h: 'Qué salario se usa', p: [
      'Para la kıdem y el preaviso se usa el salario bruto «vestido» (giydirilmiş ücret): el salario más las ayudas que recibes de forma regular, en dinero o en especie, como comida, transporte o primas fijas. Las horas extra, las primas puntuales y las dietas no cuentan. Las vacaciones no disfrutadas se pagan con el salario sin esas ayudas. El salario diario es el mensual dividido entre 30.',
    ] },
    { h: 'Impuestos y cotizaciones', p: [
      'La kıdem legal está exenta del impuesto sobre la renta (art. 25/7 de la GVK) y no cotiza a la Seguridad Social: solo se retiene el impuesto de timbre del 0,759 %. El preaviso tributa como salario y paga el timbre, pero no cotiza.',
      'El salario del último mes y las vacaciones pagadas cotizan un 14 % a la SGK y un 1 % por desempleo, con una base máxima de 9 veces el salario mínimo en 2026, y tributan. La parte que corresponde al salario mínimo (33.030 TL brutos al mes en 2026) está exenta del impuesto sobre la renta y del timbre una vez al mes. El impuesto sobre la renta se aplica por tramos (15, 20, 27, 35 o 40 %) según lo que hayas ganado en el año; por eso la calculadora muestra el importe bruto.',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Tengo derecho a la kıdem si dimito?', a: 'Por regla general, no. Sí la tienes, con al menos un año de antigüedad, si te vas por servicio militar obligatorio, para jubilarte o cobrar el pago único de la SGK, porque ya tienes los años de seguro y los días cotizados aunque te falte la edad, o si eres mujer y te vas dentro del año siguiente a tu boda. También si dimites por un incumplimiento grave de la empresa (art. 24).' },
    { q: '¿Cuánto preaviso me corresponde?', a: 'Depende de tu antigüedad: 2 semanas con menos de 6 meses, 4 semanas de 6 meses a año y medio, 6 semanas de año y medio a 3 años, y 8 semanas con más de 3 años (art. 17 de la Ley 4857). Si la empresa no te deja trabajar ese periodo, te lo paga con tu salario y ayudas regulares. El contrato o el convenio pueden ampliarlo.' },
    { q: '¿Qué es el tope de la kıdem?', a: 'Es el importe máximo por año de servicio: la gratificación de jubilación de un año del funcionario de mayor rango. Cambia el 1 de enero y el 1 de julio. Del 1 de julio al 31 de diciembre de 2026 es de 73.729,87 TL; si tu salario con ayudas supera esa cifra, cada año se paga con el tope.' },
    { q: '¿La kıdem paga impuestos?', a: 'No paga impuesto sobre la renta ni cotizaciones. Solo se descuenta el impuesto de timbre del 0,759 %. Si la empresa te paga más de lo que marca la ley, el exceso tributa como salario.' },
    { q: '¿Qué pasa si firmo un mutuo acuerdo (ikale)?', a: 'La ley no te da kıdem ni preaviso: cobras lo que pactéis. Si la propuesta vino de la empresa, el Yargıtay exige que obtengas un beneficio razonable (makul yarar), normalmente más que la kıdem y el preaviso que te corresponderían en un despido. Además, no cobrarías la prestación por desempleo.' },
    { q: '¿Se cobran las vacaciones no disfrutadas?', a: 'Sí, siempre, sea cual sea el motivo del fin del contrato (art. 59). Se pagan los días que generaste y no usaste, con el salario del último día. Puedes consultarlos en tu registro de vacaciones (izin kayıt belgesi).' },
  ],
};

const en: CountryContent = {
  intro: 'In Türkiye, when the contract ends the employer always owes you any unpaid salary and untaken annual leave. Depending on how it ends, seniority severance pay (kıdem tazminatı) and pay in lieu of notice (ihbar tazminatı) are added. This calculator keeps each item apart and shows the formula and the article behind it.',
  sections: [
    { h: 'What the final pay includes in Türkiye', ul: [
      'Salary for the days worked in the last month: monthly salary / 30 per day (art. 32 of Law 4857).',
      'Annual leave earned and not taken, paid at the salary on your last day (art. 59). The minimum is 14 working days a year up to 5 years’ service, 20 up to 15 years and 26 after that (art. 53).',
      'Pay in lieu of notice (ihbar tazminatı) if the employer ends an open-ended contract without notice: 2 weeks under 6 months, 4 up to a year and a half, 6 up to 3 years and 8 over 3 years (art. 17).',
      'Seniority severance pay (kıdem tazminatı) in the cases set out in art. 14 of Law 1475, with at least one year’s service.',
    ] },
    { h: 'When kıdem is due and how much it is', ul: [
      'It is due if the employer dismisses you without gross misconduct under art. 25/II, if you leave for just cause under art. 24 (unpaid wages, harassment, health), and if you resign for military service, to retire, because you have the insurance years and contribution days but not the age, or, for women, within one year of marrying.',
      'It is not due on resignation without those reasons, on dismissal for gross misconduct or, as a rule, on mutual agreement (ikale), where whatever is agreed applies.',
      'On a fixed-term contract that simply runs out there is no kıdem; there is if the employer announced beforehand, without just cause, that it would not renew (Court of Cassation, General Assembly, 2014).',
      'It is 30 days’ pay per full year, with part years pro rata. Each year is capped at the amount in force on your last day: TRY 64,948.77 from 1 January to 30 June 2026 and TRY 73,729.87 from 1 July 2026.',
    ] },
    { h: 'Which salary is used', p: [
      'Kıdem and notice pay use the “dressed” gross salary (giydirilmiş ücret): your salary plus the benefits you receive regularly, in cash or in kind, such as meals, transport or fixed bonuses. Overtime, one-off bonuses and expenses do not count. Untaken leave is paid at the salary without those benefits. The daily wage is the monthly salary divided by 30.',
    ] },
    { h: 'Tax and social security', p: [
      'Statutory kıdem is exempt from income tax (art. 25/7 GVK) and carries no social security contributions: only 0.759 % stamp duty is withheld. Notice pay is taxed as salary and bears stamp duty, but no contributions.',
      'The final month’s salary and paid leave carry 14 % SGK and 1 % unemployment contributions, with a ceiling of 9 times the minimum wage in 2026, and are taxed. The part matching the minimum wage (TRY 33,030 gross a month in 2026) is exempt from income tax and stamp duty once a month. Income tax is charged in bands (15, 20, 27, 35 or 40 %) depending on what you have earned during the year, which is why the calculator shows the gross amount.',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'Am I entitled to kıdem if I resign?', a: 'As a rule, no. You are, with at least one year’s service, if you leave for compulsory military service, to retire or take the SGK lump sum, because you already have the insurance years and contribution days even though you are not old enough, or if you are a woman leaving within one year of your wedding. You are also entitled if you resign because of a serious breach by the employer (art. 24).' },
    { q: 'How much notice am I owed?', a: 'It depends on your service: 2 weeks under 6 months, 4 weeks from 6 months to a year and a half, 6 weeks from a year and a half to 3 years, and 8 weeks over 3 years (art. 17 of Law 4857). If the employer does not let you work that period, it pays it with your salary and regular benefits. Your contract or collective agreement can lengthen it.' },
    { q: 'What is the kıdem cap?', a: 'It is the maximum amount per year of service: the one-year retirement bonus of the most senior civil servant. It changes on 1 January and 1 July. From 1 July to 31 December 2026 it is TRY 73,729.87; if your salary with benefits is higher, each year is paid at the cap.' },
    { q: 'Is kıdem taxed?', a: 'It bears no income tax or contributions. Only 0.759 % stamp duty is deducted. If the employer pays more than the law requires, the excess is taxed as salary.' },
    { q: 'What happens if I sign a mutual agreement (ikale)?', a: 'The law gives you no kıdem or notice pay: you receive what you agree. If the employer proposed it, the Court of Cassation requires you to obtain a reasonable benefit (makul yarar), usually more than the kıdem and notice pay a dismissal would give you. You would also lose unemployment benefit.' },
    { q: 'Is untaken leave paid?', a: 'Yes, always, whatever the reason the contract ends (art. 59). You are paid for the days you earned and did not use, at the salary on your last day. You can check them in your leave record (izin kayıt belgesi).' },
  ],
};

const tr: CountryContent = {
  intro: 'Türkiye’de iş sözleşmesi sona erdiğinde işveren size her durumda ödenmemiş ücretinizi ve kullanmadığınız yıllık izinlerin ücretini borçludur. Sözleşmenin nasıl sona erdiğine göre bunlara kıdem tazminatı ve bildirim süresine uyulmamasının karşılığı olan ihbar tazminatı eklenir. Bu hesaplayıcı her kalemi ayrı gösterir, formülünü ve dayandığı maddeyi açıklar.',
  sections: [
    { h: 'Türkiye’de işten ayrılırken neler ödenir', ul: [
      'Son ayda çalışılan günlerin ücreti: her gün için aylık ücret / 30 (4857 sayılı İş Kanunu md. 32).',
      'Hak edilen ve kullanılmayan yıllık izin ücreti, son günkü ücret üzerinden ödenir (md. 59). Asgari izin süresi, kıdemi 5 yıla kadar olanlar için yılda 14 iş günü, 15 yıla kadar olanlar için 20 iş günü, daha uzun kıdemi olanlar için 26 iş günüdür (md. 53).',
      'İşveren belirsiz süreli bir sözleşmeyi bildirim süresi tanımadan feshederse ihbar tazminatı: kıdem 6 aydan azsa 2 hafta, bir buçuk yıla kadar 4 hafta, 3 yıla kadar 6 hafta, 3 yıldan fazlaysa 8 hafta (md. 17).',
      'En az bir yıllık kıdemle, 1475 sayılı Kanun md. 14’te sayılan hâllerde kıdem tazminatı.',
    ] },
    { h: 'Kıdem tazminatı ne zaman ödenir ve ne kadardır', ul: [
      'İşveren sizi md. 25/II’de sayılan ağır bir kusurunuz olmadan işten çıkarırsa, md. 24’teki haklı bir nedenle (ücretin ödenmemesi, taciz, sağlık) ayrılırsanız ya da askerlik, emeklilik, yaş dışındaki sigortalılık süresi ve prim gün sayısı şartlarını doldurmanız nedeniyle veya kadın çalışan olarak evlendiğiniz tarihten itibaren bir yıl içinde istifa ederseniz ödenir.',
      'Bu nedenler olmadan istifa ettiğinizde, ağır kusur nedeniyle işten çıkarıldığınızda ve kural olarak ikale (karşılıklı anlaşmayla fesih) hâlinde ödenmez; ikalede ne kararlaştırılmışsa o geçerlidir.',
      'Belirli süreli bir sözleşme yalnızca süresi dolduğu için sona ererse kıdem tazminatı doğmaz; ancak işveren haklı bir neden olmaksızın sözleşmeyi yenilemeyeceğini önceden bildirmişse doğar (Yargıtay Hukuk Genel Kurulu, 2014).',
      'Her tam hizmet yılı için 30 günlük ücret tutarındadır; yıldan artan süreler oranlanarak hesaplanır. Her yıl için ödenecek tutar, işten ayrıldığınız gün geçerli olan kıdem tazminatı tavanını aşamaz: 1 Ocak–30 Haziran 2026 arasında 64.948,77 TL, 1 Temmuz 2026’dan itibaren 73.729,87 TL.',
    ] },
    { h: 'Hangi ücret esas alınır', p: [
      'Kıdem ve ihbar tazminatında giydirilmiş brüt ücret esas alınır: ücretiniz ile düzenli olarak para veya ayni şekilde aldığınız yemek, yol ya da sabit prim gibi yardımların toplamı. Fazla mesai ücretleri, arızi primler ve harcırahlar dikkate alınmaz. Kullanılmayan yıllık izinlerin ücreti bu yardımlar eklenmeden ödenir. Günlük ücret, aylık ücretin 30’a bölünmesiyle bulunur.',
    ] },
    { h: 'Vergiler ve sigorta primleri', p: [
      'Yasal kıdem tazminatı gelir vergisinden istisnadır (GVK md. 25/7) ve SGK primine tabi değildir; yalnızca %0,759 damga vergisi kesilir. İhbar tazminatı ücret gibi gelir vergisine ve damga vergisine tabidir, ancak üzerinden SGK primi kesilmez.',
      'Son ayın ücreti ve ödenen yıllık izin ücreti üzerinden %14 SGK primi ve %1 işsizlik sigortası primi kesilir; 2026’da prime esas kazanç üst sınırı asgari ücretin 9 katıdır. Bu tutarlar ayrıca vergilendirilir. Asgari ücrete denk gelen kısım (2026’da aylık brüt 33.030 TL) ayda bir kez gelir vergisi ve damga vergisinden istisnadır. Gelir vergisi, yıl içinde elde ettiğiniz kazanca göre dilimler hâlinde (%15, %20, %27, %35 veya %40) uygulanır; bu nedenle hesaplayıcı brüt tutarı gösterir.',
    ] },
  ],
  faqTitle: 'Sıkça sorulan sorular',
  faq: [
    { q: 'İstifa edersem kıdem tazminatı alabilir miyim?', a: 'Kural olarak hayır. En az bir yıllık kıdeminiz varsa şu hâllerde alırsınız: zorunlu askerlik hizmeti nedeniyle, emekli olmak veya SGK’dan toptan ödeme almak için, yaş şartı dışında sigortalılık süresini ve prim gün sayısını zaten doldurmuş olduğunuz için ayrılırsanız ya da kadın çalışan olarak evlendiğiniz tarihten itibaren bir yıl içinde ayrılırsanız. İşverenin ağır bir yükümlülük ihlali nedeniyle haklı nedenle istifa ederseniz (md. 24) de hak kazanırsınız.' },
    { q: 'Ne kadar ihbar süresine hakkım var?', a: 'Kıdeminize bağlıdır: 6 aydan az ise 2 hafta, 6 aydan bir buçuk yıla kadar 4 hafta, bir buçuk yıldan 3 yıla kadar 6 hafta, 3 yıldan fazla ise 8 hafta (4857 sayılı İş Kanunu md. 17). İşveren bu süre boyunca çalışmanıza izin vermezse, bu süreye ait ücreti düzenli yardımlarınızla birlikte öder. İş sözleşmeniz veya toplu iş sözleşmesi bu süreleri uzatabilir.' },
    { q: 'Kıdem tazminatı tavanı nedir?', a: 'Hizmet yılı başına ödenebilecek en yüksek tutardır: en yüksek devlet memuruna bir hizmet yılı için ödenen emeklilik ikramiyesine eşittir. 1 Ocak ve 1 Temmuz’da değişir. 1 Temmuz–31 Aralık 2026 döneminde 73.729,87 TL’dir; yardımlar dâhil ücretiniz bu tutarı aşıyorsa her yıl tavan üzerinden ödenir.' },
    { q: 'Kıdem tazminatından vergi kesilir mi?', a: 'Gelir vergisi ve SGK primi kesilmez. Yalnızca %0,759 damga vergisi kesilir. İşveren kanunda öngörülenden fazlasını öderse, aşan kısım ücret gibi vergilendirilir.' },
    { q: 'İkale (karşılıklı anlaşmayla fesih) imzalarsam ne olur?', a: 'Kanun size kıdem veya ihbar tazminatı hakkı tanımaz: kararlaştırdığınız tutarı alırsınız. Teklif işverenden geldiyse Yargıtay, makul bir yarar elde etmenizi arar; bu genellikle işten çıkarılsaydınız alacağınız kıdem ve ihbar tazminatından fazlasıdır. Ayrıca işsizlik ödeneği de alamazsınız.' },
    { q: 'Kullanılmayan yıllık izinlerin ücreti ödenir mi?', a: 'Evet, sözleşme hangi nedenle sona ererse ersin her zaman ödenir (md. 59). Hak ettiğiniz ve kullanmadığınız günler, son günkü ücretiniz üzerinden ödenir. Bu günleri izin kayıt belgenizden kontrol edebilirsiniz.' },
  ],
};

export const TR_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en, tr };
