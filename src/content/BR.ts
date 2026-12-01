/* Texto explicativo de la página de Brasil (SEO y ayuda). Redactado con la CLT, la Lei 12.506/2011, la Lei 8.036/1990
   y las tablas oficiales de 2026 (INSS: Portaria Interministerial MPS/MF nº 13/2026; IRRF: Receita Federal y Lei 15.270/2025).
   Cifras y artículos coherentes con src/engine/countries/br/module.ts. */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'La rescisión (rescisão) es lo que la empresa te debe pagar cuando termina tu contrato de trabajo en Brasil. Lo que incluye depende de cómo termina: el despido sin justa causa es el caso que más paga, con aviso previo, multa del 40 % del FGTS y retirada del fondo. Esta calculadora aplica la CLT y te enseña la fórmula y la norma de cada concepto, y si paga INSS e impuesto sobre la renta (IRRF).',
  sections: [
    { h: 'Qué incluye la rescisión en Brasil', ul: [
      'El salario de los días trabajados en el último mes (saldo de salário).',
      'El aviso previo (aviso prévio): si la empresa te despide sin justa causa y no te lo deja trabajar, te paga 30 días más 3 por cada año completo, hasta 90 (Lei 12.506/2011). Esos días cuentan como tiempo de servicio (art. 487 §1º CLT).',
      'El 13.º salario proporcional: 1/12 del salario por cada mes del año con 15 días o más de trabajo (Lei 4.090/1962). Se pierde en el despido por justa causa.',
      'Las vacaciones (férias) vencidas y proporcionales, siempre con un tercio más (art. 7.º XVII de la Constitución). Las que pasaron de su plazo de disfrute se pagan en doble (art. 137 CLT).',
      'La multa del FGTS: el 40 % de todo lo depositado en el FGTS durante el contrato en el despido sin justa causa, y el 20 % en la rescisión por acuerdo.',
    ] },
    { h: 'Qué cambia según cómo termina el contrato', ul: [
      'Despido sin justa causa: todo lo anterior, la retirada del saldo del FGTS y el seguro de desempleo (seguro-desemprego) si cumples los requisitos.',
      'Rescisión por acuerdo (art. 484-A CLT): la mitad del aviso indemnizado y una multa del 20 %. Puedes retirar hasta el 80 % del FGTS y no hay seguro de desempleo.',
      'Fin de contrato de duración determinada: salario, 13.º y vacaciones, sin aviso ni multa, pero con retirada del FGTS. Si la empresa lo rompe antes de plazo sin justa causa, te debe la mitad de lo que faltaba por cobrar (art. 479 CLT).',
      'Dimisión (pedido de demissão): salario, 13.º y vacaciones. Debes 30 días de aviso; si no los trabajas, la empresa puede descontarlos (art. 487 §2º CLT). No hay multa ni retirada del FGTS.',
      'Despido por justa causa (art. 482 CLT): solo el salario de los días trabajados y las vacaciones vencidas con su tercio.',
    ] },
    { h: 'Cómo se calcula', p: [
      'Se parte del salario bruto mensual, con la media de horas extra, comisiones y pluses habituales. Un día vale 1/30 del salario. El aviso indemnizado se proyecta: la fecha de salida se alarga los días del aviso, y esos días pueden sumar un mes más de 13.º y de vacaciones. Por eso la fecha de salida en la cartera de trabajo es la del fin del aviso.',
      'La multa del FGTS se calcula sobre todos los depósitos del contrato con sus intereses, sin restar lo que hayas retirado, más los depósitos de la propia rescisión, como hace el sistema FGTS Digital. El TST no incluye el depósito del aviso indemnizado (OJ 42 SDI-1); la calculadora te dice cuánto cambia con ese criterio. El saldo exacto figura como «para fins rescisórios» en el extracto del FGTS. Si no lo indicas, la calculadora lo estima con el 8 % de tu salario actual y avisa de que es una estimación.',
    ] },
    { h: 'Impuestos y cotizaciones', p: [
      'El salario de los días trabajados y el 13.º pagan INSS (del 7,5 % al 14 % por tramos en 2026, con un techo de R$ 8.475,55 al mes) e IRRF. El 13.º se calcula aparte del salario del mes, con las mismas tablas aplicadas solo a su importe. Desde enero de 2026 la Lei 15.270/2025 deja a cero el IRRF hasta R$ 5.000 de rendimiento mensual y lo reduce de forma decreciente hasta R$ 7.350, también en el 13.º.',
      'El aviso indemnizado, las vacaciones pagadas en la rescisión con su tercio y la multa del FGTS no pagan INSS ni IRRF (Lei 8.212/1991, art. 28 §9º; IN RFB 1.500/2014). Para el IRRF se usa el descuento simplificado mensual o las deducciones legales (INSS y dependientes), lo que sea más favorable.',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Cuántos días de aviso previo me corresponden?', a: '30 días si llevas hasta un año en la empresa y 3 días más por cada año completo, hasta 90 (Lei 12.506/2011). Con 10 años son 60 días y desde 20 años, 90. Los días extra por antigüedad solo los paga la empresa: si dimites, tu aviso es siempre de 30 días.' },
    { q: '¿Qué es la proyección del aviso previo?', a: 'Cuando la empresa paga el aviso sin que lo trabajes, ese período cuenta como tiempo de servicio (art. 487 §1º CLT). Por eso el 13.º y las vacaciones se calculan hasta la fecha final del aviso, y la fecha de salida en la cartera de trabajo es la del fin del aviso (OJ 82 SDI-1 del TST).' },
    { q: '¿Cómo se calcula la multa del 40 % del FGTS?', a: 'Es el 40 % de todos los depósitos que la empresa hizo en tu cuenta del FGTS durante el contrato, con intereses y actualización, aunque hayas retirado una parte (art. 18 §1º de la Lei 8.036/1990). Se suman los depósitos de la rescisión (el TST excluye el del aviso indemnizado). En la rescisión por acuerdo es el 20 %.' },
    { q: '¿Cobro algo si dimito?', a: 'Sí: el salario de los días trabajados, el 13.º proporcional y las vacaciones vencidas y proporcionales con su tercio (Súmulas 171 y 261 del TST). No hay multa del FGTS ni puedes retirar el saldo, y debes 30 días de aviso.' },
    { q: '¿Qué pierdo en un despido por justa causa?', a: 'El aviso previo, el 13.º proporcional, las vacaciones proporcionales, la multa del FGTS, la retirada del saldo y el seguro de desempleo. Solo cobras el salario de los días trabajados y las vacaciones vencidas con su tercio. Si crees que la causa no existe, puedes reclamar ante la Justicia del Trabajo.' },
    { q: '¿En qué plazo me tienen que pagar la rescisión?', a: 'En 10 días desde el fin del contrato (art. 477 §6º CLT). Si la empresa se retrasa, te debe además una multa de un mes de salario (art. 477 §8º CLT).' },
  ],
};

const en: CountryContent = {
  intro: 'The final settlement (rescisão) is what the company must pay you when your employment contract ends in Brazil. What it includes depends on how the contract ends: dismissal without just cause pays the most, with notice pay, the 40 % FGTS fine and release of the fund. This calculator applies the CLT and shows the formula and the rule behind each item, and whether it carries INSS and income tax (IRRF).',
  sections: [
    { h: 'What the final settlement includes in Brazil', ul: [
      'Pay for the days worked in the final month (saldo de salário).',
      'Notice (aviso prévio): if the company dismisses you without just cause and does not let you work your notice, it pays 30 days plus 3 for each complete year, up to 90 (Lei 12.506/2011). Those days count as length of service (art. 487 §1º CLT).',
      'The pro-rata 13th salary: 1/12 of your salary for each month of the year with 15 or more days worked (Lei 4.090/1962). It is lost on dismissal for just cause.',
      'Outstanding and pro-rata holidays (férias), always with an extra third (art. 7 XVII of the Constitution). Holidays past their deadline are paid double (art. 137 CLT).',
      'The FGTS fine: 40 % of everything paid into the FGTS during the contract on dismissal without just cause, and 20 % on termination by agreement.',
    ] },
    { h: 'What changes with the way the contract ends', ul: [
      'Dismissal without just cause: all of the above, release of the FGTS balance and unemployment insurance (seguro-desemprego) if you qualify.',
      'Termination by agreement (art. 484-A CLT): half the notice pay and a 20 % fine. You can withdraw up to 80 % of the FGTS and there is no unemployment insurance.',
      'End of a fixed-term contract: salary, 13th salary and holidays, with no notice or fine, but the FGTS is released. If the company ends it early without just cause, it owes you half of what you would have earned until the end date (art. 479 CLT).',
      'Resignation (pedido de demissão): salary, 13th salary and holidays. You owe 30 days’ notice; if you do not work it, the company may deduct it (art. 487 §2º CLT). No fine and no FGTS withdrawal.',
      'Dismissal for just cause (art. 482 CLT): only pay for the days worked and outstanding holidays with their third.',
    ] },
    { h: 'How it is worked out', p: [
      'The starting point is the gross monthly salary, including the average of regular overtime, commission and allowances. One day is worth 1/30 of the salary. Notice paid in lieu is projected: the leaving date moves forward by the notice days, which can add another month of 13th salary and holidays. That is why the leaving date on the work card is the end of the notice period.',
      'The FGTS fine is worked out on all deposits made during the contract with their interest, without subtracting withdrawals, plus the deposits made with the settlement, as the FGTS Digital system does. The TST leaves out the deposit on notice paid in lieu (OJ 42 SDI-1); the calculator shows how much that would change. The exact balance appears as “para fins rescisórios” on your FGTS statement. If you do not enter it, the calculator estimates it at 8 % of your current salary and tells you it is an estimate.',
    ] },
    { h: 'Tax and social security', p: [
      'Pay for days worked and the 13th salary carry INSS (7.5 % to 14 % in bands in 2026, with a ceiling of R$8,475.55 per month) and income tax (IRRF). The 13th salary is worked out separately from the month’s salary, applying the same tables to its amount alone. From January 2026, Lei 15.270/2025 reduces IRRF to zero up to R$5,000 of monthly income and tapers the reduction up to R$7,350, including on the 13th salary.',
      'Notice paid in lieu, holidays paid on termination with their third and the FGTS fine carry no INSS or income tax (Lei 8.212/1991, art. 28 §9º; IN RFB 1.500/2014). Income tax withholding uses the monthly simplified allowance or the legal deductions (INSS and dependants), whichever is more favourable.',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'How many days’ notice am I entitled to?', a: '30 days if you have been with the company for up to a year, plus 3 days for each complete year, up to 90 (Lei 12.506/2011). With 10 years it is 60 days, and from 20 years it is 90. Only the employer pays the extra days for length of service: if you resign, your notice is always 30 days.' },
    { q: 'What is the notice projection?', a: 'When the company pays your notice without you working it, that period counts as length of service (art. 487 §1º CLT). So the 13th salary and holidays are worked out up to the end of the notice period, and the leaving date on your work card is the end of the notice (OJ 82 SDI-1 of the TST).' },
    { q: 'How is the 40 % FGTS fine worked out?', a: 'It is 40 % of all deposits the company made into your FGTS account during the contract, with interest and indexation, even if you have withdrawn part of it (art. 18 §1º of Lei 8.036/1990). The settlement deposits are added (the TST leaves out the one on notice paid in lieu). On termination by agreement it is 20 %.' },
    { q: 'Do I get anything if I resign?', a: 'Yes: pay for the days worked, the pro-rata 13th salary and outstanding and pro-rata holidays with their third (Súmulas 171 and 261 of the TST). There is no FGTS fine, you cannot withdraw the balance, and you owe 30 days’ notice.' },
    { q: 'What do I lose on a dismissal for just cause?', a: 'Notice, the pro-rata 13th salary, pro-rata holidays, the FGTS fine, release of the balance and unemployment insurance. You only receive pay for the days worked and outstanding holidays with their third. If you believe the cause does not exist, you can bring a claim before the Labour Court.' },
    { q: 'How soon must the settlement be paid?', a: 'Within 10 days of the end of the contract (art. 477 §6º CLT). If the company is late, it also owes you a fine of one month’s salary (art. 477 §8º CLT).' },
  ],
};

const pt: CountryContent = {
  intro: 'A rescisão é o que a empresa precisa pagar a você quando o seu contrato de trabalho termina no Brasil. O que ela inclui depende da forma de término: a dispensa sem justa causa é o caso que mais paga, com aviso prévio, multa de 40% do FGTS e saque do fundo. Esta calculadora aplica a CLT e mostra a fórmula e a norma de cada verba, e se ela tem desconto de INSS e de imposto de renda (IRRF).',
  sections: [
    { h: 'O que a rescisão inclui no Brasil', ul: [
      'O salário dos dias trabalhados no último mês (saldo de salário).',
      'O aviso prévio: se a empresa dispensar você sem justa causa e não deixar você cumprir o aviso, ela paga 30 dias mais 3 por ano completo de serviço, até 90 (Lei 12.506/2011). Esses dias contam como tempo de serviço (art. 487 §1º da CLT).',
      'O 13º salário proporcional: 1/12 do salário por mês do ano com 15 dias ou mais de trabalho (Lei 4.090/1962). Você perde esse direito na dispensa por justa causa.',
      'As férias vencidas e proporcionais, sempre com o acréscimo de 1/3 (art. 7º, XVII, da Constituição). As que passaram do prazo de concessão são pagas em dobro (art. 137 da CLT).',
      'A multa do FGTS: 40% de tudo o que foi depositado no FGTS durante o contrato na dispensa sem justa causa, e 20% na rescisão por acordo.',
    ] },
    { h: 'O que muda conforme a forma de término do contrato', ul: [
      'Dispensa sem justa causa: tudo o que foi listado acima, o saque do saldo do FGTS e o seguro-desemprego, se você cumprir os requisitos.',
      'Rescisão por acordo (art. 484-A da CLT): metade do aviso prévio indenizado e multa de 20%. Você pode sacar até 80% do FGTS e não há seguro-desemprego.',
      'Término de contrato por prazo determinado: salário, 13º e férias, sem aviso nem multa, mas com saque do FGTS. Se a empresa encerrar o contrato antes do prazo sem justa causa, deve a você metade do que faltava receber (art. 479 da CLT).',
      'Pedido de demissão: salário, 13º e férias. Você deve 30 dias de aviso; se não cumprir, a empresa pode descontá-los (art. 487 §2º da CLT). Não há multa nem saque do FGTS.',
      'Dispensa por justa causa (art. 482 da CLT): apenas o salário dos dias trabalhados e as férias vencidas com o acréscimo de 1/3.',
    ] },
    { h: 'Como é feito o cálculo', p: [
      'O ponto de partida é o salário bruto mensal, com a média de horas extras, comissões e adicionais habituais. Um dia vale 1/30 do salário. O aviso indenizado é projetado: a data de saída é estendida pelos dias do aviso, e esses dias podem somar mais um mês de 13º e de férias. Por isso a data de saída na carteira de trabalho é a do fim do aviso.',
      'A multa do FGTS é calculada sobre todos os depósitos do contrato com os juros, sem descontar o que você sacou, mais os depósitos da própria rescisão, como faz o sistema FGTS Digital. O TST não inclui o depósito sobre o aviso indenizado (OJ 42 da SDI-1); a calculadora mostra quanto o valor muda com esse critério. O saldo exato aparece como “para fins rescisórios” no extrato do FGTS. Se você não informar esse valor, a calculadora o estima com 8% do seu salário atual e avisa que é uma estimativa.',
    ] },
    { h: 'Impostos e contribuições', p: [
      'O salário dos dias trabalhados e o 13º têm desconto de INSS (de 7,5% a 14% por faixas em 2026, com teto de R$ 8.475,55 por mês) e de IRRF. O 13º é calculado separadamente do salário do mês, com as mesmas tabelas aplicadas só ao seu valor. Desde janeiro de 2026, a Lei 15.270/2025 zera o IRRF para rendimentos mensais de até R$ 5.000 e o reduz de forma decrescente até R$ 7.350, inclusive no 13º.',
      'O aviso indenizado, as férias pagas na rescisão com o acréscimo de 1/3 e a multa do FGTS não têm desconto de INSS nem de IRRF (Lei 8.212/1991, art. 28 §9º; IN RFB 1.500/2014). Para o IRRF, usa-se o desconto simplificado mensal ou as deduções legais (INSS e dependentes), o que for mais vantajoso.',
    ] },
  ],
  faqTitle: 'Perguntas frequentes',
  faq: [
    { q: 'A quantos dias de aviso prévio eu tenho direito?', a: '30 dias se você tem até um ano de empresa, mais 3 dias por ano completo, até 90 (Lei 12.506/2011). Com 10 anos são 60 dias e, a partir de 20 anos, 90. Só a empresa paga os dias extras por tempo de serviço: se você pedir demissão, o seu aviso é sempre de 30 dias.' },
    { q: 'O que é a projeção do aviso prévio?', a: 'Quando a empresa paga o aviso sem que você o cumpra, esse período conta como tempo de serviço (art. 487 §1º da CLT). Por isso o 13º e as férias são calculados até a data final do aviso, e a data de saída na carteira de trabalho é a do fim do aviso (OJ 82 da SDI-1 do TST).' },
    { q: 'Como é calculada a multa de 40% do FGTS?', a: 'São 40% de todos os depósitos que a empresa fez na sua conta do FGTS durante o contrato, com juros e atualização monetária, mesmo que você tenha sacado uma parte (art. 18 §1º da Lei 8.036/1990). Somam-se os depósitos da rescisão (o TST exclui o do aviso indenizado). Na rescisão por acordo, a multa é de 20%.' },
    { q: 'Recebo alguma coisa se eu pedir demissão?', a: 'Sim: o saldo de salário, o 13º proporcional e as férias vencidas e proporcionais com o acréscimo de 1/3 (Súmulas 171 e 261 do TST). Não há multa do FGTS, você não pode sacar o saldo e deve 30 dias de aviso.' },
    { q: 'O que eu perco na dispensa por justa causa?', a: 'O aviso prévio, o 13º proporcional, as férias proporcionais, a multa do FGTS, o saque do saldo e o seguro-desemprego. Você recebe apenas o saldo de salário e as férias vencidas com o acréscimo de 1/3. Se você acredita que a justa causa não existe, pode entrar com uma ação na Justiça do Trabalho.' },
    { q: 'Em quanto tempo a empresa precisa pagar a rescisão?', a: 'Em até 10 dias a partir do término do contrato (art. 477 §6º da CLT). Se a empresa atrasar, também deve a você uma multa equivalente a um mês de salário (art. 477 §8º da CLT).' },
  ],
};

export const BR_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en, pt };
