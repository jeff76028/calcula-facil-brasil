/** Cálculo estimado de salário líquido mensal (CLT + tabelas INSS/IRRF 2026). Tudo no navegador. */
import { TAX_TABLES_2026 } from "./taxTables2026";

export type ValeTransporteMode = "nao" | "percentual" | "valor";

export interface SalarioLiquidoInput {
  salary: number;
  taxableExtras: number;
  dependents: number;
  valeTransporteMode: ValeTransporteMode;
  valeTransporteValue: number;
  healthPlan: number;
  alimony: number;
  otherDeductions: number;
}

export interface InssSlice {
  bracketIndex: number;
  from: number;
  to: number;
  rate: number;
  sliceBase: number;
  amount: number;
}

export interface IrrfSlice {
  bracketIndex: number;
  from: number;
  to: number;
  rate: number;
  sliceBase: number;
  amount: number;
}

export interface SalarioLiquidoResult {
  salary: number;
  taxableExtras: number;
  grossTotal: number;
  inss: number;
  inssBase: number;
  inssHitCeiling: boolean;
  inssEffectiveRate: number;
  inssSlices: InssSlice[];
  irrf: number;
  irrfBase: number;
  irrfTaxBeforeReduction: number;
  irrfMonthlyReduction: number;
  irrfReductionRule: "isento_ate_5000" | "reducao_gradual" | "nenhuma";
  irrfEffectiveRate: number;
  irrfNominalRate: number;
  irrfBracketDeduction: number;
  irrfSlices: IrrfSlice[];
  dependents: number;
  dependentsDeduction: number;
  alimony: number;
  legalDeductionsTotal: number;
  usedSimplifiedDiscount: boolean;
  irrfDeductionUsed: number;
  valeTransporteRequested: number;
  valeTransporteLegalCap: number;
  valeTransporte: number;
  valeTransporteCapped: boolean;
  healthPlan: number;
  otherDeductions: number;
  otherDeductionsTotal: number;
  deductionsTotal: number;
  discountPercentage: number;
  netSalary: number;
  deductionsExceededGross: boolean;
}

const round2 = (n: number) => Math.round((n + 1e-10) * 100) / 100;

/** Calcula o INSS progressivo por faixas com memória de cálculo. */
export function calculateInssDetailed(taxableGross: number) {
  const { brackets, ceiling } = TAX_TABLES_2026.inss;
  const inssBase = round2(Math.min(Math.max(0, taxableGross), ceiling));
  const inssHitCeiling = taxableGross > ceiling;
  const slices: InssSlice[] = [];

  let prevLimit = 0;
  let rawTotal = 0;
  brackets.forEach((b, idx) => {
    if (inssBase <= prevLimit) return;
    const upper = Math.min(inssBase, b.max);
    const sliceBase = round2(upper - prevLimit);
    const rawAmount = sliceBase * b.rate;
    rawTotal += rawAmount;
    slices.push({
      bracketIndex: idx + 1,
      from: prevLimit,
      to: upper,
      rate: b.rate,
      sliceBase,
      amount: round2(rawAmount),
    });
    prevLimit = b.max;
  });

  const inss = round2(rawTotal);
  const inssEffectiveRate = taxableGross > 0 ? round2((inss / taxableGross) * 100) : 0;
  return { inss, inssBase, inssHitCeiling, inssEffectiveRate, slices };
}

/** Calcula o IRRF progressivo 2026 com deduções legais vs. desconto simplificado (sem duplicidade) e redução mensal. */
export function calculateIrrfDetailed(taxableGross: number, inss: number, dependents: number, alimony: number) {
  const { dependentDeduction, simplifiedDiscount, brackets, monthlyReduction } = TAX_TABLES_2026.irrf;
  const safeDeps = Math.max(0, Math.floor(dependents));
  const safeAlimony = Math.max(0, alimony);

  const dependentsDeduction = round2(safeDeps * dependentDeduction);
  const legalDeductionsTotal = round2(inss + dependentsDeduction + safeAlimony);
  // O desconto simplificado substitui TODAS as deduções legais (INSS + dependentes + pensão), nunca se soma a elas.
  const usedSimplifiedDiscount = simplifiedDiscount > legalDeductionsTotal;
  const irrfDeductionUsed = usedSimplifiedDiscount ? simplifiedDiscount : legalDeductionsTotal;
  const irrfBase = round2(Math.max(0, taxableGross - irrfDeductionUsed));

  const slices: IrrfSlice[] = [];
  let prevLimit = 0;
  let matched = brackets[0]!;
  brackets.forEach((b, idx) => {
    if (irrfBase > prevLimit) {
      const upper = b.max === Infinity ? irrfBase : Math.min(irrfBase, b.max);
      const sliceBase = round2(upper - prevLimit);
      if (sliceBase > 0) {
        slices.push({
          bracketIndex: idx + 1,
          from: prevLimit,
          to: upper,
          rate: b.rate,
          sliceBase,
          amount: round2(sliceBase * b.rate),
        });
      }
      matched = b;
    }
    prevLimit = b.max;
  });

  const irrfTaxBeforeReduction = irrfBase > 0 ? round2(Math.max(0, irrfBase * matched.rate - matched.deduction)) : 0;

  let irrfMonthlyReduction = 0;
  let irrfReductionRule: "isento_ate_5000" | "reducao_gradual" | "nenhuma" = "nenhuma";

  if (taxableGross > 0 && taxableGross <= monthlyReduction.fullExemptionLimit) {
    irrfReductionRule = "isento_ate_5000";
    irrfMonthlyReduction = Math.min(irrfTaxBeforeReduction, monthlyReduction.maxFullReduction);
  } else if (taxableGross > monthlyReduction.fullExemptionLimit && taxableGross <= monthlyReduction.gradualLimit) {
    irrfReductionRule = "reducao_gradual";
    const rawReduction = Math.max(0, monthlyReduction.gradualFixed - monthlyReduction.gradualSlope * taxableGross);
    irrfMonthlyReduction = round2(Math.min(irrfTaxBeforeReduction, rawReduction));
  }

  const irrf = irrfReductionRule === "isento_ate_5000"
    ? 0
    : round2(Math.max(0, irrfTaxBeforeReduction - irrfMonthlyReduction));
  const irrfEffectiveRate = taxableGross > 0 ? round2((irrf / taxableGross) * 100) : 0;

  return {
    irrf,
    irrfBase,
    irrfTaxBeforeReduction,
    irrfMonthlyReduction,
    irrfReductionRule,
    irrfEffectiveRate,
    irrfNominalRate: matched.rate,
    irrfBracketDeduction: matched.deduction,
    slices,
    dependents: safeDeps,
    dependentsDeduction,
    legalDeductionsTotal,
    usedSimplifiedDiscount,
    irrfDeductionUsed,
  };
}

