import { describe, expect, it } from "vitest";
import { savingsGoal, type SavingsGoalInput } from "@/lib/metaEconomia";

const base: SavingsGoalInput = { goal: 12000, initial: 0, months: 12, ratePct: 0, timing: "final" };

describe("meta de economia", () => {
  it("divide o saldo restante pelo prazo com taxa zero", () => {
    expect(savingsGoal(base)).toMatchObject({ remaining: 12000, monthlyDeposit: 1000, contributions: 12000, earnings: 0, balance: 12000 });
  });
  it("desconta o saldo inicial com taxa zero", () => {
    expect(savingsGoal({ ...base, initial: 2400 })).toMatchObject({ remaining: 9600, monthlyDeposit: 800, contributions: 9600, balance: 12000 });
  });
  it("taxa zero produz o mesmo resultado em ambos os momentos", () => {
    expect(savingsGoal({ ...base, timing: "inicio" }).rows).toEqual(savingsGoal(base).rows);
  });
  it("calcula aportes no fim do mês com saldo inicial e juros compostos", () => {
    const r = savingsGoal({ ...base, goal: 1210, initial: 100, months: 2, ratePct: 10 });
    expect(r.monthlyDeposit).toBeCloseTo((1210 - 121) / 2.1, 10);
    expect(r.rows[0]?.interest).toBe(10);
    expect(r.rows[1]?.balance).toBeCloseTo(1210, 10);
    expect(r.balance).toBeCloseTo(r.initial + r.contributions + r.earnings, 10);
  });
  it("aportes no início rendem já no primeiro mês e exigem menos dinheiro", () => {
    const end = savingsGoal({ ...base, goal: 1210, initial: 100, months: 2, ratePct: 10 });
    const start = savingsGoal({ ...base, goal: 1210, initial: 100, months: 2, ratePct: 10, timing: "inicio" });
    expect(start.monthlyDeposit).toBeCloseTo(end.monthlyDeposit / 1.1, 10);
    expect(start.rows[0]?.interest).toBeCloseTo((100 + start.monthlyDeposit) * 0.1, 10);
    expect(start.balance).toBeCloseTo(1210, 10);
  });
  it("saldo inicial com rendimento suficiente dispensa novos aportes", () => {
    expect(savingsGoal({ ...base, goal: 1100, initial: 1000, months: 2, ratePct: 10 })).toMatchObject({ monthlyDeposit: 0, balance: 1210, initialSuffices: true });
  });
  it("meta já atingida não gera aporte negativo", () => {
    expect(savingsGoal({ ...base, initial: 12000 })).toMatchObject({ monthlyDeposit: 0, alreadyReached: true, balance: 12000 });
  });
  it("evita perda de precisão com taxa muito pequena", () => {
    const r = savingsGoal({ ...base, ratePct: 1e-12 });
    expect(r.monthlyDeposit).toBeCloseTo(1000, 8);
    expect(r.balance).toBeCloseTo(12000, 8);
  });
  it("mantém frações de centavo internas para atingir a meta", () => {
    const r = savingsGoal({ ...base, goal: 100, months: 3 });
    expect(r.monthlyDeposit).toBe(100 / 3);
    expect(r.balance).toBeCloseTo(100, 10);
  });
  it.each(["goal", "initial", "months", "ratePct"] as const)("rejeita %s negativo", (key) => {
    expect(() => savingsGoal({ ...base, [key]: -1 })).toThrow(RangeError);
  });
  it("rejeita meta zero", () => expect(() => savingsGoal({ ...base, goal: 0 })).toThrow(RangeError));
  it("rejeita saldo inicial maior que a meta", () => expect(() => savingsGoal({ ...base, initial: 12001 })).toThrow(/mais que o valor/));
  it("rejeita prazo zero", () => expect(() => savingsGoal({ ...base, months: 0 })).toThrow(RangeError));
  it("rejeita meses fracionários", () => expect(() => savingsGoal({ ...base, months: 1.5 })).toThrow(RangeError));
  it("protege o navegador de cronogramas excessivos", () => expect(() => savingsGoal({ ...base, months: 10001 })).toThrow(RangeError));
  it.each(["goal", "initial", "months", "ratePct"] as const)("rejeita %s não finito", (key) => {
    expect(() => savingsGoal({ ...base, [key]: NaN })).toThrow(RangeError);
    expect(() => savingsGoal({ ...base, [key]: Infinity })).toThrow(RangeError);
  });
  it("rejeita overflow em vez de gerar resultados inválidos", () => expect(() => savingsGoal({ ...base, ratePct: 1e300 })).toThrow(RangeError));
  it("reconcilia todas as linhas para início e final", () => {
    for (const timing of ["inicio", "final"] as const) {
      const r = savingsGoal({ ...base, initial: 1000, ratePct: 1, timing });
      expect(r.rows).toHaveLength(12);
      for (const row of r.rows) {
        expect(row.balance).toBeCloseTo(row.opening + row.deposit + row.interest, 10);
        expect(row.balance).toBeCloseTo(row.invested + row.earnings, 8);
      }
      expect(r.balance).toBeCloseTo(12000, 8);
    }
  });
});