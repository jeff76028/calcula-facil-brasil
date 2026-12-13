import { Link } from "@tanstack/react-router";
import { MetaEconomiaCalculator } from "./MetaEconomiaCalculator";
import type { ToolContent } from "./registry";

export const metaEconomiaContent: ToolContent = {
  Component: MetaEconomiaCalculator,
  seoTitle: "Calculadora de Meta de Economia Online Grátis",
  seoDescription: "Descubra quanto guardar por mês para alcançar sua meta, com ou sem rendimento. Considere o saldo inicial e veja a evolução mensal dos aportes e juros.",
  intro: "Uma meta de economia transforma um desejo em um plano: você define quanto quer juntar e até quando pretende chegar lá. Pode ser uma reserva de emergência, uma viagem ou a entrada de um imóvel. Ao considerar o dinheiro já guardado, o prazo e uma rentabilidade estimada, esta calculadora encontra o aporte mensal necessário e projeta o crescimento do patrimônio.",
  howTo: [
    "Dê um nome à meta, se quiser, e informe o valor total desejado em reais.",
    "Informe quanto já possui guardado. Use zero se estiver começando agora.",
    "Escolha o prazo em meses ou anos inteiros e a rentabilidade mensal ou anual, independentemente. Anos são convertidos em 12 meses e a taxa anual efetiva é convertida para a equivalente mensal. Deixe zero ou em branco para calcular sem rendimento.",
    "Escolha depósitos no início ou no final de cada mês. O padrão é final do mês; os resultados são atualizados conforme você altera os valores.",
    "Confira o aporte mensal, os rendimentos, o gráfico e a evolução de cada mês. Use Limpar para iniciar outro planejamento.",
  ],
  formula: [
    "Valor que ainda falta = meta − saldo inicial.",
    "Prazo em anos: n = anos × 12. Taxa anual efetiva: i mensal = (1 + taxa anual ÷ 100)^(1/12) − 1. Aportes continuam mensais.",
    "Sem rendimento: aporte mensal = (meta − saldo inicial) ÷ número de meses.",
    "Com rendimento e depósitos no final: aporte = (meta − saldo inicial × (1 + i)ⁿ) ÷ ([(1 + i)ⁿ − 1] ÷ i).",
    "Com depósitos no início: divida o aporte calculado para o final por (1 + i). Cada depósito rende por um mês a mais.",
    "i é a rentabilidade mensal dividida por 100; n é o prazo em meses. Se o saldo inicial projetado já alcançar a meta, o aporte necessário é zero.",
    "No final do mês: rendimento = saldo inicial do mês × i; saldo final = saldo inicial + rendimento + aporte. No início: rendimento = (saldo inicial + aporte) × i.",
  ],
  example: "Para juntar R$ 12.000,00 em 12 meses (1 ano), começando com R$ 2.400,00 e sem rendimento: faltam R$ 9.600,00 e o aporte mensal é 9.600 ÷ 12 = R$ 800,00. Com rentabilidade estimada de 1% ao mês e depósitos no final, o aporte calculado é aproximadamente R$ 732,95, os novos aportes somam R$ 8.795,38 e os rendimentos, R$ 804,62. A projeção final é R$ 12.000,00. Depósitos no início do mês reduzem o aporte para aproximadamente R$ 725,69.",
  extra: (
    <>
      <h2>Como calcular quanto guardar por mês</h2>
      <p>Comece definindo uma meta compatível com seu orçamento. Subtraia o que já tem guardado e divida pelo prazo quando não houver rendimento. Se o aporte estiver alto, compare um prazo maior ou um objetivo menor antes de comprometer despesas essenciais.</p>
      <h2>Economizar sem rendimento ou investir com rendimento?</h2>
      <p>Sem rendimento, o crescimento depende apenas dos depósitos. Com rendimento, tanto o saldo inicial quanto os aportes passam a gerar juros compostos. Isso pode reduzir o esforço mensal, mas a taxa estimada não é uma promessa: o resultado real depende do investimento e pode sofrer impostos e tarifas.</p>
      <h3>Por que o momento do depósito importa?</h3>
      <p>Guardar no início do mês dá ao aporte mais tempo para render. No final, o dinheiro depositado só recebe juros a partir do mês seguinte. Se a taxa for zero, o momento do depósito não muda o valor necessário.</p>
      <h2>Planeje uma meta realista</h2>
      <p>Para reserva de emergência, considere também liquidez e risco, não apenas rentabilidade. Esta projeção usa uma taxa mensal constante, sem impostos, tarifas ou inflação. Se você conhece somente a taxa anual efetiva, a equivalente mensal é (1 + taxa anual em decimal)^(1/12) − 1; dividir por 12 não dá a mesma taxa composta.</p>
      <p>Compare cenários na <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-juros-compostos" }}>Calculadora de Juros Compostos</Link> ou confira percentuais na <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-porcentagem" }}>Calculadora de Porcentagem</Link>. Veja outras <Link to="/categorias/$slug" params={{ slug: "financas" }}>ferramentas de Finanças</Link>.</p>
    </>
  ),
  faq: [
    { q: "Posso informar prazo e rentabilidade em anos?", a: "Sim. Escolha Meses ou Anos para o prazo e Mensal ou Anual para a rentabilidade. As escolhas são independentes: 2 anos correspondem a 24 meses. A taxa anual efetiva é convertida para a equivalente mensal por juros compostos, sem simplesmente dividir por 12. Os depósitos e a evolução permanecem mensais." },
    { q: "Como funciona uma meta de economia?", a: "Você estabelece um valor e um prazo, desconta o que já guardou e calcula o depósito mensal necessário. O planejamento fica mais concreto e pode ser revisto quando sua renda ou suas despesas mudarem." },
    { q: "Como calcular sem rentabilidade?", a: "Divida o valor que falta pelo prazo em meses. Para juntar R$ 6.000 em 10 meses sem saldo inicial, guarde R$ 600 por mês." },
    { q: "Posso começar com dinheiro já guardado?", a: "Sim. O saldo inicial reduz o valor que falta e, quando existe rentabilidade, também rende durante todo o prazo informado." },
    { q: "É melhor depositar no início ou no final do mês?", a: "Com rentabilidade positiva, depósitos no início rendem por mais tempo e exigem um aporte menor. Com taxa zero, o aporte é igual nos dois casos." },
    { q: "E se eu já tiver alcançado a meta?", a: "Se o saldo inicial for igual à meta, a calculadora avisa que ela já foi atingida e mostra aporte zero. Se for maior, ajuste a meta ou o saldo informado. O aporte também será zero se os juros estimados do saldo inicial forem suficientes no prazo." },
    { q: "Os rendimentos são garantidos?", a: "Não. A simulação pressupõe uma taxa constante e não inclui impostos, tarifas ou inflação. Use uma estimativa prudente e confira as condições reais do investimento." },
    { q: "Por que a soma da tabela pode diferir em centavos?", a: "Os valores são exibidos com duas casas decimais, mas calculados com precisão interna. Somar os valores arredondados, ou depositar apenas o valor exibido, pode gerar uma pequena diferença. Ajuste centavos no último aporte se necessário." },
    { q: "Meus dados são armazenados?", a: "Não. Todos os cálculos acontecem no navegador, sem cadastro, envio ou armazenamento dos valores." },
  ],
};