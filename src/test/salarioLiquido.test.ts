import { describe, expect, it } from "vitest";
import { calculateSalarioLiquido, type SalarioLiquidoInput } from "@/lib/salarioLiquido";

const baseInput = (overrides: Partial<SalarioLiquidoInput>): SalarioLiquidoInput => ({
  salary: 3000,
  taxableExtras: 0,
  dependents: 0,
  valeTransporteMode: "nao",
  valeTransporteValue: 0,
  healthPlan: 0,
  alimony: 0,
  otherDeductions: 0,
  ...overrides,
});

describe("calculateSalarioLiquido (tabelas oficiais 2026)", () => {
  it("salário isento de IRRF na 1ª faixa (R$ 2.500,00)", () => {
    const r = calculateSalarioLiquido(baseInput({ salary: 2500 }));
    // INSS: 1621*7,5% (121,575) + 879*9% (79,11) = 200,69
    expect(r.inss).toBe(200.69);
    expect(r.inssSlices).toHaveLength(2);
    expect(r.usedSimplifiedDiscount).toBe(true);
    expect(r.irrfDeductionUsed).toBe(607.2);
    expect(r.irrf).toBe(0);
    expect(r.netSalary).toBe(2299.31);
    expect(r.discountPercentage).toBe(8.03);
  });

  it("salário R$ 4.000,00: isento de IRRF pela redução mensal 2026 (até R$ 5.000)", () => {
    const r = calculateSalarioLiquido(baseInput({ salary: 4000 }));
    // INSS: 121,575 + 115,3656 + 1097,16*12% (131,6592) = 368,60
    expect(r.inss).toBe(368.6);
    expect(r.usedSimplifiedDiscount).toBe(true);
    expect(r.irrfBase).toBe(3392.8);
    expect(r.irrfTaxBeforeReduction).toBe(114.76);
    expect(r.irrfReductionRule).toBe("isento_ate_5000");
    expect(r.irrf).toBe(0);
    expect(r.netSalary).toBe(3631.4);
  });

  it("salário R$ 6.000,00: faixa de redução gradual (R$ 5.000,01 a R$ 7.350,00) com deduções legais", () => {
    const r = calculateSalarioLiquido(baseInput({ salary: 6000 }));
    // INSS: 121,575 + 115,3656 + 174,1716 + 1645,73*14% (230,4022) = 641,51
    expect(r.inss).toBe(641.51);
    // INSS (641,51) > desconto simplificado (607,20) → usa deduções legais sem duplicidade
    expect(r.usedSimplifiedDiscount).toBe(false);
    expect(r.irrfDeductionUsed).toBe(641.51);
    expect(r.irrfBase).toBe(5358.49);
    expect(r.irrfTaxBeforeReduction).toBe(564.85);
    // Redução: 978,62 - 0,133145 * 6000 = 179,75
    expect(r.irrfReductionRule).toBe("reducao_gradual");
    expect(r.irrfMonthlyReduction).toBe(179.75);
    expect(r.irrf).toBe(385.1);
    expect(r.deductionsTotal).toBe(1026.61);
    expect(r.netSalary).toBe(4973.39);
  });

  it("salário R$ 10.000,00: atinge teto do INSS e alíquota máxima de 27,5% sem redução", () => {
    const r = calculateSalarioLiquido(baseInput({ salary: 10000 }));
    expect(r.inssHitCeiling).toBe(true);
    expect(r.inssBase).toBe(8475.55);
    expect(r.inss).toBe(988.09);
    expect(r.irrfReductionRule).toBe("nenhuma");
    expect(r.irrfBase).toBe(9011.91);
    expect(r.irrf).toBe(1569.55);
    expect(r.deductionsTotal).toBe(2557.64);
    expect(r.netSalary).toBe(7442.36);
    expect(r.discountPercentage).toBe(25.58);
  });

  it("evita duplicidade entre deduções legais e desconto simplificado quando dependentes + INSS superam R$ 607,20", () => {
    // Salário R$ 5.200: INSS = 529,51 (< 607,20). Com 1 dependente: 529,51 + 189,59 = 719,10 (> 607,20).
    const semDep = calculateSalarioLiquido(baseInput({ salary: 5200, dependents: 0 }));
    expect(semDep.usedSimplifiedDiscount).toBe(true);
    expect(semDep.irrfDeductionUsed).toBe(607.2);

    const comDep = calculateSalarioLiquido(baseInput({ salary: 5200, dependents: 1 }));
    expect(comDep.usedSimplifiedDiscount).toBe(false);
    expect(comDep.irrfDeductionUsed).toBe(719.1);
    expect(comDep.irrf).toBeLessThan(semDep.irrf);
  });

  it("respeita limite legal de 6% do salário básico no vale-transporte (excluindo adicionais)", () => {
    const r = calculateSalarioLiquido(baseInput({
      salary: 3000,
      taxableExtras: 1000,
      valeTransporteMode: "valor",
      valeTransporteValue: 350,
    }));
    // 6% de R$ 3.000 = R$ 180,00 (não sobre R$ 4.000)
    expect(r.valeTransporteLegalCap).toBe(180);
    expect(r.valeTransporteCapped).toBe(true);
    expect(r.valeTransporte).toBe(180);
    // INSS incide sobre R$ 4.000 (salário + adicionais)
    expect(r.grossTotal).toBe(4000);
    expect(r.inss).toBe(368.6);
  });

  it("não limita vale-transporte quando valor informado é menor que 6%", () => {
    const r = calculateSalarioLiquido(baseInput({
      salary: 3000,
      valeTransporteMode: "valor",
      valeTransporteValue: 120,
    }));
    expect(r.valeTransporteCapped).toBe(false);
    expect(r.valeTransporte).toBe(120);
  });

  it("considera pensão alimentícia na dedução do IRRF e no desconto do líquido, mais plano de saúde e outros descontos", () => {
    const r = calculateSalarioLiquido(baseInput({
      salary: 10000,
      dependents: 2,
      valeTransporteMode: "percentual",
      healthPlan: 350,
      alimony: 1000,
      otherDeductions: 100,
    }));
    expect(r.inss).toBe(988.09);
    expect(r.dependentsDeduction).toBe(379.18);
    expect(r.legalDeductionsTotal).toBe(2367.27);
    expect(r.irrfBase).toBe(7632.73);
    expect(r.irrf).toBe(1190.27);
    expect(r.valeTransporte).toBe(600);
    expect(r.otherDeductionsTotal).toBe(2050);
    expect(r.deductionsTotal).toBe(4228.36);
    expect(r.netSalary).toBe(5771.64);
  });

  it("trata descontos superiores ao salário bruto sem retornar salário líquido negativo", () => {
    const r = calculateSalarioLiquido(baseInput({ salary: 2000, otherDeductions: 2500 }));
    expect(r.deductionsExceededGross).toBe(true);
    expect(r.netSalary).toBe(0);
  });
});