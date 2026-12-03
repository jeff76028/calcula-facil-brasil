import { Link } from "@tanstack/react-router";
import { FeriasCalculator } from "./FeriasCalculator";
import type { ToolContent } from "./registry";

export const feriasContent: ToolContent = {
  Component: FeriasCalculator,
  seoTitle: "Calculadora de Férias Trabalhistas Online Grátis (CLT 2026)",
  seoDescription: "Calcule suas férias CLT com adicional de 1/3, venda de até 10 dias (abono pecuniário), médias de adicionais, dependentes e descontos de INSS e IRRF 2026.",
  intro: "Antes de sair de descanso, saber exatamente quanto vai cair na conta ajuda a planejar o orçamento do mês — especialmente porque no retorno das férias o salário seguinte costuma vir proporcional aos dias trabalhados. Esta calculadora estima o valor bruto das férias, o adicional constitucional de 1/3, o abono pecuniário (venda de dias) e os descontos de INSS e IRRF pelas regras vigentes em 2026.",
  howTo: [
    "Digite o salário bruto mensal. Se recebe horas extras ou adicionais habituais, marque \"Sim\" e informe a média mensal.",
    "Escolha quantos dias de férias vai usufruir: 30, 20, 15 dias ou \"Outro\" para informar qualquer quantidade entre 1 e 30.",
    "Se for vender dias (abono pecuniário), informe de 1 a 10 dias respeitando o limite de 1/3 do período (por exemplo, 20 dias de descanso + 10 vendidos).",
    "Informe a quantidade de dependentes para IRRF, se houver, e clique em Calcular férias para ver a memória de cálculo completa.",
  ],
  formula: [
    "Remuneração base = salário bruto mensal + média mensal de horas extras e adicionais (quando houver)",
    "Valor bruto das férias = (remuneração base ÷ 30) × dias de férias usufruídos",
    "Adicional constitucional de 1/3 = valor bruto das férias ÷ 3",
    "Abono pecuniário (se houver) = (remuneração base ÷ 30) × dias vendidos + 1/3 sobre o abono (verba isenta de INSS e IRRF)",
    "Descontos = INSS progressivo 2026 e IRRF 2026 aplicados exclusivamente sobre (férias usufruídas + 1/3)",
    "Valor líquido estimado = total bruto − (INSS + IRRF)",
  ],
  example: "Para um salário de R$ 3.000,00 sem dependentes: tirando 30 dias integrais, as férias somam R$ 3.000,00 + R$ 1.000,00 (1/3) = R$ 4.000,00 brutos; descontando R$ 368,60 de INSS (e R$ 0,00 de IRRF pela isenção 2026 até R$ 5.000), o líquido estimado é R$ 3.631,40. Vendendo 10 dias (20 dias de férias + 10 de abono), as férias com 1/3 ficam em R$ 2.666,67 e o abono com 1/3 em R$ 1.333,33 (isento de INSS e IRRF); o INSS cai para R$ 215,69 e o líquido sobe para R$ 3.784,31.",
  extra: (
    <>
      <h2>Como funciona o adicional constitucional de 1/3</h2>
      <p>
        A Constituição Federal (art. 7º, XVII) garante a todo trabalhador CLT um acréscimo de pelo menos um terço (1/3)
        sobre a remuneração normal das férias. Esse adicional é calculado sobre os dias de férias usufruídos e também
        sobre os dias convertidos em abono pecuniário.
      </p>
      <h2>Como funciona a venda de 10 dias de férias (abono pecuniário)</h2>
      <p>
        Pelo artigo 143 da CLT, o empregado pode converter até <strong>1/3 do período de férias</strong> em dinheiro —
        o que equivale a no máximo 10 dias para quem tem direito a 30 dias (descansando 20 dias e trabalhando os outros 10).
        O abono pecuniário e o 1/3 sobre ele têm natureza indenizatória e <strong>não sofrem desconto de INSS nem de IRRF</strong>.
        Os 10 dias trabalhados são pagos normalmente na folha de salário do mês.
      </p>
      <h2>Aviso sobre estimativas</h2>
      <p>
        Os valores calculados são estimativas educativas com base na CLT e nas tabelas 2026 de INSS e IRRF. O valor
        oficial do recibo de férias pode variar conforme faltas injustificadas no período aquisitivo, adiantamento de
        13º salário, pensão alimentícia, médias específicas de comissões e regras de convenção coletiva.
      </p>
      <h2>Outras ferramentas trabalhistas e financeiras</h2>
      <p>
        Está saindo da empresa? Simule o desligamento na{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "rescisao-trabalhista" }}>Calculadora de Rescisão Trabalhista</Link>.
        Para planejar quanto guardar do valor recebido, use a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-juros-compostos" }}>Calculadora de Juros Compostos</Link>.
      </p>
    </>
  ),
  faq: [
    { q: "Posso tirar 30 dias de férias e ainda vender 10 dias?", a: "Não. O direito total é de até 30 dias por período aquisitivo. Se você vender 10 dias, usufrui 20 dias de descanso (20 + 10 = 30 dias)." },
    { q: "Há desconto de INSS ou IRRF sobre os dias vendidos (abono pecuniário)?", a: "Não. Tanto o abono pecuniário quanto o adicional de 1/3 sobre o abono são isentos de INSS e de Imposto de Renda. Os descontos incidem apenas sobre as férias usufruídas e o 1/3 constitucional correspondente." },
    { q: "Quando devo receber o pagamento das férias?", a: "Pelo artigo 145 da CLT, o pagamento das férias e do abono deve ser feito até 2 dias antes do início do período de descanso." },
    { q: "Posso dividir minhas férias em períodos menores?", a: "Sim. Com concordância do empregado, a CLT (art. 134, §1º) permite fracionar em até 3 períodos, sendo que um deles não pode ser inferior a 14 dias corridos e os demais não podem ter menos de 5 dias corridos cada." },
    { q: "Como o IRRF é calculado nas férias em 2026?", a: "O IRRF das férias é calculado separadamente do salário mensal usando a tabela progressiva de 2026, a dedução mais vantajosa entre o desconto simplificado (R$ 607,20) e INSS + dependentes (R$ 189,59 cada), além da isenção mensal até R$ 5.000 e redução gradual até R$ 7.350." },
    { q: "Os valores digitados ficam armazenados?", a: "Não. Todo o cálculo ocorre diretamente no seu navegador, sem cadastro e sem envio de dados." },
  ],
};