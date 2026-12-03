import { Link } from "@tanstack/react-router";
import { RescisaoCalculator } from "./RescisaoCalculator";
import type { ToolContent } from "./registry";

export const rescisaoContent: ToolContent = {
  Component: RescisaoCalculator,
  seoTitle: "Calculadora de Rescisão Trabalhista Online Grátis (CLT 2026)",
  seoDescription: "Simule o cálculo de rescisão trabalhista CLT com saldo de salário, aviso prévio, 13º proporcional, férias + 1/3, multa do FGTS e descontos de INSS e IRRF 2026.",
  intro: "Ao encerrar um contrato de trabalho CLT, as verbas a receber mudam conforme o motivo do desligamento e o cumprimento do aviso prévio. Esta calculadora estima o valor bruto, os descontos de INSS e IRRF pelas tabelas de 2026 e o valor líquido aproximado, além de mostrar separadamente o saldo estimado do FGTS.",
  howTo: [
    "Informe o salário bruto mensal, a data de admissão e a data de desligamento (último dia trabalhado).",
    "Escolha o tipo de desligamento: sem justa causa, pedido de demissão, justa causa, acordo ou término de contrato por prazo determinado.",
    "Selecione como ficou o aviso prévio (trabalhado, indenizado ou não cumprido) e informe se existem períodos de férias vencidas.",
    "Clique em Calcular rescisão para ver cada verba discriminada, os descontos estimados e o valor líquido.",
  ],
  formula: [
    "Saldo de salário = (salário ÷ dias do mês) × dias trabalhados no mês de saída",
    "Aviso prévio proporcional (Lei 12.506/2011) = 30 dias + 3 dias por ano completo de empresa (máximo de 90 dias); no acordo, metade (50%) se indenizado",
    "13º proporcional = (salário ÷ 12) × meses no ano com 15 dias ou mais trabalhados (incluindo projeção do aviso indenizado, quando aplicável)",
    "Férias vencidas e proporcionais = (salário ÷ 12) × avos + adicional constitucional de 1/3",
    "Multa do FGTS = 40% na demissão sem justa causa ou 20% na rescisão por acordo (calculada sobre o saldo estimado de FGTS)",
    "Descontos = INSS progressivo 2026 e IRRF 2026 (com isenção mensal até R$ 5.000) aplicados separadamente sobre saldo de salário e 13º proporcional",
  ],
  example: "Para um salário de R$ 3.000,00, admissão em 01/03/2024 e demissão sem justa causa em 15/06/2026 com aviso prévio indenizado (36 dias, projetado até 21/07/2026) e sem férias vencidas: o saldo de salário é R$ 1.500,00 (15/30), o aviso indenizado é R$ 3.600,00, o 13º proporcional soma 7/12 (R$ 1.750,00), as férias proporcionais somam 5/12 (R$ 1.250,00) com 1/3 de R$ 416,67, mais a multa de 40% sobre o FGTS estimado, descontando apenas o INSS sobre saldo de salário e 13º.",
  extra: (
    <>
      <h2>Diferenças entre os tipos de desligamento</h2>
      <ul>
        <li><strong>Demissão sem justa causa:</strong> dá direito a saldo de salário, aviso prévio proporcional, 13º proporcional, férias vencidas e proporcionais + 1/3, saque do FGTS e multa de 40%.</li>
        <li><strong>Pedido de demissão:</strong> mantém saldo de salário, 13º proporcional e férias vencidas/proporcionais + 1/3, mas não gera multa nem saque do FGTS; se o aviso não for cumprido, a empresa pode descontar 30 dias.</li>
        <li><strong>Demissão por justa causa:</strong> limita o recebimento ao saldo de salário e eventuais férias vencidas + 1/3, sem 13º proporcional, sem férias proporcionais, sem aviso prévio e sem multa/saque do FGTS.</li>
        <li><strong>Rescisão por acordo (art. 484-A da CLT):</strong> prevê 50% do aviso prévio indenizado, multa de 20% do FGTS, saque de até 80% do fundo e pagamento integral das demais verbas (saldo, 13º e férias + 1/3).</li>
        <li><strong>Término de contrato por prazo determinado:</strong> garante saldo de salário, 13º proporcional, férias + 1/3 e saque do FGTS, sem aviso prévio e sem multa rescisória.</li>
      </ul>
      <h2>Como funcionam aviso prévio, férias e 13º proporcional</h2>
      <p>
        Quando o aviso prévio é <strong>indenizado</strong> na demissão sem justa causa ou no acordo, os dias de aviso
        (30 dias mais 3 dias por ano completo, até 90 dias) são projetados para frente na data de saída, podendo somar
        mais 1/12 ou 2/12 no 13º salário e nas férias proporcionais. Tanto no 13º quanto nas férias, a fração igual ou
        superior a 15 dias conta como um mês inteiro (1/12).
      </p>
      <h2>Aviso importante sobre a simulação</h2>
      <p>
        Os valores exibidos são uma <strong>simulação educativa</strong> e não substituem o Termo de Rescisão do Contrato
        de Trabalho (TRCT) emitido pela empresa ou conferido por contador, sindicato ou advogado trabalhista. O resultado
        final pode variar conforme histórico de salários, médias de horas extras e comissões, adicionais, faltas injustificadas,
        dependentes no IRRF, adiantamentos já pagos e regras de convenção coletiva.
      </p>
      <h2>Outras calculadoras financeiras</h2>
      <p>
        Planejando investir o valor recebido? Use a{" "}
        <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-juros-compostos" }}>Calculadora de Juros Compostos</Link>{" "}
        ou a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-porcentagem" }}>Calculadora de Porcentagem</Link>.
      </p>
    </>
  ),
  faq: [
    { q: "O saldo do FGTS entra no valor que a empresa paga na rescisão?", a: "Não. Os depósitos mensais de 8% ficam na conta vinculada da Caixa Econômica Federal e são sacados lá quando a modalidade permite. Na rescisão, a empresa paga apenas a multa rescisória (40% ou 20%, conforme o caso), depositada na guia do FGTS." },
    { q: "Incide INSS ou IRRF sobre férias indenizadas e aviso prévio indenizado?", a: "Não. Férias vencidas e proporcionais indenizadas na rescisão, o adicional de 1/3, o aviso prévio indenizado e a multa do FGTS são isentos de INSS e de Imposto de Renda. Os descontos incidem sobre o saldo de salário e, separadamente, sobre o 13º salário proporcional." },
    { q: "Como funciona a projeção do aviso prévio indenizado?", a: "Mesmo sem trabalhar os dias do aviso, o tempo correspondente (de 30 a 90 dias) é somado à data de desligamento para verificar quantos avos de 13º e férias proporcionais o trabalhador tem direito." },
    { q: "Quem pede demissão com menos de 1 ano recebe férias proporcionais?", a: "Sim. Pela Súmula 261 do TST, o trabalhador que pede demissão antes de completar 12 meses tem direito às férias proporcionais acrescidas de 1/3." },
    { q: "Quais tabelas de INSS e IRRF esta calculadora usa?", a: "A simulação usa as tabelas vigentes em 2026: INSS progressivo de 7,5% a 14% (teto de R$ 8.475,55) e IRRF 2026 com isenção mensal para rendimentos tributáveis até R$ 5.000,00 e redução gradual até R$ 7.350,00." },
    { q: "Meus dados salariais ficam salvos?", a: "Não. Todos os cálculos são feitos diretamente no seu navegador e nenhum dado é enviado ou armazenado." },
  ],
};