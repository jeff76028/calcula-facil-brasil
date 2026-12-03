import { describe, expect, it } from "vitest";
import { calcINSS2026, calcIRRF2026, calculateRescisao, parseMoney } from "@/lib/rescisao";

describe("parseMoney", () => {
  it("interpreta milhar e decimal no padrão brasileiro", () => {
    expect(parseMoney("3.000")).toEqual({ ok: true, value: 3000 });
    expect(parseMoney("3.500,75")).toEqual({ ok: true, value: 3500.75 });
    expect(parseMoney("R$ 5.000")).toEqual({ ok: true, value: 5000 });
    expect(parseMoney("2500.5")).toEqual({ ok: true, value: 2500.5 });
  });
});

describe("INSS e IRRF 2026", () => {
  it("calcula INSS 2026 conforme Portaria MPS/MF nº 13/2026", () => {
    expect(calcINSS2026(1621)).toBeCloseTo(121.58, 2);
    expect(calcINSS2026(3000)).toBeCloseTo(248.6, 2);
    expect(calcINSS2026(5000)).toBeCloseTo(501.51, 2);
    expect(calcINSS2026(12000)).toBeCloseTo(988.09, 2);
  });
  it("aplica isenção até R$ 5.000 e redução gradual até R$ 7.350 no IRRF 2026", () => {
    expect(calcIRRF2026(4500, calcINSS2026(4500))).toBe(0);
    expect(calcIRRF2026(5000, calcINSS2026(5000))).toBe(0);
    const ir6000 = calcIRRF2026(6000, calcINSS2026(6000));
    expect(ir6000).toBeGreaterThan(0);
    expect(ir6000).toBeLessThan(600);
    const ir8000 = calcIRRF2026(8000, calcINSS2026(8000));
    expect(ir8000).toBeCloseTo((8000 - calcINSS2026(8000)) * 0.275 - 908.73, 2);
  });
});

