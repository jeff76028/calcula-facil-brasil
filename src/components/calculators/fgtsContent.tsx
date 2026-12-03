import { Link } from "@tanstack/react-router";
import { FgtsCalculator } from "./FgtsCalculator";
import type { ToolContent } from "./registry";

export const fgtsContent: ToolContent = {
  Component: FgtsCalculator,
  seoTitle: "Calculadora de FGTS Online Grátis: Simule Saldo e Depósitos",
  seoDescription: "Simule quanto você pode acumular no FGTS: calcule depósito mensal de 8%, 13º salário, saldo inicial, rendimentos mês a mês e veja o gráfico de evolução.",
  intro: "O Fundo de Garantia do Tempo de Serviço (FGTS) é formado por depósitos mensais feitos pelo empregador em uma conta vinculada na Caixa Econômica Federal. Com esta calculadora você estima o depósito mensal, o acúmulo de 13º salário, os rendimentos mês a mês e o saldo projetado ao final do período.",
  howTo: [
    "Informe o salário bruto mensal em reais (aceita vírgula ou ponto).",
    "Escolha se prefere informar a quantidade de meses trabalhados ou as datas de início e fim do período.",
    "Confira o percentual de depósito (8% é o padrão CLT, editável para outras categorias) e se deseja incluir os depósitos sobre o 13º salário.",
    "Se já tiver saldo acumulado, preencha o saldo inicial, ajuste a taxa anual estimada de rendimento se quiser e clique em Calcular FGTS.",
  ],
  formula: [
    "Depósito mensal = salário bruto mensal × percentual do FGTS (padrão CLT: 8%)",
    "Depósito sobre o 13º salário = 8% sobre a remuneração do 13º (proporcional aos meses trabalhados em cada ano)",
    "Taxa mensal equivalente = (1 + taxa anual)^(1/12) − 1",
    "Evolução mês a mês: a cada mês, o saldo acumulado rende a taxa mensal e recebe o novo depósito (além do 13º em dezembro/encerramento)",
    "Saldo final projetado = saldo inicial + total de depósitos + rendimentos estimados",
  ],
  example: "Para um salário de R$ 3.000,00 com 8% de depósito (R$ 240,00/mês), incluindo 13º salário, saldo inicial zero e rendimento estimado de 3% ao ano: em 12 meses, os depósitos somam R$ 3.120,00 (R$ 2.880,00 mensais + R$ 240,00 de 13º) e os rendimentos mês a mês chegam a R$ 39,39, totalizando R$ 3.159,39. Em 24 meses, os depósitos somam R$ 6.240,00 (R$ 5.760,00 mensais + R$ 480,00 de 13º) e os rendimentos sobem para R$ 173,56, projetando R$ 6.413,56.",
  extra: (
    <>
      <h2>O que é o FGTS e quem tem direito?</h2>
      <p>
        Criado pela Lei nº 8.036/1990, o FGTS funciona como uma reserva financeira vinculada ao contrato de trabalho.
        O valor <strong>não é descontado do salário</strong>: é uma obrigação paga diretamente pelo empregador até o
        dia 20 de cada mês.
      </p>
      <h2>Percentuais de depósito por categoria</h2>
      <p>
        A regra geral para trabalhadores CLT é <strong>8%</strong> sobre a remuneração bruta mensal (incluindo horas
        extras, adicionais e 13º salário). Existem categorias com regras próprias: para o <strong>Jovem Aprendiz</strong>,
        o depósito é de <strong>2%</strong>; para o <strong>empregado doméstico</strong>, há 8% de depósito normal mais
        3,2% destinados à reserva indenizatória da multa rescisória.
      </p>
      <h2>Como funciona a remuneração do FGTS?</h2>
      <p>
        Por lei, as contas do FGTS rendem <strong>3% ao ano + Taxa Referencial (TR)</strong>, além da distribuição
        anual de parte dos resultados do Fundo. Conforme decisão do STF (ADI 5090), a correção anual total deve garantir
        ao menos a reposição da inflação medida pelo <strong>IPCA</strong>. Como a TR, o IPCA e a distribuição de
        resultados variam de um ano para o outro, a calculadora deixa a taxa anual livre para edição (com 3% a.a. como
        referência base).
      </p>
      <h2>Limitações da simulação</h2>
      <p>
        Esta ferramenta apresenta uma <strong>estimativa</strong> e não reflete necessariamente o extrato oficial da Caixa.
        Diferenças ocorrem por reajustes salariais, horas extras variáveis, datas exatas de crédito, variações mensais
        da TR, distribuição anual de lucros e eventuais saques (como saque-aniversário ou uso na casa própria).
      </p>
      <h2>Outras ferramentas trabalhistas e financeiras</h2>
      <p>
        Quer simular uma demissão com multa de 40% ou 20% do FGTS? Use a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "rescisao-trabalhista" }}>Calculadora de Rescisão Trabalhista</Link>.
        Também pode conferir a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-ferias" }}>Calculadora de Férias Trabalhistas</Link>.
      </p>
    </>
  ),
  faq: [
    { q: "O FGTS é descontado do meu salário?", a: "Não. O depósito de 8% (ou 2% no caso de aprendiz) é pago integralmente pela empresa, sem desconto no contracheque do trabalhador." },
    { q: "Como calcular quanto cai de FGTS todo mês?", a: "Multiplique o salário bruto mensal por 0,08 (8%). Por exemplo, sobre um salário de R$ 3.000,00, o depósito mensal é de R$ 240,00." },
    { q: "Incide FGTS sobre o 13º salário e férias?", a: "Sim. Há depósito de FGTS sobre o 13º salário e sobre as férias gozadas acrescidas de 1/3. Já sobre o abono pecuniário (venda de dias de férias) não incide FGTS." },
    { q: "Por que a calculadora pede uma taxa anual editável?", a: "Porque a remuneração oficial combina juros fixos de 3% ao ano, TR variável e distribuição de resultados (com piso mínimo do IPCA). Permitir editar a taxa ajuda você a simular cenários mais conservadores ou mais próximos da inflação." },
    { q: "O saldo mostrado aqui é igual ao do aplicativo FGTS?", a: "Não necessariamente. Este resultado é apenas uma projeção educativa. Para consultar o saldo oficial e os depósitos realizados pela empresa, use o aplicativo FGTS da Caixa." },
    { q: "Os dados digitados ficam armazenados?", a: "Não. Todo o cálculo acontece no seu navegador e nenhum valor é enviado ou salvo." },
  ],
};