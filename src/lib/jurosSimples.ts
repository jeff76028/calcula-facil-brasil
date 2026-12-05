/** Juros simples com convenção comercial: mês de 30 dias e ano de 360 dias. */
export type TimeUnit = "dias" | "meses" | "anos";

const DAYS_PER_UNIT: Record<TimeUnit, number> = { dias: 1, meses: 30, anos: 360 };

export function convertSimpleInterestPeriod(period: number, periodUnit: TimeUnit, rateUnit: TimeUnit) {
  return period * (DAYS_PER_UNIT[periodUnit] / DAYS_PER_UNIT[rateUnit]);
}

export interface SimpleInterestInput {
  capital: number;
  ratePct: number;
  period: number;
  rateUnit: TimeUnit;
  periodUnit: TimeUnit;
}

export function validateSimpleInterest({ capital, ratePct, period }: SimpleInterestInput): string[] {
  const errors: string[] = [];
  if (!Number.isFinite(capital) || capital <= 0) errors.push("O capital inicial deve ser um número maior que zero.");
  if (!Number.isFinite(ratePct) || ratePct < 0) errors.push("A taxa de juros deve ser um número igual ou maior que zero.");
  if (!Number.isFinite(period) || period <= 0) errors.push("O período deve ser um número maior que zero.");
  return errors;
}

export function simpleInterest(input: SimpleInterestInput) {
  const errors = validateSimpleInterest(input);
  if (errors.length) throw new RangeError(errors.join(" "));
  const convertedPeriod = convertSimpleInterestPeriod(input.period, input.periodUnit, input.rateUnit);
  const rateDecimal = input.ratePct / 100;
  const growthPct = input.ratePct * convertedPeriod;
  const interest = input.capital * (rateDecimal * convertedPeriod);
  const amount = input.capital + interest;
  if (![convertedPeriod, growthPct, interest, amount].every(Number.isFinite)) {
    throw new RangeError("Os valores informados geram um resultado muito grande. Reduza o capital, a taxa ou o período.");
  }
  return { ...input, convertedPeriod, rateDecimal, growthPct, interest, amount };
}