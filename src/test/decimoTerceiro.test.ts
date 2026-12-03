import { describe, expect, it } from "vitest";
import { calculateDecimoTerceiro, type DecimoTerceiroInput } from "@/lib/decimoTerceiro";

const baseInput = (overrides: Partial<DecimoTerceiroInput>): DecimoTerceiroInput => ({
  salary: 4000,
  monthsWorked: 12,
  referenceYear: 2026,
  dependents: 0,
  averageExtras: 0,
  firstInstallmentAlreadyPaid: false,
  ...overrides,
});

describe("calculateDecimoTerceiro", () => {
  it("12 meses trabalhados em 2026 com salário R$ 4.000,00 (isento de IRRF pela Lei 15.270/2025)", () => {
    const r = calculateDecimoTerceiro(baseInput({ salary: 4000, monthsWorked: 12 }));
    expect(r.grossThirteenth).toBe(4000);
    expect(r.firstInstallment).toBe(2000);
    expect(r.inss).toBe(368.6);
    expect(r.irrfReductionRule).toBe("isento_ate_5000");
    expect(r.irrf).toBe(0);
    expect(r.deductionsTotal).toBe(368.6);
    expect(r.netTotal).toBe(3631.4);
    expect(r.secondInstallment).toBe(1631.4);
    expect(r.firstInstallmentPaid).toBe(0);
    expect(r.remainingToReceive).toBe(3631.4);
  });

  it("12 meses trabalhados em 2026 com salário R$ 6.000,00 (redução gradual do IRRF)", () => {
    const r = calculateDecimoTerceiro(baseInput({ salary: 6000, monthsWorked: 12 }));
    expect(r.grossThirteenth).toBe(6000);
    expect(r.firstInstallment).toBe(3000);
    expect(r.inss).toBe(641.51);
    expect(r.usedSimplifiedDiscount).toBe(false);
    expect(r.irrfReductionRule).toBe("reducao_gradual");
    expect(r.irrfMonthlyReduction).toBe(179.75);
    expect(r.irrf).toBe(385.1);
    expect(r.deductionsTotal).toBe(1026.61);
    expect(r.netTotal).toBe(4973.39);
    expect(r.secondInstallment).toBe(1973.39);
    expect(r.remainingToReceive).toBe(4973.39);
  });

  it("6 meses trabalhados em 2026 com salário R$ 6.000,00 (13º proporcional = R$ 3.000,00)", () => {
    const r = calculateDecimoTerceiro(baseInput({ salary: 6000, monthsWorked: 6 }));
    expect(r.grossThirteenth).toBe(3000);
    expect(r.firstInstallment).toBe(1500);
    expect(r.inss).toBe(248.6);
    expect(r.irrf).toBe(0);
    expect(r.deductionsTotal).toBe(248.6);
    expect(r.netTotal).toBe(2751.4);
    expect(r.secondInstallment).toBe(1251.4);
    expect(r.remainingToReceive).toBe(2751.4);
  });

  it("1ª parcela já paga (valor padrão 50%) desconta apenas uma vez do saldo restante", () => {
    const r = calculateDecimoTerceiro(baseInput({
      salary: 4000,
      monthsWorked: 12,
      firstInstallmentAlreadyPaid: true,
    }));
    expect(r.firstInstallment).toBe(2000);
    expect(r.firstInstallmentPaid).toBe(2000);
    expect(r.deductionsTotal).toBe(368.6);
    expect(r.netTotal).toBe(3631.4);
    expect(r.secondInstallment).toBe(1631.4);
    expect(r.remainingToReceive).toBe(1631.4);
  });

  it("1ª parcela já paga com valor informado pelo usuário desconta o valor exato sem duplicidade", () => {
    const r = calculateDecimoTerceiro(baseInput({
      salary: 6000,
      monthsWorked: 12,
      firstInstallmentAlreadyPaid: true,
      firstInstallmentPaidAmount: 2800,
    }));
    expect(r.firstInstallmentWasCustom).toBe(true);
    expect(r.firstInstallment).toBe(2800);
    expect(r.firstInstallmentPaid).toBe(2800);
    expect(r.netTotal).toBe(4973.39);
    expect(r.secondInstallment).toBe(2173.39);
    expect(r.remainingToReceive).toBe(2173.39);
  });

  it("inclui média de horas extras/adicionais habituais e dependentes no cálculo", () => {
    const r = calculateDecimoTerceiro(baseInput({
      salary: 9000,
      averageExtras: 1000,
      monthsWorked: 12,
      dependents: 2,
    }));
    expect(r.monthlyRemuneration).toBe(10000);
    expect(r.grossThirteenth).toBe(10000);
    expect(r.inssHitCeiling).toBe(true);
    expect(r.inss).toBe(988.09);
    expect(r.dependentsDeduction).toBe(379.18);
    expect(r.usedSimplifiedDiscount).toBe(false);
    expect(r.irrfBase).toBe(8632.73);
    expect(r.irrf).toBe(1465.27);
    expect(r.netTotal).toBe(7546.64);
  });

  it("usa tabelas oficiais de 2025 quando o ano de referência é 2025 (sem redutor de 2026)", () => {
    const r = calculateDecimoTerceiro(baseInput({
      salary: 4000,
      monthsWorked: 12,
      referenceYear: 2025,
    }));
    expect(r.inss).toBe(373.41);
    expect(r.irrfReductionRule).toBe("nenhuma");
    expect(r.irrf).toBe(114.76);
    expect(r.deductionsTotal).toBe(488.17);
    expect(r.netTotal).toBe(3511.83);
    expect(r.secondInstallment).toBe(1511.83);
  });

  it("limita o saldo restante a zero se a 1ª parcela já paga superar o líquido estimado", () => {
    const r = calculateDecimoTerceiro(baseInput({
      salary: 4000,
      monthsWorked: 12,
      firstInstallmentAlreadyPaid: true,
      firstInstallmentPaidAmount: 3800,
    }));
    expect(r.firstInstallmentExceededNet).toBe(true);
    expect(r.secondInstallment).toBe(0);
    expect(r.remainingToReceive).toBe(0);
  });
});