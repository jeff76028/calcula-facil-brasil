/** Simulação de financiamento pelos sistemas Price e SAC, sem seguros, tarifas ou impostos. */
export type RatePeriod = "mensal" | "anual";
export type AmortizationSystem = "price" | "sac";
export interface FinancingInput {
  assetValue: number;
  downPayment: number;
  ratePct: number;
  ratePeriod: RatePeriod;
  months: number;
}
export interface Installment { number: number; payment: number; amortization: number; interest: number; balance: number }
export interface FinancingSchedule {
  system: AmortizationSystem;
  rows: Installment[];
  firstPayment: number;
  lastPayment: number;
  totalInterest: number;
  totalPaid: number;
}

export function monthlyRate(ratePct: number, ratePeriod: RatePeriod) {
  const r = ratePct / 100;
  return ratePeriod === "anual" ? Math.pow(1 + r, 1 / 12) - 1 : r;
}

export function validateFinancing({ assetValue, downPayment, ratePct, months }: FinancingInput): string[] {
  const e: string[] = [];
  if (!Number.isFinite(assetValue) || assetValue <= 0) e.push("O valor do bem deve ser maior que zero.");
  if (!Number.isFinite(downPayment) || downPayment < 0) e.push("A entrada deve ser igual ou maior que zero.");
  else if (Number.isFinite(assetValue) && assetValue > 0 && downPayment >= assetValue) e.push("A entrada deve ser menor que o valor do bem.");
  if (!Number.isFinite(ratePct) || ratePct <= 0) e.push("A taxa de juros deve ser maior que zero.");
  if (!Number.isInteger(months) || months < 1 || months > 600) e.push("O prazo deve ser um número inteiro de 1 a 600 meses.");
  return e;
}

function summarize(system: AmortizationSystem, rows: Installment[]): FinancingSchedule {
  return {
    system, rows,
    firstPayment: rows[0]?.payment ?? 0,
    lastPayment: rows[rows.length - 1]?.payment ?? 0,
    totalInterest: rows.reduce((s, r) => s + r.interest, 0),
    totalPaid: rows.reduce((s, r) => s + r.payment, 0),
  };
}

export function priceSchedule(pv: number, i: number, n: number): FinancingSchedule {
  const f = Math.pow(1 + i, n);
  const pmt = (pv * i * f) / (f - 1);
  const rows: Installment[] = [];
  let balance = pv;
  for (let k = 1; k <= n; k++) {
    const interest = balance * i;
    const amortization = pmt - interest;
    balance = k === n ? 0 : balance - amortization;
    rows.push({ number: k, payment: pmt, amortization, interest, balance: Math.max(balance, 0) });
  }
  return summarize("price", rows);
}

export function sacSchedule(pv: number, i: number, n: number): FinancingSchedule {
  const amortization = pv / n;
  const rows: Installment[] = [];
  let balance = pv;
  for (let k = 1; k <= n; k++) {
    const interest = balance * i;
    balance = k === n ? 0 : balance - amortization;
    rows.push({ number: k, payment: amortization + interest, amortization, interest, balance: Math.max(balance, 0) });
  }
  return summarize("sac", rows);
}

export function simulateFinancing(input: FinancingInput) {
  const errors = validateFinancing(input);
  if (errors.length) throw new RangeError(errors.join(" "));
  const financed = input.assetValue - input.downPayment;
  const i = monthlyRate(input.ratePct, input.ratePeriod);
  const price = priceSchedule(financed, i, input.months);
  const sac = sacSchedule(financed, i, input.months);
  if (![price.totalPaid, sac.totalPaid].every(Number.isFinite)) throw new RangeError("Os valores informados geram um resultado muito grande.");
  return { ...input, financed, monthlyRate: i, price, sac };
}
