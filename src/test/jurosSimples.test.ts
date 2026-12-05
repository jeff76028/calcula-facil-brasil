import { describe, expect, it } from "vitest";
import { convertSimpleInterestPeriod, simpleInterest, type TimeUnit } from "@/lib/jurosSimples";
import { parseNumber } from "@/lib/calc";

const base = { capital: 1000, ratePct: 2, period: 5, rateUnit: "meses" as const, periodUnit: "meses" as const };

describe("juros simples", () => {
  it("R$ 1.000, 2% ao mês, 5 meses: juros 100, montante 1100, crescimento 10%", () => {
    expect(simpleInterest(base)).toMatchObject({ interest: 100, amount: 1100, growthPct: 10, convertedPeriod: 5 });
  });
  it("calcula sempre sobre o capital inicial, sem capitalizar os juros", () => {
    expect(simpleInterest({ ...base, period: 10 }).interest).toBe(200);
  });
  it("taxa zero mantém o capital", () => {
    expect(simpleInterest({ ...base, ratePct: 0 })).toMatchObject({ interest: 0, amount: 1000, growthPct: 0 });
  });
  it("rejeita capital zero", () => expect(() => simpleInterest({ ...base, capital: 0 })).toThrow(RangeError));
  it("rejeita capital negativo", () => expect(() => simpleInterest({ ...base, capital: -1 })).toThrow(RangeError));
  it("rejeita taxa negativa", () => expect(() => simpleInterest({ ...base, ratePct: -1 })).toThrow(RangeError));
  it("rejeita prazo zero", () => expect(() => simpleInterest({ ...base, period: 0 })).toThrow(RangeError));
  it("rejeita prazo negativo", () => expect(() => simpleInterest({ ...base, period: -1 })).toThrow(RangeError));
  it("rejeita valores não finitos", () => {
    for (const key of ["capital", "ratePct", "period"] as const) {
      expect(() => simpleInterest({ ...base, [key]: NaN })).toThrow(RangeError);
      expect(() => simpleInterest({ ...base, [key]: Infinity })).toThrow(RangeError);
    }
  });
  it("rejeita resultado fora da capacidade numérica", () => {
    expect(() => simpleInterest({ ...base, capital: Number.MAX_VALUE, ratePct: 100 })).toThrow(RangeError);
  });
  it("aceita decimais com vírgula ou ponto", () => {
    for (const raw of ["2,5", "2.5"]) {
      const rate = parseNumber(raw);
      expect(rate.ok).toBe(true);
      if (!rate.ok) throw new Error(rate.error);
      expect(simpleInterest({ ...base, ratePct: rate.value, period: 1.5 }).interest).toBeCloseTo(37.5, 10);
    }
  });
  it("rejeita entradas vazias ou inválidas", () => {
    for (const raw of ["", "abc", "1,2,3"]) expect(parseNumber(raw).ok).toBe(false);
  });
});

describe("conversões comerciais de prazo", () => {
  const cases: [TimeUnit, TimeUnit, number, number][] = [
    ["dias", "dias", 5, 5],
    ["meses", "meses", 5, 5],
    ["anos", "anos", 5, 5],
    ["anos", "meses", 1, 12],
    ["dias", "meses", 15, 0.5],
    ["meses", "anos", 6, 0.5],
    ["dias", "anos", 90, 0.25],
    ["meses", "dias", 2, 60],
    ["anos", "dias", 1, 360],
  ];
  it.each(cases)("%s para %s: %s vira %s", (from, to, period, expected) => {
    expect(convertSimpleInterestPeriod(period, from, to)).toBeCloseTo(expected, 12);
    expect(simpleInterest({ ...base, period, periodUnit: from, rateUnit: to }).interest).toBeCloseTo(1000 * 0.02 * expected, 10);
  });
  it("preserva frações sem arredondamento intermediário: 1 dia com taxa mensal de 3%", () => {
    expect(simpleInterest({ ...base, ratePct: 3, period: 1, periodUnit: "dias" }).interest).toBeCloseTo(1, 12);
  });
  it("12% ao ano durante 6 meses gera juros de 60 reais", () => {
    expect(simpleInterest({ ...base, ratePct: 12, period: 6, rateUnit: "anos" }).amount).toBe(1060);
  });
});