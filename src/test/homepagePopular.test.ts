import { describe, expect, it } from "vitest";
import { homepagePopularTools } from "../data/tools";

describe("homepage editorial highlights", () => {
  it("prioritizes the approved labor calculators before general tools", () => {
    expect(homepagePopularTools().map((tool) => tool.slug)).toEqual([
      "calculadora-de-salario-liquido",
      "rescisao-trabalhista",
      "calculadora-de-ferias",
      "calculadora-de-decimo-terceiro",
      "calculadora-de-fgts",
      "calculadora-de-porcentagem",
      "regra-de-tres",
      "calculadora-de-juros-compostos",
    ]);
  });
});