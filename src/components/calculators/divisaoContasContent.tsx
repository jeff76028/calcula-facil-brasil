import { Link } from "@tanstack/react-router";
import { DivisaoContasCalculator } from "./DivisaoContasCalculator";
import type { ToolContent } from "./registry";

export const divisaoContasContent: ToolContent = {
  Component: DivisaoContasCalculator,
  seoTitle: "Calculadora de Divisão de Contas Online Grátis",
  seoDescription: "Divida a conta entre amigos igualmente ou por valores individuais. Inclua gorjeta e desconto, ajuste os centavos e compartilhe o resultado no WhatsApp.",
  intro: "Dividir despesas em restaurantes, viagens, eventos ou no orçamento da casa fica mais simples quando todos veem o mesmo cálculo. Esta ferramenta permite ratear o total igualmente ou indicar valores diferentes para cada pessoa, com gorjeta, taxa e desconto, sem perder centavos no arredondamento.",
  howTo: [
    "Informe o valor original da conta e o número de participantes. Os nomes são opcionais.",
    "Se houver gorjeta ou taxa, escolha percentual ou valor em reais. O percentual incide sobre o valor original. Informe também o desconto em reais, se existir.",
    "Escolha Divisão igualitária para repartir o total final ou Divisão personalizada para informar quanto cada pessoa pagará.",
    "No modo personalizado, os valores individuais representam partes do total final e precisam somar exatamente esse total. O painel mostra o que falta ou o que está sobrando.",
    "Clique em Calcular divisão. Depois, copie o resultado ou compartilhe a mensagem organizada pelo WhatsApp.",
  ],
  formula: [
    "Gorjeta em percentual = valor original × percentual ÷ 100, arredondada ao centavo mais próximo.",
    "Total final = valor original + gorjeta ou taxa − desconto.",
    "Divisão igualitária = total final ÷ número de participantes, com os centavos excedentes distribuídos um a um entre os primeiros participantes.",
    "Divisão personalizada: soma dos valores individuais = total final. Diferença = soma informada − total final.",
  ],
  example: "Uma conta de R$ 300,00 para 5 pessoas, sem taxa ou desconto, resulta em R$ 60,00 por pessoa. Se o total for R$ 100,00 para 3 pessoas, a divisão exata teria centavos repetidos; a calculadora distribui R$ 33,34 para o primeiro e R$ 33,33 para cada um dos outros dois, totalizando exatamente R$ 100,00. No modo personalizado, três pessoas podem pagar R$ 120,00, R$ 80,00 e R$ 100,00 para fechar uma conta final de R$ 300,00.",
  extra: (
    <>
      <h2>Como dividir uma conta entre várias pessoas</h2>
      <p>Confira primeiro o valor dos itens, a taxa de serviço e possíveis descontos. O valor a dividir é o total final, não apenas a soma dos produtos. Na divisão igualitária, todos pagam praticamente o mesmo valor; quando houver diferença de centavos, ela aparece de forma transparente nos pagamentos individuais.</p>
      <h2>Como dividir despesas com valores diferentes por pessoa</h2>
      <p>Use a divisão personalizada quando cada participante consumiu itens diferentes ou combinou uma contribuição própria. Inclua na parte de cada pessoa a parcela da gorjeta e do desconto que o grupo combinou. Por exemplo, se alguém consumiu R$ 80,00 e a taxa combinada for de 10%, sua parte será R$ 88,00 antes de qualquer desconto atribuído a essa pessoa. A ferramenta não distribui a taxa automaticamente entre os valores personalizados: ela verifica se as partes informadas fecham com o total final.</p>
      <h3>Como resolver uma diferença no modo personalizado</h3>
      <p>Se o painel indicar um valor faltando, aumente uma ou mais partes até completar o total. Se indicar valor a mais, reduza as partes correspondentes. O cálculo só é concluído quando a diferença chega a zero, evitando que alguém precise cobrir um valor esquecido.</p>
      <h2>Outras ferramentas para organizar o orçamento</h2>
      <p>Para calcular a taxa de serviço separadamente, use a <Link to="/ferramentas/$slug" params={{ slug: "calculadora-de-porcentagem" }} className="font-semibold text-primary underline">Calculadora de Porcentagem</Link>. Para planejar despesas futuras, conheça a <Link to="/ferramentas/$slug" params={{ slug: "meta-de-economia" }} className="font-semibold text-primary underline">Calculadora de Meta de Economia</Link> e as outras <Link to="/categorias/$slug" params={{ slug: "financas" }} className="font-semibold text-primary underline">ferramentas de Finanças</Link>.</p>
    </>
  ),
  faq: [
    { q: "Como dividir uma conta de R$ 300 para 5 pessoas?", a: "Sem gorjeta ou desconto, basta dividir 300 por 5. Cada participante paga R$ 60,00." },
    { q: "Como a calculadora trata diferenças de centavos?", a: "Ela calcula com valores inteiros em centavos. Na divisão igualitária, o valor base é arredondado para baixo e os centavos restantes são distribuídos um a um aos primeiros participantes. Assim, a soma dos pagamentos é exatamente o total final." },
    { q: "Como incluir os 10% de gorjeta do restaurante?", a: "Escolha Percentual (%) no tipo de taxa e informe 10. A gorjeta será calculada sobre o valor original da conta e somada antes do desconto." },
    { q: "Posso usar um desconto junto com a gorjeta?", a: "Sim. A calculadora soma a gorjeta ou taxa ao valor original e depois subtrai o desconto em reais. O desconto não pode deixar o total negativo." },
    { q: "Como funciona a divisão personalizada?", a: "Você informa quanto cada pessoa deve pagar do total final. A ferramenta mostra a soma e a diferença e só conclui quando os valores individuais fecham exatamente com esse total." },
    { q: "A divisão personalizada distribui a gorjeta automaticamente?", a: "Não. Nesse modo, inclua em cada valor individual a parte da gorjeta e do desconto combinada pelo grupo. A calculadora confere a soma final sem presumir como o acréscimo deve ser rateado." },
    { q: "Posso dividir uma despesa entre apenas duas pessoas?", a: "Sim. A ferramenta aceita qualquer quantidade de participantes maior que zero e permite identificar cada pessoa pelo nome, se você quiser." },
    { q: "Os nomes e valores ficam salvos ou são enviados?", a: "Não. O cálculo acontece no navegador e nada é armazenado. Ao escolher compartilhar no WhatsApp, o aplicativo abre uma mensagem preenchida para você revisar e enviar ao contato ou grupo que escolher." },
  ],
};