export function calculateSalarioLiquido(input: SalarioLiquidoInput): SalarioLiquidoResult {
  const salary = round2(Math.max(0, input.salary));
  const taxableExtras = round2(Math.max(0, input.taxableExtras));
  const grossTotal = round2(salary + taxableExtras);

  const inssData = calculateInssDetailed(grossTotal);
  const irrfData = calculateIrrfDetailed(grossTotal, inssData.inss, input.dependents, input.alimony);

  // Vale-transporte: limitado legalmente a 6% do salário básico (excluindo adicionais).
  const valeTransporteLegalCap = round2(salary * TAX_TABLES_2026.valeTransporte.maxSalaryRate);
  let valeTransporteRequested = 0;
  let valeTransporte = 0;
  let valeTransporteCapped = false;

  if (input.valeTransporteMode === "percentual") {
    valeTransporteRequested = valeTransporteLegalCap;
    valeTransporte = valeTransporteLegalCap;
  } else if (input.valeTransporteMode === "valor") {
    valeTransporteRequested = round2(Math.max(0, input.valeTransporteValue));
    valeTransporteCapped = valeTransporteRequested > valeTransporteLegalCap;
    valeTransporte = round2(Math.min(valeTransporteRequested, valeTransporteLegalCap));
  }

  const healthPlan = round2(Math.max(0, input.healthPlan));
  const alimony = round2(Math.max(0, input.alimony));
  const otherDeductions = round2(Math.max(0, input.otherDeductions));
  const otherDeductionsTotal = round2(valeTransporte + healthPlan + alimony + otherDeductions);

  const deductionsTotal = round2(inssData.inss + irrfData.irrf + otherDeductionsTotal);
  const deductionsExceededGross = deductionsTotal > grossTotal;
  const netSalary = round2(Math.max(0, grossTotal - deductionsTotal));
  const discountPercentage = grossTotal > 0 ? round2((deductionsTotal / grossTotal) * 100) : 0;

  return {
    salary,
    taxableExtras,
    grossTotal,
    inss: inssData.inss,
    inssBase: inssData.inssBase,
    inssHitCeiling: inssData.inssHitCeiling,
    inssEffectiveRate: inssData.inssEffectiveRate,
    inssSlices: inssData.slices,
    irrf: irrfData.irrf,
    irrfBase: irrfData.irrfBase,
    irrfTaxBeforeReduction: irrfData.irrfTaxBeforeReduction,
    irrfMonthlyReduction: irrfData.irrfMonthlyReduction,
    irrfReductionRule: irrfData.irrfReductionRule,
    irrfEffectiveRate: irrfData.irrfEffectiveRate,
    irrfNominalRate: irrfData.irrfNominalRate,
    irrfBracketDeduction: irrfData.irrfBracketDeduction,
    irrfSlices: irrfData.slices,
    dependents: irrfData.dependents,
    dependentsDeduction: irrfData.dependentsDeduction,
    alimony,
    legalDeductionsTotal: irrfData.legalDeductionsTotal,
    usedSimplifiedDiscount: irrfData.usedSimplifiedDiscount,
    irrfDeductionUsed: irrfData.irrfDeductionUsed,
    valeTransporteRequested,
    valeTransporteLegalCap,
    valeTransporte,
    valeTransporteCapped,
    healthPlan,
    otherDeductions,
    otherDeductionsTotal,
    deductionsTotal,
    discountPercentage,
    netSalary,
    deductionsExceededGross,
  };
}