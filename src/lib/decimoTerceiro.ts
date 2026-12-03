/**
 * Cálculo estimado do Décimo Terceiro Salário (CLT - Lei nº 4.090/1962 e Lei nº 4.749/1965).
 * Utiliza tabelas oficiais de INSS e IRRF do ano de referência (módulo separado). Tudo no navegador.
 */
import { TAX_TABLES_BY_YEAR, type TaxReferenceYear, type TaxYearTable } from "./taxTablesByYear";

export interface DecimoTerceiroInput {
  salary: number;
  monthsWorked: number;
  referenceYear: TaxReferenceYear;
  dependents: number;
  averageExtras: number;
  firstInstallmentAlreadyPaid: boolean;
  /** Se informado quando firstInstallmentAlreadyPaid = true, usa este valor; se omitido, usa 50% do bruto. */
  firstInstallmentPaidAmount?: number;
}

export interface TaxSlice {
  bracketIndex: number;
  from: number;
  to: number;
  rate: number;
  sliceBase: number;
  amount: number;
}

export interface DecimoTerceiroResult {
  referenceYear: TaxReferenceYear;
  inssReference: string;
  inssCeiling: number;
  irrfReference: string;
  salary: number;
  averageExtras: number;
  monthlyRemuneration: number;
  monthsWorked: number;
  grossThirteenth: number;
  standardFirstInstallment: number;
  firstInstallment: number;
  firstInstallmentAlreadyPaid: boolean;
  firstInstallmentWasCustom: boolean;
  firstInstallmentPaid: number;
  secondInstallment: number;
  firstInstallmentExceededNet: boolean;
  inss: number;
  inssBase: number;
  inssHitCeiling: boolean;
  inssEffectiveRate: number;
  inssSlices: TaxSlice[];
  irrf: number;
  irrfBase: number;
  irrfTaxBeforeReduction: number;
  irrfMonthlyReduction: number;
  irrfReductionRule: "isento_ate_5000" | "reducao_gradual" | "nenhuma";
  irrfEffectiveRate: number;
  irrfNominalRate: number;
  irrfSlices: TaxSlice[];
  dependents: number;
  dependentsDeduction: number;
  legalDeductionsTotal: number;
  usedSimplifiedDiscount: boolean;
  irrfDeductionUsed: number;
  deductionsTotal: number;
  netTotal: number;
  remainingToReceive: number;
}

const round2 = (n: number) => Math.round((n + 1e-10) * 100) / 100;

function calcInssByTable(gross: number, table: TaxYearTable["inss"]) {
  const inssBase = round2(Math.min(Math.max(0, gross), table.ceiling));
  const inssHitCeiling = gross > table.ceiling;
  const slices: TaxSlice[] = [];

  let prev = 0;
  let rawTotal = 0;
  table.brackets.forEach((b, idx) => {
    if (inssBase <= prev) return;
    const upper = Math.min(inssBase, b.max);
    const sliceBase = round2(upper - prev);
    const rawAmount = sliceBase * b.rate;
    rawTotal += rawAmount;
    slices.push({
      bracketIndex: idx + 1,
      from: prev,
      to: upper,
      rate: b.rate,
      sliceBase,
      amount: round2(rawAmount),
    });
    prev = b.max;
  });

  const inss = round2(rawTotal);
  const inssEffectiveRate = gross > 0 ? round2((inss / gross) * 100) : 0;
  return { inss, inssBase, inssHitCeiling, inssEffectiveRate, slices };
}

/**
 * IRRF do 13º salário: tributação exclusiva na fonte (separada do salário de dezembro).
 * Aplica a maior dedução entre deduções legais (INSS + dependentes) e desconto simplificado mensal
 * (IN RFB nº 1.500/2014, art. 13, § 8º), sem duplicidade, e o redutor da Lei nº 15.270/2025 quando aplicável ao ano.
 */