describe("calculateRescisao — 5 modalidades", () => {
  it("1. Demissão sem justa causa com aviso indenizado e projeção", () => {
    // 2 anos completos (2024-03-01 a 2026-06-15) → aviso = 36 dias → projeção 2026-07-21
    const r = calculateRescisao({
      salary: 3000,
      admissionDate: "2024-03-01",
      terminationDate: "2026-06-15",
      terminationType: "sem_justa_causa",
      noticeType: "indenizado",
      hasOverdueVacation: false,
      overdueVacationPeriods: 0,
    });
    expect(r.meta.completeYears).toBe(2);
    expect(r.meta.noticeDays).toBe(36);
    expect(r.meta.projectedDate).toBe("21/07/2026");
    expect(r.meta.avos13).toBe(7); // Jan..Jul (21 dias em julho >= 15)
    expect(r.meta.avosFerias).toBe(5); // 01/03..01/07 = 4 meses + 21 dias >= 15 = 5
    expect(r.earnings.find((e) => e.label === "Saldo de salário")?.value).toBe(1500);
    expect(r.earnings.find((e) => e.label === "Aviso prévio indenizado")?.value).toBe(3600);
    expect(r.earnings.find((e) => e.label === "13º salário proporcional")?.value).toBe(1750);
    expect(r.earnings.find((e) => e.label === "Férias proporcionais")?.value).toBe(1250);
    expect(r.earnings.find((e) => e.label === "Adicional de 1/3 sobre férias")?.value).toBeCloseTo(416.67, 2);
    expect(r.fgts.fineRate).toBe(0.4);
    expect(r.fgts.fineAmount).toBeGreaterThan(0);
    // Saldo do FGTS NÃO entra no total bruto
    const sumWithoutBalance = r.earnings.reduce((s, i) => s + i.value, 0);
    expect(r.grossTotal).toBeCloseTo(sumWithoutBalance, 2);
    expect(r.grossTotal).not.toBeCloseTo(sumWithoutBalance + r.fgts.estimatedBalance, 0);
  });

  it("2. Pedido de demissão com aviso não cumprido desconta 1 salário e não paga multa FGTS", () => {
    const r = calculateRescisao({
      salary: 3000,
      admissionDate: "2025-03-01",
      terminationDate: "2026-06-15",
      terminationType: "pedido_demissao",
      noticeType: "nao_cumprido",
      hasOverdueVacation: true,
      overdueVacationPeriods: 1,
    });
    expect(r.fgts.fineRate).toBe(0);
    expect(r.fgts.fineAmount).toBe(0);
    expect(r.meta.avos13).toBe(6); // Jan..Jun (15 dias em jun >= 15)
    expect(r.meta.avosFerias).toBe(4); // Mar, Abr, Mai + 15 dias Jun
    expect(r.earnings.find((e) => e.label.startsWith("Férias vencidas"))?.value).toBe(3000);
    expect(r.deductions.find((d) => d.label.includes("aviso prévio não cumprido"))?.value).toBe(3000);
  });

  it("3. Demissão por justa causa paga apenas saldo de salário e férias vencidas + 1/3", () => {
    const r = calculateRescisao({
      salary: 3000,
      admissionDate: "2024-01-10",
      terminationDate: "2026-06-15",
      terminationType: "justa_causa",
      noticeType: "nao_cumprido",
      hasOverdueVacation: true,
      overdueVacationPeriods: 1,
    });
    expect(r.meta.avos13).toBe(0);
    expect(r.meta.avosFerias).toBe(0);
    expect(r.fgts.fineAmount).toBe(0);
    expect(r.earnings.map((e) => e.label)).toEqual([
      "Saldo de salário",
      "Férias vencidas (1 período)",
      "Adicional de 1/3 sobre férias",
    ]);
    expect(r.grossTotal).toBe(5500); // 1500 + 3000 + 1000
  });

  it("4. Rescisão por acordo paga 50% do aviso indenizado, projeta avos e aplica multa de 20% do FGTS", () => {
    const r = calculateRescisao({
      salary: 3000,
      admissionDate: "2025-03-01",
      terminationDate: "2026-06-15",
      terminationType: "acordo",
      noticeType: "indenizado",
      hasOverdueVacation: false,
      overdueVacationPeriods: 0,
    });
    expect(r.meta.completeYears).toBe(1);
    expect(r.meta.noticeDays).toBe(33);
    expect(r.earnings.find((e) => e.label === "Aviso prévio indenizado (50%)")?.value).toBe(1650);
    expect(r.fgts.fineRate).toBe(0.2);
    expect(r.earnings.find((e) => e.label === "Multa do FGTS (20%)")?.value).toBe(r.fgts.fineAmount);
    expect(r.meta.avos13).toBe(7); // projeção até 18/07/2026
  });

  it("5. Término de contrato por prazo determinado não tem aviso prévio nem multa de FGTS", () => {
    const r = calculateRescisao({
      salary: 2400,
      admissionDate: "2026-03-01",
      terminationDate: "2026-05-31",
      terminationType: "termino_contrato",
      noticeType: "nao_cumprido",
      hasOverdueVacation: false,
      overdueVacationPeriods: 0,
    });
    expect(r.fgts.fineAmount).toBe(0);
    expect(r.meta.noticeDays).toBe(0);
    expect(r.meta.avos13).toBe(3);
    expect(r.meta.avosFerias).toBe(3);
    expect(r.earnings.find((e) => e.label === "Saldo de salário")?.value).toBe(2400);
    expect(r.earnings.find((e) => e.label === "13º salário proporcional")?.value).toBe(600);
    expect(r.earnings.find((e) => e.label === "Férias proporcionais")?.value).toBe(600);
    expect(r.earnings.find((e) => e.label === "Adicional de 1/3 sobre férias")?.value).toBe(200);
    expect(r.grossTotal).toBe(3800);
  });
});