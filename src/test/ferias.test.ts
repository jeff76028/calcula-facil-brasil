import { describe, expect, it } from "vitest";
import { calculateFerias, validateVacationDays } from "@/lib/ferias";

describe("validateVacationDays", () => {
  it("aceita combinações válidas pela CLT", () => {
    expect(validateVacationDays(30, 0)).toBeNull();
    expect(validateVacationDays(20, 10)).toBeNull();
    expect(validateVacationDays(15, 0)).toBeNull();
    expect(validateVacationDays(20, 5)).toBeNull();
  });
  it("rejeita soma acima de 30 dias e venda acima de 1/3", () => {
    expect(validateVacationDays(30, 10)).not.toBeNull();
    expect(validateVacationDays(25, 10)).not.toBeNull();
    expect(validateVacationDays(15, 10)).not.toBeNull();
  });
});

describe("calculateFerias", () => {
  it("férias integrais (30 dias, sem venda) — salário R$ 3.000", () => {
    const r = calculateFerias({ salary: 3000, vacationDays: 30, soldDays: 0, dependents: 0, averageExtras: 0 });
    expect(r.vacationPay).toBe(3000);
    expect(r.vacationThird).toBe(1000);
    expect(r.abonoPay).toBe(0);
    expect(r.abonoThird).toBe(0);
    expect(r.grossTotal).toBe(4000);
    expect(r.inss).toBeCloseTo(368.6, 2);
    expect(r.irrf).toBe(0); // base tributável R$ 4.000 <= R$ 5.000 (isenção 2026)
    expect(r.netTotal).toBeCloseTo(3631.4, 2);
  });

  it("férias com venda de 10 dias (20 + 10) — abono e 1/3 do abono isentos de INSS e IRRF", () => {
    const r = calculateFerias({ salary: 3000, vacationDays: 20, soldDays: 10, dependents: 0, averageExtras: 0 });
    expect(r.vacationPay).toBe(2000);
    expect(r.vacationThird).toBeCloseTo(666.67, 2);
    expect(r.abonoPay).toBe(1000);
    expect(r.abonoThird).toBeCloseTo(333.33, 2);
    expect(r.grossTotal).toBe(4000);
    expect(r.taxableGross).toBeCloseTo(2666.67, 2); // abono fora da base
    expect(r.inss).toBeCloseTo(215.69, 2);
    expect(r.irrf).toBe(0);
    expect(r.netTotal).toBeCloseTo(3784.31, 2);
  });

  it("férias de 15 dias sem venda com médias de horas extras/adicionais", () => {
    const r = calculateFerias({ salary: 3000, vacationDays: 15, soldDays: 0, dependents: 0, averageExtras: 600 });
    expect(r.baseRemuneration).toBe(3600);
    expect(r.vacationPay).toBe(1800);
    expect(r.vacationThird).toBe(600);
    expect(r.grossTotal).toBe(2400);
    expect(r.inss).toBeCloseTo(191.69, 2);
    expect(r.netTotal).toBeCloseTo(2208.31, 2);
  });

  it("aplica IRRF 2026 e dedução de R$ 189,59 por dependente acima de R$ 7.350", () => {
    const r0 = calculateFerias({ salary: 6000, vacationDays: 30, soldDays: 0, dependents: 0, averageExtras: 0 });
    const r2 = calculateFerias({ salary: 6000, vacationDays: 30, soldDays: 0, dependents: 2, averageExtras: 0 });
    expect(r0.inss).toBeCloseTo(921.51, 2);
    expect(r0.irrf).toBeCloseTo(1037.85, 2);
    expect(r2.irrf).toBeCloseTo(933.58, 2);
    expect(r2.netTotal).toBeGreaterThan(r0.netTotal);
  });
});