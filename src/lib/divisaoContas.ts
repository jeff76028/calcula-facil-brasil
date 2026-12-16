import { formatBRL } from "./calc";

export type BillDivisionMode = "igualitaria" | "personalizada";
export type BillSurchargeType = "valor" | "percentual";

export interface BillTotals {
  originalCents: number;
  surchargeCents: number;
  discountCents: number;
  finalCents: number;
}

export interface SplitBillInput {
  original: number;
  participantNames: string[];
  surcharge?: number;
  surchargeType: BillSurchargeType;
  discount?: number;
  mode: BillDivisionMode;
  customAmounts?: number[];
}

export interface BillPayment {
  name: string;
  cents: number;
}

export interface SplitBillResult extends BillTotals {
  mode: BillDivisionMode;
  payments: BillPayment[];
  customTotalCents: number;
  customDifferenceCents: number;
}

function moneyToCents(value: number, label: string, allowZero = true) {
  if (!Number.isFinite(value)) throw new Error(`${label} deve ser um número válido.`);
  if (value < 0 || (!allowZero && value === 0)) {
    throw new Error(`${label} deve ser ${allowZero ? "zero ou maior" : "maior que zero"}.`);
  }
  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents)) throw new Error(`${label} é grande demais para ser calculado.`);
  return cents;
}

export function calculateBillTotals(input: Pick<SplitBillInput, "original" | "surcharge" | "surchargeType" | "discount">): BillTotals {
  const originalCents = moneyToCents(input.original, "O valor da conta", false);
  const surcharge = input.surcharge ?? 0;
  const discountCents = moneyToCents(input.discount ?? 0, "O desconto");
  if (!Number.isFinite(surcharge) || surcharge < 0) {
    throw new Error("A gorjeta ou taxa adicional deve ser zero ou maior.");
  }

  const surchargeCents = input.surchargeType === "percentual"
    ? Math.round(originalCents * surcharge / 100)
    : moneyToCents(surcharge, "A gorjeta ou taxa adicional");
  if (!Number.isSafeInteger(surchargeCents)) throw new Error("A gorjeta ou taxa adicional é grande demais para ser calculada.");

  const finalCents = originalCents + surchargeCents - discountCents;
  if (!Number.isSafeInteger(finalCents)) throw new Error("O total final é grande demais para ser calculado.");
  if (finalCents < 0) throw new Error("O desconto não pode ser maior que a conta somada à gorjeta ou taxa.");
  return { originalCents, surchargeCents, discountCents, finalCents };
}

/** Distribui os centavos excedentes, um por participante, sem alterar o total. */
export function splitCentsEqually(totalCents: number, participantCount: number): number[] {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0) throw new Error("O total final deve ser um valor monetário válido.");
  if (!Number.isInteger(participantCount) || participantCount < 1) throw new Error("Informe pelo menos um participante.");
  const base = Math.floor(totalCents / participantCount);
  const remainder = totalCents % participantCount;
  return Array.from({ length: participantCount }, (_, index) => base + (index < remainder ? 1 : 0));
}

export function splitBill(input: SplitBillInput): SplitBillResult {
  const totals = calculateBillTotals(input);
  const count = input.participantNames.length;
  if (!Number.isInteger(count) || count < 1) throw new Error("Informe pelo menos um participante.");

  let amounts: number[];
  if (input.mode === "igualitaria") {
    amounts = splitCentsEqually(totals.finalCents, count);
  } else {
    const custom = input.customAmounts ?? [];
    if (custom.length !== count) throw new Error("Informe o valor de cada participante.");
    amounts = custom.map((value) => moneyToCents(value, "Cada valor personalizado"));
  }

  const customTotalCents = amounts.reduce((sum, value) => sum + value, 0);
  if (!Number.isSafeInteger(customTotalCents)) throw new Error("A soma dos participantes é grande demais para ser calculada.");
  const customDifferenceCents = customTotalCents - totals.finalCents;
  if (input.mode === "personalizada" && customDifferenceCents !== 0) {
    const difference = formatBRL(Math.abs(customDifferenceCents) / 100);
    throw new Error(customDifferenceCents < 0
      ? `Faltam ${difference} para fechar o total final.`
      : `Os valores personalizados têm ${difference} a mais que o total final.`);
  }

  const payments = input.participantNames.map((rawName, index) => ({
    name: rawName.trim() || `Participante ${index + 1}`,
    cents: amounts[index] ?? 0,
  }));
  return { ...totals, mode: input.mode, payments, customTotalCents, customDifferenceCents };
}

export function formatSplitBillMessage(result: SplitBillResult) {
  const lines = [
    "Divisão de contas — Conta Gênio",
    "",
    `Valor original: ${formatBRL(result.originalCents / 100)}`,
    `Gorjeta ou taxa adicional: ${formatBRL(result.surchargeCents / 100)}`,
    `Desconto aplicado: ${formatBRL(result.discountCents / 100)}`,
    `Valor total final: ${formatBRL(result.finalCents / 100)}`,
    `Participantes: ${result.payments.length}`,
    "",
    "Valores individuais:",
    ...result.payments.map((payment) => `• ${payment.name}: ${formatBRL(payment.cents / 100)}`),
    "",
    `Soma dos pagamentos: ${formatBRL(result.customTotalCents / 100)}`,
  ];
  return lines.join("\n");
}
