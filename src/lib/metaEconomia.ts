export type DepositTiming = "inicio" | "final";
export type SavingsTermUnit = "meses" | "anos";
export type SavingsRateUnit = "mensal" | "anual";

/** Normalize independent units for monthly deposits using an effective annual rate. */
export function normalizeSavingsUnits(term: number, termUnit: SavingsTermUnit, ratePct: number, rateUnit: SavingsRateUnit) {
  if (!Number.isSafeInteger(term) || term <= 0) throw new RangeError(`O prazo deve ser um número inteiro de ${termUnit} maior que zero.`);
  if (!Number.isFinite(ratePct) || ratePct < 0) throw new RangeError("A rentabilidade deve ser igual ou maior que zero.");
  return {
    months: term * (termUnit === "anos" ? 12 : 1),
    ratePct: rateUnit === "anual" ? Math.expm1(Math.log1p(ratePct / 100) / 12) * 100 : ratePct,
  };
}

export interface SavingsGoalInput {
  goal: number;
  initial: number;
  months: number;
  ratePct: number;
  timing: DepositTiming;
}

export interface SavingsGoalMonth {
  month: number;
  opening: number;
  deposit: number;
  interest: number;
  balance: number;
  invested: number;
  earnings: number;
}

/** Solve the future-value annuity, then simulate deposits with no intermediate rounding. */
export function savingsGoal(input: SavingsGoalInput) {
  const { goal, initial, months, ratePct, timing } = input;
  if (!Number.isFinite(goal) || goal <= 0) throw new RangeError("O valor da meta deve ser maior que zero.");
  if (!Number.isFinite(initial) || initial < 0) throw new RangeError("O valor já guardado deve ser igual ou maior que zero.");
  if (initial > goal) throw new RangeError("Você já possui mais que o valor da meta! Informe uma meta maior ou ajuste o valor guardado.");
  if (!Number.isSafeInteger(months) || months <= 0) throw new RangeError("O prazo deve ser um número inteiro de meses maior que zero.");
  // Bound generated rows, not a financial assumption, to protect the browser.
  if (months > 10000) throw new RangeError("O prazo é muito grande para gerar a evolução mensal. Use até 10.000 meses.");
  if (!Number.isFinite(ratePct) || ratePct < 0) throw new RangeError("A rentabilidade deve ser igual ou maior que zero.");
  if (timing !== "inicio" && timing !== "final") throw new RangeError("Escolha o início ou o final do mês para os depósitos.");
  const rate = ratePct / 100;
  const growthMinusOne = Math.expm1(months * Math.log1p(rate));
  const growth = 1 + growthMinusOne;
  const futureInitial = initial * growth;
  const factor = rate === 0 ? months : (growthMinusOne / rate) * (timing === "inicio" ? 1 + rate : 1);
  if (![growth, futureInitial, factor].every(Number.isFinite) || factor <= 0) {
    throw new RangeError("A combinação de valores gera um resultado muito grande. Reduza a taxa ou o prazo.");
  }
  const monthlyDeposit = Math.max(0, (goal - futureInitial) / factor);
  const rows: SavingsGoalMonth[] = [];
  let balance = initial;
  let earnings = 0;
  for (let month = 1; month <= months; month++) {
    const opening = balance;
    const interest = (opening + (timing === "inicio" ? monthlyDeposit : 0)) * rate;
    balance = opening + monthlyDeposit + interest;
    earnings += interest;
    rows.push({ month, opening, deposit: monthlyDeposit, interest, balance, invested: initial + monthlyDeposit * month, earnings });
  }
  if (![monthlyDeposit, balance, earnings].every(Number.isFinite)) throw new RangeError("Não foi possível calcular com esses valores. Reduza a taxa ou o prazo.");
  return {
    ...input, remaining: goal - initial, monthlyDeposit,
    contributions: monthlyDeposit * months, earnings, balance, rows,
    alreadyReached: initial === goal,
    initialSuffices: futureInitial >= goal,
  };
}

export type SavingsGoalResult = ReturnType<typeof savingsGoal>;