function calcIrrfByTable(gross: number, inss: number, dependents: number, table: TaxYearTable["irrf"]) {
  const safeDeps = Math.max(0, Math.floor(dependents));
  const dependentsDeduction = round2(safeDeps * table.dependentDeduction);
  const legalDeductionsTotal = round2(inss + dependentsDeduction);
  const usedSimplifiedDiscount = table.simplifiedDiscount > legalDeductionsTotal;
  const irrfDeductionUsed = usedSimplifiedDiscount ? table.simplifiedDiscount : legalDeductionsTotal;
  const irrfBase = round2(Math.max(0, gross - irrfDeductionUsed));

  const slices: TaxSlice[] = [];
  let prev = 0;
  let matched = table.brackets[0]!;
  table.brackets.forEach((b, idx) => {
    if (irrfBase > prev) {
      const upper = b.max === Infinity ? irrfBase : Math.min(irrfBase, b.max);
      const sliceBase = round2(upper - prev);
      slices.push({
        bracketIndex: idx + 1,
        from: prev,
        to: upper,
        rate: b.rate,
        sliceBase,
        amount: round2(sliceBase * b.rate),
      });
      matched = b;
    }
    prev = b.max;
  });

  const irrfTaxBeforeReduction = matched.rate === 0
    ? 0
    : round2(Math.max(0, irrfBase * matched.rate - matched.deduction));

  let irrfReductionRule: DecimoTerceiroResult["irrfReductionRule"] = "nenhuma";
  let irrfMonthlyReduction = 0;
  const red = table.monthlyReduction;

  if (red && irrfTaxBeforeReduction > 0 && gross <= red.fullExemptionLimit) {
    irrfReductionRule = "isento_ate_5000";
    irrfMonthlyReduction = round2(Math.min(irrfTaxBeforeReduction, red.maxFullReduction));
  } else if (red && irrfTaxBeforeReduction > 0 && gross <= red.gradualLimit) {
    const rawRed = round2(Math.max(0, red.gradualFixed - red.gradualSlope * gross));
    if (rawRed > 0) {
      irrfReductionRule = "reducao_gradual";
      irrfMonthlyReduction = round2(Math.min(irrfTaxBeforeReduction, rawRed));
    }
  }

  const irrf = round2(Math.max(0, irrfTaxBeforeReduction - irrfMonthlyReduction));
  const irrfEffectiveRate = gross > 0 ? round2((irrf / gross) * 100) : 0;

  return {
    irrf,
    irrfBase,
    irrfTaxBeforeReduction,
    irrfMonthlyReduction,
    irrfReductionRule,
    irrfEffectiveRate,
    irrfNominalRate: matched.rate,
    irrfSlices: slices,
    dependents: safeDeps,
    dependentsDeduction,
    legalDeductionsTotal,
    usedSimplifiedDiscount,
    irrfDeductionUsed,
  };
}

export function calculateDecimoTerceiro(input: DecimoTerceiroInput): DecimoTerceiroResult {
  const table = TAX_TABLES_BY_YEAR[input.referenceYear];
  const salary = round2(Math.max(0, input.salary));
  const averageExtras = round2(Math.max(0, input.averageExtras));
  const monthsWorked = Math.min(12, Math.max(1, Math.floor(input.monthsWorked)));

  const monthlyRemuneration = round2(salary + averageExtras);
  const grossThirteenth = round2((monthlyRemuneration * monthsWorked) / 12);
  const standardFirstInstallment = round2(grossThirteenth / 2);

  const firstInstallmentWasCustom =
    input.firstInstallmentAlreadyPaid && input.firstInstallmentPaidAmount !== undefined;
  const firstInstallment = firstInstallmentWasCustom
    ? round2(Math.max(0, input.firstInstallmentPaidAmount!))
    : standardFirstInstallment;
  const firstInstallmentPaid = input.firstInstallmentAlreadyPaid ? firstInstallment : 0;

  const inssRes = calcInssByTable(grossThirteenth, table.inss);
  const irrfRes = calcIrrfByTable(grossThirteenth, inssRes.inss, input.dependents, table.irrf);

  const deductionsTotal = round2(inssRes.inss + irrfRes.irrf);
  const netTotal = round2(Math.max(0, grossThirteenth - deductionsTotal));
  const rawSecond = round2(netTotal - firstInstallment);
  const firstInstallmentExceededNet = rawSecond < 0;
  const secondInstallment = round2(Math.max(0, rawSecond));
  // Se a 1ª parcela já foi paga, resta receber apenas a 2ª parcela (sem descontar a 1ª novamente).
  const remainingToReceive = input.firstInstallmentAlreadyPaid ? secondInstallment : netTotal;

  return {
    referenceYear: input.referenceYear,
    inssReference: table.inss.reference,
    inssCeiling: table.inss.ceiling,
    irrfReference: table.irrf.reference,
    salary,
    averageExtras,
    monthlyRemuneration,
    monthsWorked,
    grossThirteenth,
    standardFirstInstallment,
    firstInstallment,
    firstInstallmentAlreadyPaid: input.firstInstallmentAlreadyPaid,
    firstInstallmentWasCustom,
    firstInstallmentPaid,
    secondInstallment,
    firstInstallmentExceededNet,
    inss: inssRes.inss,
    inssBase: inssRes.inssBase,
    inssHitCeiling: inssRes.inssHitCeiling,
    inssEffectiveRate: inssRes.inssEffectiveRate,
    inssSlices: inssRes.slices,
    ...irrfRes,
    deductionsTotal,
    netTotal,
    remainingToReceive,
  };
}