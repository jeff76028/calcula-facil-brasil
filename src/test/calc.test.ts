import { describe, expect, it } from "vitest";
import { parseNumber, percentage, percentChange, ruleOfThree, discountFromPercent, percentFromFinal, average, compoundInterest, recurringInvestment, annualToMonthlyRate } from "@/lib/calc";

const v = (s: string) => {
  const r = parseNumber(s);
  return r.ok ? r.value : null;
};

describe("parseNumber", () => {
  it("accepts comma and dot decimals", () => {
    expect(v("12,5")).toBe(12.5);
    expect(v("12.5")).toBe(12.5);
    expect(v("1.234,56")).toBe(1234.56);
    expect(v("1,234.56")).toBe(1234.56);
    expect(v("1.000.000")).toBe(1000000);
  });
  it("rejects empty and invalid", () => {
    expect(v("")).toBeNull();
    expect(v("abc")).toBeNull();
    expect(v("1,2,3")).toBeNull();
    expect(v("12a")).toBeNull();
  });
});

describe("calculators", () => {
  it("percentage of 200 at 15%", () => {
    expect(percentage(200, 15)).toEqual({ part: 30, increased: 230, decreased: 170 });
  });
  it("percent change", () => {
    expect(percentChange(200, 230)).toEqual({ diff: 30, pct: 15 });
    expect(percentChange(200, 170)).toEqual({ diff: -30, pct: -15 });
    expect(percentChange(0, 50)).toBeNull();
  });
  it("rule of three finds each unknown", () => {
    expect(ruleOfThree({ a: 2, b: 10, c: 5 })).toEqual({ ok: true, key: "d", value: 25 });
    expect(ruleOfThree({ b: 10, c: 5, d: 25 })).toEqual({ ok: true, key: "a", value: 2 });
    expect(ruleOfThree({ a: 0, b: 10, c: 5 }).ok).toBe(false);
    expect(ruleOfThree({ a: 2, b: 20, c: 5 })).toMatchObject({ value: 50 });
    expect(ruleOfThree({ a: 4, b: 12, c: 6 })).toMatchObject({ value: 18 });
    expect(ruleOfThree({ a: 10, b: 100, c: 3 })).toMatchObject({ value: 30 });
    expect(ruleOfThree({ a: 1, b: 2 }).ok).toBe(false);
  });
  it("discount both ways", () => {
    expect(discountFromPercent(100, 20)).toEqual({ saved: 20, final: 80 });
    expect(percentFromFinal(200, 150)).toEqual({ saved: 50, pct: 25 });
    expect(percentFromFinal(0, 10)).toBeNull();
  });
  it("average", () => {
    expect(average([7, 8, 9])).toEqual({ sum: 24, count: 3, mean: 8 });
  });
});

describe("average (casos obrigatórios)", () => {
  it("7, 8 e 9 = 8", () => expect(average([7, 8, 9]).mean).toBe(8));
  it("10, 5 e 7,5 = 7,5", () => expect(average([10, 5, 7.5]).mean).toBe(7.5));
  it("2, 4, 6 e 8 = 5", () => expect(average([2, 4, 6, 8]).mean).toBe(5));
  it("-2, 2 e 4 ≈ 1,3333", () => expect(average([-2, 2, 4]).mean).toBeCloseTo(4 / 3));
});

describe("compoundInterest", () => {
  it("1000 a 10% por 2 = 1210", () => expect(compoundInterest(1000, 10, 2).amount).toBeCloseTo(1210, 6));
  it("2000 a 5% por 3 = 2315,25", () => expect(compoundInterest(2000, 5, 3).amount).toBeCloseTo(2315.25, 6));
  it("taxa zero mantém 1000", () => { const r = compoundInterest(1000, 0, 12); expect(r.amount).toBe(1000); expect(r.interest).toBe(0); });
});

describe("recurringInvestment (aportes no fim do mês)", () => {
  it("1000 + 300/mês a 1% por 12 meses", () => {
    const r = recurringInvestment(1000, 300, 0.01, 12);
    expect(r.invested).toBe(4600);
    expect(r.amount).toBeCloseTo(4931.58, 2);
    expect(r.interest).toBeCloseTo(331.58, 2);
  });
  it("taxa zero: C + PMT × n", () => expect(recurringInvestment(1000, 300, 0, 12).amount).toBe(4600));
  it("capital zero", () => expect(recurringInvestment(0, 100, 0.01, 2).amount).toBeCloseTo(201, 6));
  it("12% ao ano equivale a ~0,9489% ao mês", () => expect(annualToMonthlyRate(0.12)).toBeCloseTo(0.0094888, 6));
});

import { roomsArea } from "@/lib/calc";
describe("roomsArea", () => {
  it("4 × 3 = 12 m²", () => expect(roomsArea([{ length: 4, width: 3 }]).total).toBe(12));
  it("5,5 × 2 = 11 m²", () => expect(roomsArea([{ length: 5.5, width: 2 }]).total).toBe(11));
  it("soma vários ambientes", () => {
    const r = roomsArea([{ length: 4, width: 3 }, { length: 5.5, width: 2 }]);
    expect(r.areas).toEqual([12, 11]); expect(r.total).toBe(23); expect(r.count).toBe(2);
  });
});

import { tilesNeeded } from "@/lib/calc";
describe("tilesNeeded", () => {
  it("4×3 m, 60×60 cm, 10% → 37 peças", () => {
    const r = tilesNeeded(4, 3, 60, 60, 10);
    expect(r.roomArea).toBe(12);
    expect(r.tileArea).toBeCloseTo(0.36);
    expect(r.totalArea).toBeCloseTo(13.2);
    expect(r.pieces).toBe(37);
  });
  it("divisão exata não arredonda a mais: 3×3 m, 50×50 cm, 0% → 36", () => {
    expect(tilesNeeded(3, 3, 50, 50, 0).pieces).toBe(36);
  });
  it("5% e 15%", () => {
    expect(tilesNeeded(4, 3, 60, 60, 5).pieces).toBe(35);
    expect(tilesNeeded(4, 3, 60, 60, 15).pieces).toBe(39);
  });
});

import { paintNeeded } from "@/lib/calc";
describe("paintNeeded", () => {
  it("4 paredes de 4 m × 2,5 m, sem descontos, 2 demãos, 10 m²/L → 40 m² e 8 L", () => {
    const r = paintNeeded(4, 2.5, 4, 0, 2, 10);
    expect(r.wallArea).toBe(40);
    expect(r.openingsArea).toBe(0);
    expect(r.paintArea).toBe(40);
    expect(r.liters).toBe(8);
    expect(r.roundedLiters).toBe(8);
  });
  it("desconto de portas e janelas com arredondamento para cima", () => {
    const r = paintNeeded(4, 2.5, 4, 3.5, 2, 10);
    expect(r.wallArea).toBe(40);
    expect(r.paintArea).toBeCloseTo(36.5);
    expect(r.liters).toBeCloseTo(7.3);
    expect(r.roundedLiters).toBe(8);
  });
  it("3 demãos com rendimento personalizado", () => {
    const r = paintNeeded(5, 2.8, 2, 2, 3, 12);
    expect(r.wallArea).toBe(28);
    expect(r.paintArea).toBe(26);
    expect(r.liters).toBeCloseTo(6.5);
    expect(r.roundedLiters).toBe(7);
  });
});
