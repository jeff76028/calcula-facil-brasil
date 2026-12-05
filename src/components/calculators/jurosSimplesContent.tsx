import { Link } from "@tanstack/react-router";
import { SimpleInterestCalculator } from "./SimpleInterestCalculator";
import type { ToolContent } from "./registry";

export const jurosSimplesContent: ToolContent = {
  Component: SimpleInterestCalculator,
  seoTitle: "Calculadora de Juros Simples Online Grátis",
  seoDescription: "Calcule juros simples, montante final e crescimento do capital. Converta taxas e prazos em dias, meses ou anos, com fórmula e cálculo detalhado.",
  intro: "Nos juros simples, a taxa incide sempre sobre o capital inicial. Os juros de um período não passam a render novos juros nos períodos seguintes. Com uma taxa fixa, o crescimento é linear: cada período de mesma duração gera o mesmo valor de juros. Esse regime ajuda a entender operações proporcionais e a conferir simulações que adotam expressamente juros simples.",
  howTo: [
    "Informe o capital inicial em reais, maior que zero.",
    "Informe a taxa em percentual e selecione ao dia, ao mês ou ao ano. A taxa zero é permitida.",
    "Informe o prazo e escolha dias, meses ou anos. A ferramenta converte o período para a unidade da taxa usando mês de 30 dias e ano de 360 dias.",
    "Clique em Calcular para conferir juros, montante e memória de cálculo. Use Limpar para apagar as entradas ou Preencher exemplo para carregar R$ 1.000, 2% ao mês e 5 meses.",
  ],
  formula: [
    "J = C × i × t, onde J são os juros, C é o capital inicial, i é a taxa em decimal e t é o período na mesma unidade da taxa.",
    "Taxa em decimal = taxa percentual ÷ 100. Exemplo: 2% = 0,02.",
    "M = C + J, onde M é o montante final.",
    "Crescimento do capital (%) = (J ÷ C) × 100 = taxa percentual × período convertido.",
    "Taxa mensal: anos × 12 ou dias ÷ 30. Taxa anual: meses ÷ 12 ou dias ÷ 360. Taxa diária: meses × 30 ou anos × 360.",
  ],
  example: "Com R$ 1.000,00 a 2% ao mês durante 5 meses: J = 1.000 × 0,02 × 5 = R$ 100,00. M = 1.000 + 100 = R$ 1.100,00. O crescimento é de 10%. Para R$ 1.000,00 a 12% ao ano por 6 meses, t = 6 ÷ 12 = 0,5 ano: J = R$ 60,00 e M = R$ 1.060,00. Já 15 dias a 2% ao mês equivalem a 0,5 mês: J = R$ 10,00 e M = R$ 1.010,00.",
  extra: (
    <>
      <h2>O que são juros simples?</h2>
      <p>São uma remuneração proporcional ao capital inicial, à taxa e ao tempo. Com R$ 1.000 a 2% ao mês, cada mês acrescenta R$ 20 de juros: após um mês, o montante é R$ 1.020; após cinco meses, R$ 1.100.</p>
      <h2>Como calcular juros simples?</h2>
      <p>Primeiro, escreva a taxa em decimal. Depois, coloque o prazo na unidade da taxa. Multiplique capital, taxa e prazo para obter os juros; por fim, some os juros ao capital para encontrar o montante.</p>
      <h2>Diferença entre juros simples e compostos</h2>
      <p>Nos simples, a base permanece o capital inicial. Nos compostos, cada período usa o saldo com juros anteriores. Com R$ 1.000 a 2% ao mês por 5 meses, o regime simples produz R$ 1.100,00; o composto produz aproximadamente R$ 1.104,08. Compare na <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-juros-compostos" }}>Calculadora de Juros Compostos</Link>.</p>
      <h2>Fórmula dos juros simples e conversões</h2>
      <p>J = C × i × t exige unidades compatíveis. O prazo convertido pode ser fracionário: 45 dias correspondem a 1,5 mês ou 0,125 ano comercial. A taxa escolhida é mantida; somente o prazo é convertido, sem arredondar os valores intermediários.</p>
      <h3>Mês comercial não é mês do calendário</h3>
      <p>A referência de 30 dias por mês e 360 dias por ano é uma convenção desta simulação. Não considera meses de 28, 29 ou 31 dias nem anos de 365 ou 366 dias. Confira a convenção e o regime de juros do seu contrato. Impostos, tarifas e inflação não entram na conta.</p>
      <h2>Exemplos práticos</h2>
      <p>Uma aplicação de R$ 2.000 a 0,1% ao dia durante 2 meses usa 60 dias: J = 2.000 × 0,001 × 60 = R$ 120 e M = R$ 2.120. Para R$ 1.000 a 1% ao mês por 1 ano, o prazo vira 12 meses: os juros são R$ 120 e o montante é R$ 1.120.</p>
      <p>Para conferir percentuais, veja também a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-porcentagem" }}>Calculadora de Porcentagem</Link> e as demais <Link to="/categorias/$slug" params={{ slug: "financas" }}>calculadoras de Finanças</Link>.</p>
    </>
  ),
  faq: [
    { q: "Os juros acumulados também rendem?", a: "Não. Nos juros simples, todos os períodos usam apenas o capital inicial como base. Juros sobre juros pertencem ao regime composto." },
    { q: "Posso combinar taxa mensal com prazo em dias ou anos?", a: "Sim. Anos são multiplicados por 12 e dias divididos por 30 antes de aplicar a fórmula." },
    { q: "Como uma taxa anual é aplicada a meses ou dias?", a: "O prazo em meses é dividido por 12; o prazo em dias, por 360. Assim, a taxa anual é multiplicada por uma fração de ano comercial." },
    { q: "Como funciona a taxa diária?", a: "Um prazo em meses é multiplicado por 30 e um prazo em anos por 360. O resultado em dias é usado com a taxa ao dia." },
    { q: "Posso usar taxa zero e períodos decimais?", a: "Sim. Taxa zero mantém o montante igual ao capital e o crescimento em 0%. Prazos decimais maiores que zero são aceitos, assim como vírgula ou ponto decimal." },
    { q: "Qual a diferença entre juros e montante?", a: "Juros são o valor acrescido ao capital. Montante é a soma do capital inicial com esses juros." },
    { q: "Os valores informados ficam salvos?", a: "Não. O cálculo ocorre somente no navegador, sem cadastro, envio ou armazenamento das entradas." },
  ],
};