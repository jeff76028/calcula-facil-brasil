/** Simulação estimada de acúmulo de FGTS mês a mês. Tudo no navegador. */
import { parseYMD } from "./rescisao";

export interface FgtsInput {
  salary: number;
  months: number; // inteiro >= 1
  startMonth?: number; // 1..12 (usado para posicionar dezembro do 13º)
  depositRatePct: number; // padrão 8%
  include13th: boolean;
  initialBalance: number; // >= 0
  annualReturnPct: number; // >= 0 (editável)
}

export interface FgtsPoint {
  month: number;
  principal: number; // saldo inicial + depósitos acumulados
  total: number; // saldo total com rendimentos
}

export interface FgtsResult {
  months: number;
  monthlyDeposit: number;
  salaryDepositsTotal: number;
  thirteenthDepositsTotal: number;
  totalDeposits: number;
  initialBalance: number;
  estimatedEarnings: number;
  finalBalance: number;
  depositRatePct: number;
  annualReturnPct: number;
  monthlyReturnPct: number;
  series: FgtsPoint[];
}

const round2 = (n: number) => Math.round((n + 1e-10) * 100) / 100;
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();

/** Calcula a quantidade estimada de meses trabalhados entre duas datas ISO (YYYY-MM-DD). */
export function monthsBetweenDates(startIso: string, endIso: string): number | null {
  const s = parseYMD(startIso);
  const e = parseYMD(endIso);
  if (!s || !e) return null;
  const sUtc = Date.UTC(s.y, s.m - 1, s.d);
  const eUtc = Date.UTC(e.y, e.m - 1, e.d);
  if (eUtc < sUtc) return null;

  const addM = (mCount: number) => {
    const tot = s.y * 12 + (s.m - 1) + mCount;
    const y = Math.floor(tot / 12);
    const mo = (tot % 12) + 1;
    return Date.UTC(y, mo - 1, Math.min(s.d, daysInMonth(y, mo)));
  };

  let full = 0;
  while (addM(full + 1) <= eUtc) full++;
  const remDays = Math.round((eUtc - addM(full)) / 86_400_000) + 1;
  return Math.max(1, full + (remDays >= 15 ? 1 : 0));
}

/**
 * Simula o saldo do FGTS aplicando o rendimento mensal equivalente sobre o saldo acumulado
 * a cada mês, somando os depósitos mensais e os depósitos do 13º salário ao longo do tempo.
 */
export function calculateFgts(input: FgtsInput): FgtsResult {
  const { salary, months, depositRatePct, include13th, initialBalance, annualReturnPct } = input;
  const startMonth = input.startMonth ?? 1;
  const monthlyRate = annualReturnPct === 0 ? 0 : Math.pow(1 + annualReturnPct / 100, 1 / 12) - 1;
  const monthlyDeposit = salary * (depositRatePct / 100);

  let balance = initialBalance;
  let salaryDepositsTotal = 0;
  let thirteenthDepositsTotal = 0;
  let monthsInCurrentYear = 0;

  const series: FgtsPoint[] = [{ month: 0, principal: round2(initialBalance), total: round2(initialBalance) }];

  for (let k = 1; k <= months; k++) {
    // 1. Rendimento do mês sobre o saldo acumulado até o mês anterior
    balance += balance * monthlyRate;

    // 2. Depósito mensal do FGTS sobre o salário
    balance += monthlyDeposit;
    salaryDepositsTotal += monthlyDeposit;
    monthsInCurrentYear++;

    // 3. Depósito do FGTS sobre o 13º salário (em dezembro de cada ano e na fração do mês final)
    const calMonth = ((startMonth - 1 + (k - 1)) % 12) + 1;
    if (include13th && (calMonth === 12 || k === months)) {
      const dep13 = monthlyDeposit * (monthsInCurrentYear / 12);
      balance += dep13;
      thirteenthDepositsTotal += dep13;
      monthsInCurrentYear = 0;
    } else if (calMonth === 12) {
      monthsInCurrentYear = 0;
    }

    const principalNow = initialBalance + salaryDepositsTotal + thirteenthDepositsTotal;
    series.push({ month: k, principal: round2(principalNow), total: round2(balance) });
  }

  const roundedSalaryDeps = round2(salaryDepositsTotal);
  const rounded13Deps = round2(thirteenthDepositsTotal);
  const totalDeposits = round2(roundedSalaryDeps + rounded13Deps);
  const finalBalance = round2(balance);
  const estimatedEarnings = round2(Math.max(0, finalBalance - initialBalance - totalDeposits));

  return {
    months,
    monthlyDeposit: round2(monthlyDeposit),
    salaryDepositsTotal: roundedSalaryDeps,
    thirteenthDepositsTotal: rounded13Deps,
    totalDeposits,
    initialBalance: round2(initialBalance),
    estimatedEarnings,
    finalBalance,
    depositRatePct,
    annualReturnPct,
    monthlyReturnPct: monthlyRate * 100,
    series,
  };
}