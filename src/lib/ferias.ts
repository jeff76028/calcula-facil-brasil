/** Cálculo estimado de férias trabalhistas (CLT + tabelas INSS/IRRF 2026). Tudo no navegador. */
import { calcINSS2026 } from "./rescisao";

export interface FeriasInput {
  salary: number;
  vacationDays: number; // 1..30
  soldDays: number; // 0..10
  dependents: number; // >= 0
  averageExtras: number; // >= 0
}

export interface FeriasResult {
  baseRemuneration: number;
  vacationDays: number;
  soldDays: number;
  dependents: number;
  vacationPay: number;
  vacationThird: number;
  abonoPay: number;
  abonoThird: number;
  taxableGross: number;
  grossTotal: number;
  inss: number;
  irrf: number;
  irrfDeductionUsed: number;
  usedSimplifiedDiscount: boolean;
  dependentsDeduction: number;
  deductionsTotal: number;
  netTotal: number;
}

const round2 = (n: number) => Math.round((n + 1e-10) * 100) / 100;
const DEPENDENT_DEDUCTION_2026 = 189.59;
const SIMPLIFIED_DISCOUNT_2026 = 607.2;

/** Valida combinação legal de dias de férias usufruídos e dias vendidos (CLT art. 143). */
export function validateVacationDays(vacationDays: number, soldDays: number): string | null {
  if (vacationDays + soldDays > 30) {
    return "A soma de dias de férias usufruídos e dias vendidos não pode passar de 30 dias. Para vender 10 dias, selecione 20 dias de férias.";
  }
  const totalPeriod = vacationDays + soldDays;
  if (soldDays > 0 && soldDays > Math.floor(totalPeriod / 3)) {
    return "Pela CLT (art. 143), é permitido vender no máximo 1/3 do período de férias (até 10 dias ao usufruir 20 dias).";
  }
  return null;
}

/** IRRF 2026 sobre férias (tributação separada, com dependentes, desconto simplificado e redução Lei 15.270/2025). */
export function calcIRRF2026WithDependents(taxableGross: number, inss: number, dependents: number) {
  const dependentsDeduction = round2(Math.max(0, dependents) * DEPENDENT_DEDUCTION_2026);
  const legalDeductions = round2(inss + dependentsDeduction);
  const usedSimplifiedDiscount = SIMPLIFIED_DISCOUNT_2026 > legalDeductions;
  const deductionUsed = usedSimplifiedDiscount ? SIMPLIFIED_DISCOUNT_2026 : legalDeductions;

  if (taxableGross <= 0 || taxableGross <= 5000) {
    return { irrf: 0, deductionUsed, usedSimplifiedDiscount, dependentsDeduction };
  }

  const base = Math.max(0, taxableGross - deductionUsed);
  let tax = 0;
  if (base <= 2428.8) tax = 0;
  else if (base <= 2826.65) tax = base * 0.075 - 182.16;
  else if (base <= 3751.05) tax = base * 0.15 - 394.16;
  else if (base <= 4664.68) tax = base * 0.225 - 675.49;
  else tax = base * 0.275 - 908.73;
  tax = Math.max(0, tax);

  if (taxableGross <= 7350) {
    const reduction = Math.max(0, 978.62 - 0.133145 * taxableGross);
    tax = Math.max(0, tax - reduction);
  }

  return { irrf: round2(tax), deductionUsed, usedSimplifiedDiscount, dependentsDeduction };
}

export function calculateFerias(input: FeriasInput): FeriasResult {
  const baseRemuneration = round2(input.salary + input.averageExtras);
  const vacationPay = round2((baseRemuneration / 30) * input.vacationDays);
  const vacationThird = round2(vacationPay / 3);
  const abonoPay = input.soldDays > 0 ? round2((baseRemuneration / 30) * input.soldDays) : 0;
  const abonoThird = input.soldDays > 0 ? round2(abonoPay / 3) : 0;

  // INSS e IRRF incidem sobre férias usufruídas + 1/3 constitucional; abono pecuniário e 1/3 do abono são isentos.
  const taxableGross = round2(vacationPay + vacationThird);
  const grossTotal = round2(vacationPay + vacationThird + abonoPay + abonoThird);

  const inss = calcINSS2026(taxableGross);
  const ir = calcIRRF2026WithDependents(taxableGross, inss, input.dependents);
  const deductionsTotal = round2(inss + ir.irrf);
  const netTotal = round2(Math.max(0, grossTotal - deductionsTotal));

  return {
    baseRemuneration,
    vacationDays: input.vacationDays,
    soldDays: input.soldDays,
    dependents: input.dependents,
    vacationPay,
    vacationThird,
    abonoPay,
    abonoThird,
    taxableGross,
    grossTotal,
    inss,
    irrf: ir.irrf,
    irrfDeductionUsed: ir.deductionUsed,
    usedSimplifiedDiscount: ir.usedSimplifiedDiscount,
    dependentsDeduction: ir.dependentsDeduction,
    deductionsTotal,
    netTotal,
  };
}