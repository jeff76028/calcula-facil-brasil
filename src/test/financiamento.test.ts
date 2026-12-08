import { describe, expect, it } from "vitest";
import { monthlyRate, simulateFinancing, validateFinancing } from "@/lib/financiamento";

const base = { assetValue: 100000, downPayment: 0, ratePct: 1, ratePeriod: "mensal" as const, months: 12 };

describe("financiamento", () => {
  it("Tabela Price: R$ 100.000, 1% a.m., 12 meses", () => {
    const { price } = simulateFinancing(base);
    expect(price.firstPayment).toBeCloseTo(8884.88, 2);
    expect(price.lastPayment).toBeCloseTo(8884.88, 2);
    expect(price.totalPaid).toBeCloseTo(106618.55, 1);
    expect(price.totalInterest).toBeCloseTo(6618.55, 1);
    expect(price.rows.at(-1)?.balance).toBe(0);
  });
  it("SAC: R$ 100.000, 1% a.m., 12 meses", () => {
    const { sac } = simulateFinancing(base);
    expect(sac.firstPayment).toBeCloseTo(9333.33, 2);
    expect(sac.lastPayment).toBeCloseTo(8416.67, 2);
    expect(sac.totalPaid).toBeCloseTo(106500, 2);
    expect(sac.totalInterest).toBeCloseTo(6500, 2);
  });
  it("valor financiado desconta a entrada", () => {
    expect(simulateFinancing({ ...base, assetValue: 150000, downPayment: 50000 }).financed).toBe(100000);
  });
  it("taxa anual efetiva vira mensal equivalente, não dividida por 12", () => {
    expect(monthlyRate(12, "anual")).toBeCloseTo(Math.pow(1.12, 1 / 12) - 1, 12);
    expect(monthlyRate(12, "anual")).not.toBeCloseTo(0.01, 4);
  });
  it("valida entradas", () => {
    expect(validateFinancing({ ...base, assetValue: 0 })).toHaveLength(1);
    expect(validateFinancing({ ...base, downPayment: 100000 })).toHaveLength(1);
    expect(validateFinancing({ ...base, ratePct: 0 })).toHaveLength(1);
    expect(validateFinancing({ ...base, months: 601 })).toHaveLength(1);
    expect(validateFinancing({ ...base, months: 0 })).toHaveLength(1);
    expect(validateFinancing(base)).toEqual([]);
  });
});
