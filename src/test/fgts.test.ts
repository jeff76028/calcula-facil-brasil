import { describe, expect, it } from "vitest";
import { calculateFgts, monthsBetweenDates } from "@/lib/fgts";

describe("monthsBetweenDates", () => {
  it("calcula exatamente 12 e 24 meses para períodos de 1 e 2 anos", () => {
    expect(monthsBetweenDates("2025-01-01", "2025-12-31")).toBe(12);
    expect(monthsBetweenDates("2024-01-01", "2025-12-31")).toBe(24);
    expect(monthsBetweenDates("2025-03-10", "2026-03-09")).toBe(12);
  });
  it("retorna null se data final for anterior à inicial", () => {
    expect(monthsBetweenDates("2026-06-01", "2026-01-01")).toBeNull();
  });
});

describe("calculateFgts", () => {
  it("12 meses, salário R$ 3.000, 8%, com 13º e rendimento 3% a.a.", () => {
    const r = calculateFgts({
      salary: 3000,
      months: 12,
      depositRatePct: 8,
      include13th: true,
      initialBalance: 0,
      annualReturnPct: 3,
    });
    expect(r.monthlyDeposit).toBe(240);
    expect(r.salaryDepositsTotal).toBe(2880);
    expect(r.thirteenthDepositsTotal).toBe(240);
    expect(r.totalDeposits).toBe(3120);
    expect(r.estimatedEarnings).toBeCloseTo(39.39, 2);
    expect(r.finalBalance).toBeCloseTo(3159.39, 2);
    expect(r.series).toHaveLength(13);
  });

  it("24 meses, salário R$ 3.000, 8%, com 13º e rendimento 3% a.a.", () => {
    const r = calculateFgts({
      salary: 3000,
      months: 24,
      depositRatePct: 8,
      include13th: true,
      initialBalance: 0,
      annualReturnPct: 3,
    });
    expect(r.monthlyDeposit).toBe(240);
    expect(r.salaryDepositsTotal).toBe(5760);
    expect(r.thirteenthDepositsTotal).toBe(480);
    expect(r.totalDeposits).toBe(6240);
    expect(r.estimatedEarnings).toBeCloseTo(173.56, 2);
    expect(r.finalBalance).toBeCloseTo(6413.56, 2);
  });

  it("sem 13º e taxa zero acumula exatamente meses × depósito + saldo inicial", () => {
    const r = calculateFgts({
      salary: 2500,
      months: 12,
      depositRatePct: 8,
      include13th: false,
      initialBalance: 1000,
      annualReturnPct: 0,
    });
    expect(r.monthlyDeposit).toBe(200);
    expect(r.thirteenthDepositsTotal).toBe(0);
    expect(r.totalDeposits).toBe(2400);
    expect(r.estimatedEarnings).toBe(0);
    expect(r.finalBalance).toBe(3400);
  });

  it("aceita percentual alternativo (ex.: 2% Jovem Aprendiz)", () => {
    const r = calculateFgts({
      salary: 1500,
      months: 12,
      depositRatePct: 2,
      include13th: false,
      initialBalance: 0,
      annualReturnPct: 0,
    });
    expect(r.monthlyDeposit).toBe(30);
    expect(r.finalBalance).toBe(360);
  });
});