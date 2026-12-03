import { Link } from "@tanstack/react-router";
import { DecimoTerceiroCalculator } from "./DecimoTerceiroCalculator";
import type { ToolContent } from "./registry";

export const decimoTerceiroContent: ToolContent = {
  Component: DecimoTerceiroCalculator,
  seoTitle: "Calculadora de Décimo Terceiro Salário Online Grátis (13º CLT)",
  seoDescription: "Calcule o 13º salário integral ou proporcional, 1ª e 2ª parcela, INSS, IRRF pelas tabelas oficiais de 2026 e 2025 e o saldo restante a receber. Grátis e sem cadastro.",
  intro: "O décimo terceiro salário ajuda a equilibrar o orçamento de fim de ano, mas os descontos concentrados na segunda parcela costumam gerar dúvidas. Esta calculadora simula o valor bruto proporcional aos meses trabalhados, a 1ª e a 2ª parcela, os descontos oficiais de INSS e IRRF do ano de referência e o saldo restante quando a 1ª parcela já foi paga.",
  howTo: [
    "Informe seu salário bruto mensal em reais (vírgula ou ponto são aceitos) e quantos meses você trabalhou no ano (de 1 a 12, contando cada mês com pelo menos 15 dias trabalhados).",
    "Selecione o ano de referência (2026 ou 2025) para aplicar as tabelas oficiais vigentes de INSS e IRRF daquele ano.",
    "Se quiser, informe o número de dependentes legais para o IRRF e a média mensal de horas extras, comissões ou adicionais habituais.",
    "Indique se você já recebeu a primeira parcela (e informe o valor exato se for diferente de 50% do bruto) e clique em Calcular 13º salário.",
  ],
  formula: [
    "Remuneração considerada = salário bruto mensal + média mensal de horas extras e adicionais habituais",
    "13º salário bruto = remuneração considerada × (meses trabalhados ÷ 12), contando como 1/12 cada mês com 15 dias ou mais",
    "1ª parcela (adiantamento, sem descontos) = 50% do 13º salário bruto (ou valor informado pelo usuário)",
    "INSS e IRRF = calculados sobre o valor total do 13º bruto conforme as tabelas oficiais do ano de referência, em separado do salário de dezembro, e descontados na 2ª parcela",
    "Valor líquido total = 13º bruto − (INSS + IRRF)",
    "2ª parcela = valor líquido total − 1ª parcela (valor restante a receber quando a 1ª parcela já foi paga, sem descontar novamente)",
  ],
  example: "Em 2026, com salário bruto de R$ 4.000,00 e 12 meses trabalhados (sem dependentes nem extras): o 13º bruto é R$ 4.000,00, a 1ª parcela é R$ 2.000,00 (sem descontos), o INSS é R$ 368,60 e o IRRF fica isento pela Lei nº 15.270/2025 (13º até R$ 5.000,00). O líquido total é R$ 3.631,40 e a 2ª parcela é R$ 1.631,40. Se você trabalhou 6 meses com salário de R$ 6.000,00, o 13º proporcional (6/12) é R$ 3.000,00 bruto, com 1ª parcela de R$ 1.500,00, INSS de R$ 248,60, IRRF isento, líquido total de R$ 2.751,40 e 2ª parcela de R$ 1.251,40. Já com salário de R$ 6.000,00 em 12 meses e 1ª parcela já recebida de R$ 2.800,00, o líquido total é R$ 4.973,39 (INSS R$ 641,51 e IRRF R$ 385,10) e o valor restante a receber na 2ª parcela é R$ 2.173,39.",
  extra: (
    <>
      <h2>O que é o décimo terceiro salário</h2>
      <p>
        O <strong>décimo terceiro salário</strong> — chamado oficialmente de gratificação natalina — é um direito
        garantido pela Constituição Federal e instituído pelas Leis nº 4.090/1962 e nº 4.749/1965. Ele equivale a um
        salário extra para quem trabalhou durante todo o ano, ou a um valor proporcional aos meses trabalhados.
      </p>

      <h2>Quem tem direito ao décimo terceiro</h2>
      <p>
        Tem direito todo trabalhador com vínculo formal que tenha trabalhado <strong>pelo menos 15 dias</strong> em um
        mês no ano-calendário:
      </p>
      <ul>
        <li>Empregados urbanos e rurais com carteira assinada (CLT)</li>
        <li>Empregados domésticos registrados</li>
        <li>Trabalhadores avulsos, temporários, aprendizes e intermitentes (proporcional ao período)</li>
        <li>Aposentados e pensionistas do INSS (abono anual com calendário próprio)</li>
      </ul>
      <p>
        Estagiários (Lei nº 11.788/2008), autônomos e prestadores PJ/MEI não têm direito obrigatório ao 13º por lei,
        salvo previsão contratual específica.
      </p>

      <h2>Como calcular o valor proporcional</h2>
      <p>
        Para cada mês em que houve <strong>15 dias ou mais de trabalho</strong> (ou férias e afastamentos remunerados
        pela empresa), o trabalhador acumula <strong>1/12</strong> da remuneração considerada. Quem trabalhou 6 meses
        recebe 6/12 (metade); quem trabalhou o ano inteiro recebe 12/12 (integral). Horas extras habituais, comissões,
        adicional noturno, periculosidade e insalubridade entram pela média mensal na base de cálculo.
      </p>

      <h2>Como funcionam a primeira e a segunda parcela</h2>
      <p>
        Por regra geral, o pagamento ocorre em duas parcelas:
      </p>
      <ul>
        <li>
          <strong>1ª parcela (adiantamento):</strong> paga entre 1º de fevereiro e 30 de novembro (ou junto às férias,
          quando solicitado). Corresponde normalmente a <strong>50% do 13º bruto</strong>, sem descontos de INSS ou IRRF.
        </li>
        <li>
          <strong>2ª parcela (quitação):</strong> paga até <strong>20 de dezembro</strong> (antecipada para o dia útil
          anterior quando cai em fim de semana). É nela que entram o INSS e o IRRF calculados sobre o valor total do
          13º, além do abatimento do valor já pago na 1ª parcela.
        </li>
      </ul>

      <h2>Como são calculados os descontos de INSS e IRRF</h2>
      <p>
        Tanto o INSS quanto o IRRF do décimo terceiro são calculados <strong>em separado do salário de dezembro</strong>,
        sobre o valor bruto total do 13º (tributação exclusiva na fonte no caso do IRRF):
      </p>
      <ul>
        <li>
          <strong>INSS progressivo:</strong> em 2026 segue a Portaria Interministerial MPS/MF nº 13/2026 (7,5% até
          R$ 1.621,00; 9% até R$ 2.902,84; 12% até R$ 4.354,27; 14% até o teto de R$ 8.475,55, máximo de R$ 988,09). Em
          2025, segue a Portaria MPS/MF nº 6/2025 (teto de R$ 8.157,41, máximo de R$ 951,63).
        </li>
        <li>
          <strong>IRRF exclusivo na fonte:</strong> aplica a tabela progressiva da Lei nº 15.191/2025, comparando
          automaticamente as deduções legais (INSS + R$ 189,59 por dependente) com o desconto simplificado mensal de
          R$ 607,20 (IN RFB nº 1.500/2014, art. 13, § 8º), sem somá-los. Em <strong>2026</strong>, a Lei nº
          15.270/2025 estendeu ao 13º salário a redução mensal que zera o imposto para 13º bruto de até R$ 5.000,00 e
          reduz gradualmente entre R$ 5.000,01 e R$ 7.350,00.
        </li>
      </ul>

      <h2>Outras calculadoras trabalhistas do Conta Gênio</h2>
      <p>
        Quer simular outros valores do seu contrato CLT? Acesse a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-salario-liquido" }}>Calculadora de Salário Líquido</Link>,
        a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-ferias" }}>Calculadora de Férias Trabalhistas</Link>,
        a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-fgts" }}>Calculadora de FGTS</Link> e a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "rescisao-trabalhista" }}>Calculadora de Rescisão Trabalhista</Link>.
      </p>
    </>
  ),
  faq: [
    { q: "Por que a segunda parcela do 13º salário é menor que a primeira?", a: "Porque a 1ª parcela sai sem descontos (normalmente 50% do bruto), enquanto o INSS e o IRRF calculados sobre o valor total do 13º são descontados integralmente na 2ª parcela." },
    { q: "A isenção de IR até R$ 5.000 em 2026 vale para o 13º salário?", a: "Sim. A Lei nº 15.270/2025 prevê expressamente que a redução do IRRF também se aplica ao imposto exclusivo na fonte do 13º salário: quem tem 13º tributável de até R$ 5.000,00 fica isento, e quem recebe entre R$ 5.000,01 e R$ 7.350,00 tem redução gradual." },
    { q: "Quem entrou no meio do ano recebe 13º salário?", a: "Sim, de forma proporcional. Cada mês do ano em que houve pelo menos 15 dias trabalhados garante 1/12 da remuneração considerada." },
    { q: "Se eu já recebi a 1ª parcela, a calculadora desconta o valor duas vezes?", a: "Não. Quando você marca que já recebeu a 1ª parcela, o total de descontos mostra apenas INSS e IRRF, e o valor já pago é abatido uma única vez do valor líquido total para exibir o saldo restante a receber." },
    { q: "Horas extras e comissões entram no cálculo do 13º?", a: "Sim, quando habituais. O valor médio mensal dessas verbas ao longo do ano integra a remuneração considerada no cálculo do décimo terceiro." },
    { q: "Os valores informados na calculadora ficam salvos?", a: "Não. Todo o cálculo é processado no seu navegador, sem cadastro e sem armazenar nenhum dado." },
  ],
};