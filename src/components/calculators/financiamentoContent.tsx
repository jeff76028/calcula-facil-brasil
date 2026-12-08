import { Link } from "@tanstack/react-router";
import { FinancingCalculator } from "./FinancingCalculator";
import type { ToolContent } from "./registry";

export const financiamentoContent: ToolContent = {
  Component: FinancingCalculator,
  seoTitle: "Calculadora de Financiamento Online Grátis – Price e SAC",
  seoDescription: "Simule seu financiamento pela Tabela Price ou SAC: parcelas, juros totais, total pago e tabela de evolução mês a mês, com comparação entre os sistemas.",
  intro: "Financiar um carro, um imóvel ou outro bem significa pagar o valor em parcelas, com juros sobre o saldo devedor. Esta calculadora mostra quanto você pagaria por mês, quanto vai de juros ao longo do contrato e como o saldo cai a cada parcela, nos sistemas Price e SAC.",
  howTo: [
    "Informe o valor do bem e, se houver, o valor da entrada.",
    "Informe a taxa de juros e escolha se ela é mensal ou anual efetiva.",
    "Informe o prazo em meses (de 1 a 600) e escolha Tabela Price ou Sistema SAC.",
    "Clique em Calcular para ver o resumo, a tabela de evolução e a comparação entre os dois sistemas.",
  ],
  formula: [
    "Valor financiado (PV) = valor do bem − entrada.",
    "Taxa anual efetiva para mensal: i = (1 + i anual)^(1/12) − 1.",
    "Price: PMT = PV × [i × (1+i)^n] ÷ [(1+i)^n − 1].",
    "SAC: amortização = PV ÷ n; juros do mês = saldo devedor × i; parcela = amortização + juros.",
  ],
  example: "R$ 100.000,00 financiados a 1% ao mês em 12 meses: na Tabela Price, a parcela fixa é R$ 8.884,88, o total pago R$ 106.618,55 e os juros R$ 6.618,55. No SAC, a primeira parcela é R$ 9.333,33, a última R$ 8.416,67, o total pago R$ 106.500,00 e os juros R$ 6.500,00.",
  extra: (
    <>
      <h2>O que é financiamento?</h2>
      <p>É um crédito para comprar um bem: a instituição paga o valor e você devolve em parcelas, com juros. A entrada reduz o valor financiado e, com ele, os juros.</p>
      <h2>Como calcular parcelas de financiamento?</h2>
      <p>Desconte a entrada, coloque a taxa na base mensal e aplique a fórmula do sistema escolhido. Uma taxa anual efetiva não deve ser simplesmente dividida por 12: 12% ao ano equivalem a cerca de 0,9489% ao mês, não 1%.</p>
      <h2>O que é Tabela Price?</h2>
      <p>No sistema francês, todas as parcelas têm o mesmo valor. No início, a maior parte da parcela é juros; com o tempo, a amortização cresce.</p>
      <h2>O que é Sistema SAC?</h2>
      <p>No Sistema de Amortização Constante, a dívida diminui o mesmo valor todo mês. Como os juros incidem sobre um saldo cada vez menor, as parcelas caem ao longo do contrato.</p>
      <h2>Qual a diferença entre Price e SAC?</h2>
      <p>A Price tem parcela inicial menor e previsível; o SAC começa mais caro, mas paga menos juros no total. A melhor opção depende do quanto cabe no orçamento no início do contrato.</p>
      <h3>Exemplos práticos</h3>
      <p>Para entender o efeito dos juros ao longo do tempo, veja também a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-juros-compostos" }}>Calculadora de Juros Compostos</Link>, a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-juros-simples" }}>Calculadora de Juros Simples</Link> e as demais <Link to="/categorias/$slug" params={{ slug: "financas" }}>calculadoras de Finanças</Link>.</p>
      <p>Esta é uma simulação: não inclui seguros, tarifas, impostos ou taxas administrativas e não representa a proposta de uma instituição financeira. Confira o Custo Efetivo Total (CET) do contrato.</p>
    </>
  ),
  faq: [
    { q: "Qual sistema paga menos juros?", a: "Com os mesmos dados, o SAC paga menos juros no total, porque amortiza mais rápido no começo." },
    { q: "Por que a parcela da Price não muda?", a: "A fórmula da Price calcula uma prestação constante que quita a dívida no prazo, variando apenas a divisão entre juros e amortização." },
    { q: "Posso informar uma taxa anual?", a: "Sim. Ela é tratada como taxa efetiva e convertida para a mensal equivalente por (1 + i)^(1/12) − 1." },
    { q: "A simulação inclui seguro e tarifas?", a: "Não. Seguros, tarifas, IOF e taxas administrativas não são incluídos, por isso o valor real pode ser maior." },
    { q: "Qual o prazo máximo?", a: "De 1 a 600 meses (50 anos)." },
    { q: "Os valores ficam salvos?", a: "Não. O cálculo ocorre no navegador, sem cadastro nem armazenamento." },
  ],
};
