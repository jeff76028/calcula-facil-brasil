import type { CategorySlug } from "./categories";

/**
 * "em-breve": page exists (template), calculator not built yet → noindex + excluded from sitemap.
 * "disponivel": calculator implemented → indexable.
 */
export type ToolStatus = "em-breve" | "disponivel";

export interface Tool {
  slug: string;
  name: string;
  category: CategorySlug;
  shortDescription: string;
  keywords: string[];
  status: ToolStatus;
  popular?: boolean;
  /** Order in "recentes" (higher = newer) */
  addedOrder: number;
}

export const tools: Tool[] = [
  { slug: "calculadora-de-porcentagem", name: "Calculadora de Porcentagem", category: "matematica", shortDescription: "Calcule porcentagens, aumentos e reduções percentuais.", keywords: ["porcentagem", "percentual", "%"], status: "disponivel", popular: true, addedOrder: 1 },
  { slug: "regra-de-tres", name: "Regra de Três", category: "matematica", shortDescription: "Resolva regra de três simples de forma rápida.", keywords: ["proporção", "regra de 3"], status: "disponivel", popular: true, addedOrder: 2 },
  { slug: "calculadora-de-media", name: "Calculadora de Média", category: "matematica", shortDescription: "Calcule a média de uma lista de números.", keywords: ["média", "nota", "média aritmética"], status: "disponivel", addedOrder: 3 },
  { slug: "calculadora-de-desconto", name: "Calculadora de Desconto", category: "financas", shortDescription: "Descubra o preço final com desconto.", keywords: ["desconto", "promoção", "preço"], status: "disponivel", popular: true, addedOrder: 4 },
  { slug: "calculadora-de-juros-compostos", name: "Calculadora de Juros Compostos", category: "financas", shortDescription: "Simule o crescimento de um valor com juros compostos.", keywords: ["juros", "investimento", "rendimento"], status: "disponivel", popular: true, addedOrder: 5 },
  { slug: "calculadora-de-juros-simples", name: "Calculadora de Juros Simples", category: "financas", shortDescription: "Calcule juros e montante sobre o capital inicial, com taxas e prazos em dias, meses ou anos.", keywords: ["juros simples", "capital inicial", "montante", "taxa mensal", "taxa anual", "taxa diária"], status: "disponivel", addedOrder: 26 },
  { slug: "calculadora-de-financiamento", name: "Calculadora de Financiamento", category: "financas", shortDescription: "Simule parcelas, juros e total pago pela Tabela Price ou SAC.", keywords: ["financiamento", "tabela price", "sac", "parcelas", "amortização", "imóvel", "carro"], status: "disponivel", addedOrder: 27 },
  { slug: "meta-de-economia", name: "Calculadora de Meta de Economia", category: "financas", shortDescription: "Descubra quanto guardar por mês para alcançar sua meta, com ou sem rendimento.", keywords: ["poupar", "economizar", "objetivo", "meta de economia", "aporte mensal", "poupança"], status: "disponivel", addedOrder: 28 },
  { slug: "divisao-de-contas", name: "Divisão de Contas", category: "financas", shortDescription: "Divida despesas igualmente ou por pessoa, com gorjeta, desconto e centavos exatos.", keywords: ["dividir conta", "divisão de despesas", "rachar conta", "restaurante", "gorjeta", "vaquinha"], status: "disponivel", addedOrder: 29 },
  { slug: "custo-de-viagem", name: "Custo de Viagem", category: "financas", shortDescription: "Estime o gasto com combustível em uma viagem.", keywords: ["combustível", "gasolina", "viagem"], status: "em-breve", addedOrder: 8 },
  { slug: "rescisao-trabalhista", name: "Calculadora de Rescisão Trabalhista", category: "financas", shortDescription: "Simule sua rescisão CLT com férias, 13º, aviso prévio, FGTS e descontos.", keywords: ["rescisão", "trabalhista", "clt", "demissão", "fgts", "aviso prévio"], status: "disponivel", popular: true, addedOrder: 21 },
  { slug: "calculadora-de-ferias", name: "Calculadora de Férias Trabalhistas", category: "financas", shortDescription: "Calcule férias CLT com adicional de 1/3, venda de dias, INSS e IRRF.", keywords: ["férias", "ferias", "abono pecuniário", "1/3", "clt", "trabalhista"], status: "disponivel", popular: true, addedOrder: 22 },
  { slug: "calculadora-de-fgts", name: "Calculadora de FGTS", category: "financas", shortDescription: "Estime depósitos mensais, 13º, rendimentos e evolução do saldo do FGTS.", keywords: ["fgts", "fundo de garantia", "saldo fgts", "depósito 8%", "clt"], status: "disponivel", popular: true, addedOrder: 23 },
  { slug: "calculadora-de-salario-liquido", name: "Calculadora de Salário Líquido", category: "financas", shortDescription: "Calcule seu salário líquido com INSS e IRRF 2026, dependentes, vale-transporte e outros descontos.", keywords: ["salário líquido", "salario liquido", "inss", "irrf", "holerite", "contracheque", "clt"], status: "disponivel", popular: true, addedOrder: 24 },
  { slug: "calculadora-de-decimo-terceiro", name: "Calculadora de Décimo Terceiro Salário", category: "financas", shortDescription: "Calcule o 13º salário integral ou proporcional, 1ª e 2ª parcela, INSS, IRRF e saldo a receber.", keywords: ["décimo terceiro", "decimo terceiro", "13º salário", "13 salario", "gratificação natalina", "primeira parcela", "segunda parcela", "inss", "irrf", "clt"], status: "disponivel", popular: true, addedOrder: 25 },
  { slug: "calculadora-de-area", name: "Área em m²", category: "casa-e-construcao", shortDescription: "Calcule a área de um ambiente em metros quadrados.", keywords: ["metro quadrado", "m2", "área"], status: "disponivel", popular: true, addedOrder: 9 },
  { slug: "quantidade-de-pisos", name: "Quantidade de Pisos", category: "casa-e-construcao", shortDescription: "Estime quantos pisos você precisa comprar.", keywords: ["piso", "porcelanato", "revestimento"], status: "disponivel", addedOrder: 10 },
  { slug: "quantidade-de-tinta", name: "Quantidade de Tinta", category: "casa-e-construcao", shortDescription: "Estime a quantidade de tinta para pintar paredes.", keywords: ["tinta", "pintura", "parede"], status: "disponivel", popular: true, addedOrder: 11 },
  { slug: "consumo-de-energia", name: "Consumo de Energia", category: "casa-e-construcao", shortDescription: "Estime o consumo e o custo de aparelhos elétricos.", keywords: ["kwh", "luz", "conta de energia"], status: "em-breve", popular: true, addedOrder: 12 },
  { slug: "calculadora-de-idade", name: "Calculadora de Idade", category: "cotidiano", shortDescription: "Descubra a idade exata a partir da data de nascimento.", keywords: ["idade", "aniversário", "nascimento"], status: "em-breve", addedOrder: 13 },
  { slug: "dias-entre-datas", name: "Dias entre Datas", category: "cotidiano", shortDescription: "Conte quantos dias existem entre duas datas.", keywords: ["datas", "prazo", "contagem de dias"], status: "em-breve", addedOrder: 14 },
  { slug: "calculadora-de-horas", name: "Horas e Minutos", category: "cotidiano", shortDescription: "Some e subtraia horas e minutos.", keywords: ["horas", "minutos", "jornada"], status: "em-breve", addedOrder: 15 },
  { slug: "conversor-de-unidades", name: "Conversor de Unidades", category: "cotidiano", shortDescription: "Converta medidas de comprimento, peso e mais.", keywords: ["converter", "metro", "quilo"], status: "em-breve", addedOrder: 16 },
  { slug: "contador-de-palavras", name: "Contador de Palavras", category: "produtividade", shortDescription: "Conte palavras, caracteres e parágrafos de um texto.", keywords: ["caracteres", "palavras", "texto"], status: "em-breve", popular: true, addedOrder: 17 },
  { slug: "conversor-de-maiusculas-e-minusculas", name: "Maiúsculas e Minúsculas", category: "produtividade", shortDescription: "Converta textos para maiúsculas, minúsculas e mais.", keywords: ["caixa alta", "caixa baixa", "capitalizar"], status: "em-breve", addedOrder: 18 },
  { slug: "tempo-de-leitura", name: "Tempo de Leitura", category: "produtividade", shortDescription: "Estime quanto tempo leva para ler um texto.", keywords: ["leitura", "minutos de leitura"], status: "em-breve", addedOrder: 19 },
  { slug: "formatador-de-texto", name: "Formatador de Texto", category: "produtividade", shortDescription: "Remova espaços extras e organize seu texto.", keywords: ["limpar texto", "espaços", "formatar"], status: "em-breve", addedOrder: 20 },
];

export const getTool = (slug: string) => tools.find((t) => t.slug === slug);
export const toolsByCategory = (slug: string) => tools.filter((t) => t.category === slug);
export const popularTools = () => tools.filter((t) => t.popular);
// Editorial homepage priorities, independent of access counts and registry order.
const homepagePopularOrder = [
  "calculadora-de-salario-liquido",
  "rescisao-trabalhista",
  "calculadora-de-ferias",
  "calculadora-de-decimo-terceiro",
  "calculadora-de-fgts",
  "calculadora-de-porcentagem",
  "regra-de-tres",
  "calculadora-de-juros-compostos",
];

export const homepagePopularTools = () => homepagePopularOrder.flatMap((slug) => {
  const tool = getTool(slug);
  return tool?.status === "disponivel" ? [tool] : [];
});
export const recentTools = (n = 6) => [...tools].sort((a, b) => b.addedOrder - a.addedOrder).slice(0, n);

const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function searchTools(query: string): Tool[] {
  const q = normalize(query.trim());
  if (!q) return [];
  return tools.filter((t) =>
    [t.name, t.shortDescription, ...t.keywords].some((f) => normalize(f).includes(q)),
  );
}
