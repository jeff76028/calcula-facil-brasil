import { Link } from "@tanstack/react-router";
import { SalarioLiquidoCalculator } from "./SalarioLiquidoCalculator";
import type { ToolContent } from "./registry";

export const salarioLiquidoContent: ToolContent = {
  Component: SalarioLiquidoCalculator,
  seoTitle: "Calculadora de Salário Líquido 2026 Online Grátis (INSS e IRRF)",
  seoDescription: "Calcule seu salário líquido em 2026 com faixas progressivas de INSS e IRRF, isenção até R$ 5.000, desconto simplificado, dependentes, vale-transporte e pensão.",
  intro: "Saber exatamente quanto cai na conta todo mês evita surpresas no planejamento financeiro. Esta calculadora aplica as tabelas oficiais vigentes de INSS e IRRF de 2026 de forma progressiva, escolhe automaticamente entre deduções legais e desconto simplificado sem duplicidade e considera vale-transporte, plano de saúde, pensão alimentícia e outros descontos.",
  howTo: [
    "Informe o salário bruto mensal em reais (aceita vírgula ou ponto). Se receber horas extras ou outros adicionais tributáveis, marque Sim e informe o valor.",
    "Informe a quantidade de dependentes legais para o IRRF e, se aplicável, o valor da pensão alimentícia descontada em folha.",
    "Escolha como calcular o vale-transporte (sem desconto, 6% do salário ou valor específico respeitando o teto legal de 6%) e preencha plano de saúde ou outros descontos, se houver.",
    "Clique em Calcular salário líquido para ver os valores, o percentual comprometido e a memória de cálculo completa.",
  ],
  formula: [
    "Remuneração tributável = salário bruto mensal + adicionais tributáveis",
    "INSS (progressivo por faixa, 2026): 7,5% até R$ 1.621,00; 9% até R$ 2.902,84; 12% até R$ 4.354,27; 14% até o teto de R$ 8.475,55 (contribuição máxima de R$ 988,09)",
    "Dedução do IRRF = maior valor entre as deduções legais (INSS + R$ 189,59 por dependente + pensão alimentícia) e o desconto simplificado mensal (R$ 607,20), sem somá-los",
    "IRRF 2026 = tabela progressiva sobre (remuneração tributável − dedução) menos a redução mensal da Lei nº 15.270/2025 (isenção até R$ 5.000,00 e redução linear até R$ 7.350,00)",
    "Vale-transporte = menor valor entre o gasto informado e 6% do salário bruto base (Lei nº 7.418/1985)",
    "Salário líquido = salário bruto total − (INSS + IRRF + vale-transporte + plano de saúde + pensão alimentícia + outros descontos)",
  ],
  example: "Sem dependentes nem outros descontos em 2026: com salário bruto de R$ 2.500,00, o INSS é R$ 200,69, o IRRF é isento e o salário líquido fica em R$ 2.299,31. Com R$ 4.000,00, o INSS é R$ 368,60, o IRRF é zerado pela redução mensal até R$ 5.000 e o líquido é R$ 3.631,40. Com R$ 6.000,00, o INSS é R$ 641,51, o IRRF fica em R$ 385,10 (já com a redução gradual de R$ 179,75) e o líquido é R$ 4.973,39. Já com R$ 10.000,00, o INSS atinge o teto de R$ 988,09, o IRRF é de R$ 1.569,55 e o líquido chega a R$ 7.442,36 (25,58% em descontos).",
  extra: (
    <>
      <h2>Diferença entre salário bruto e salário líquido</h2>
      <p>
        O <strong>salário bruto</strong> é o valor total registrado em carteira ou contrato antes de qualquer retenção,
        podendo ser somado a adicionais tributáveis como horas extras, adicional noturno, periculosidade e comissões.
        Já o <strong>salário líquido</strong> é o valor que efetivamente sobra após descontar tributos obrigatórios
        (INSS e IRRF) e descontos contratuais ou benefícios (vale-transporte, plano de saúde, pensão alimentícia,
        entre outros).
      </p>

      <h2>Como funciona o desconto do INSS em 2026</h2>
      <p>
        O INSS dos trabalhadores CLT é calculado de forma <strong>progressiva</strong>, conforme a Portaria
        Interministerial MPS/MF nº 13/2026. Isso significa que cada faixa salarial sofre apenas a alíquota
        correspondente àquela parcela, e não uma alíquota única sobre todo o salário:
      </p>
      <ul>
        <li><strong>Até R$ 1.621,00:</strong> 7,5%</li>
        <li><strong>De R$ 1.621,01 até R$ 2.902,84:</strong> 9%</li>
        <li><strong>De R$ 2.902,85 até R$ 4.354,27:</strong> 12%</li>
        <li><strong>De R$ 4.354,28 até R$ 8.475,55:</strong> 14%</li>
      </ul>
      <p>
        Quem ganha acima do teto de <strong>R$ 8.475,55</strong> contribui com o valor máximo de{" "}
        <strong>R$ 988,09</strong>.
      </p>

      <h2>Como funciona o IRRF em 2026</h2>
      <p>
        O Imposto de Renda Retido na Fonte combina a <strong>tabela progressiva mensal</strong> (Lei nº 15.191/2025),
        a escolha automática entre <strong>deduções legais</strong> (INSS + R$ 189,59 por dependente + pensão
        alimentícia judicial) e o <strong>desconto simplificado mensal de R$ 607,20</strong> — sempre usando a opção
        mais benéfica sem somá-las — e a <strong>tabela de redução mensal</strong> da Lei nº 15.270/2025:
      </p>
      <ul>
        <li><strong>Base até R$ 2.428,80:</strong> isento (0%)</li>
        <li><strong>De R$ 2.428,81 até R$ 2.826,65:</strong> 7,5% (parcela a deduzir: R$ 182,16)</li>
        <li><strong>De R$ 2.826,66 até R$ 3.751,05:</strong> 15% (parcela a deduzir: R$ 394,16)</li>
        <li><strong>De R$ 3.751,06 até R$ 4.664,68:</strong> 22,5% (parcela a deduzir: R$ 675,49)</li>
        <li><strong>Acima de R$ 4.664,68:</strong> 27,5% (parcela a deduzir: R$ 908,73)</li>
      </ul>
      <p>
        Pela regra de redução vigente em 2026, rendimentos tributáveis de <strong>até R$ 5.000,00</strong> têm redução
        de até R$ 312,89 que zera o IRRF mensal. Entre <strong>R$ 5.000,01 e R$ 7.350,00</strong>, aplica-se redução
        decrescente dada por <em>R$ 978,62 − (0,133145 × rendimento tributável)</em>. Acima de R$ 7.350,00 vale a
        tabela progressiva integral.
      </p>

      <h2>Outras calculadoras trabalhistas do Conta Gênio</h2>
      <p>
        Precisa simular outros valores do seu contrato CLT? Confira a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-ferias" }}>Calculadora de Férias Trabalhistas</Link>,
        a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-fgts" }}>Calculadora de FGTS</Link> e a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "rescisao-trabalhista" }}>Calculadora de Rescisão Trabalhista</Link>.
      </p>
    </>
  ),
  faq: [
    { q: "Quem ganha até R$ 5.000 paga Imposto de Renda em 2026?", a: "Não. Com a Lei nº 15.270/2025, rendimentos tributáveis mensais de até R$ 5.000,00 recebem redução mensal que zera o IRRF na fonte. Quem tem mais de uma fonte de renda deve observar a soma anual na declaração." },
    { q: "Posso usar o desconto simplificado junto com INSS e dependentes?", a: "Não. O desconto simplificado de R$ 607,20 substitui todas as deduções legais (INSS, dependentes e pensão alimentícia). A calculadora compara os dois automaticamente e aplica o que resultar em menor imposto, evitando duplicidade." },
    { q: "Qual é o desconto máximo de vale-transporte permitido por lei?", a: "Pela Lei nº 7.418/1985, o empregador pode descontar no máximo 6% do salário bruto base (sem incluir horas extras ou adicionais). Se o valor gasto com passagens for menor que 6%, desconta-se apenas o valor real." },
    { q: "Plano de saúde reduz o desconto de IRRF no contracheque?", a: "Não no cálculo mensal na fonte. O plano de saúde reduz o salário líquido no mês, mas eventual dedução médica ocorre somente na declaração anual do Imposto de Renda, quando feita no modelo completo." },
    { q: "Por que a alíquota efetiva do INSS é menor do que a da minha faixa?", a: "Porque o INSS é progressivo: você paga 7,5% sobre a primeira parcela, 9% sobre a segunda, 12% sobre a terceira e 14% apenas sobre o que passar de R$ 4.354,27 até o teto de R$ 8.475,55." },
    { q: "Os valores digitados nesta calculadora são armazenados?", a: "Não. Todos os cálculos acontecem localmente no seu navegador, sem cadastro e sem envio de dados." },
  ],
};