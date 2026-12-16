import { describe, expect, it } from "vitest";
import { formatSplitBillMessage, splitBill, splitCentsEqually } from "@/lib/divisaoContas";

const equalInput = { participantNames: ["", "", "", "", ""], surchargeType: "percentual" as const, mode: "igualitaria" as const };

describe("divisão de contas", () => {
  it("divide R$ 300 igualmente entre 5 pessoas", () => {
    const result = splitBill({ ...equalInput, original: 300 });
    expect(result.finalCents).toBe(30000);
    expect(result.payments.map((payment) => payment.cents)).toEqual([6000, 6000, 6000, 6000, 6000]);
    expect(result.customTotalCents).toBe(30000);
  });

  it("distribui centavos sem alterar o total: R$ 100 entre 3 pessoas", () => {
    const result = splitBill({ original: 100, participantNames: ["Ana", "Beto", "Caio"], surchargeType: "valor", mode: "igualitaria" });
    expect(result.payments.map((payment) => payment.cents)).toEqual([3334, 3333, 3333]);
    expect(result.customTotalCents).toBe(result.finalCents);
  });

  it("garante a soma exata também quando há centavos para apenas um participante", () => {
    expect(splitCentsEqually(1001, 2)).toEqual([501, 500]);
    expect(splitCentsEqually(1, 2)).toEqual([1, 0]);
  });

  it("soma gorjeta percentual sobre a conta original", () => {
    const result = splitBill({ original: 300, participantNames: ["", ""], surcharge: 10, surchargeType: "percentual", mode: "igualitaria" });
    expect(result.surchargeCents).toBe(3000);
    expect(result.finalCents).toBe(33000);
    expect(result.payments.map((payment) => payment.cents)).toEqual([16500, 16500]);
  });

  it("aceita taxa em reais e aplica o desconto depois do acréscimo", () => {
    const result = splitBill({ original: 100, participantNames: ["", ""], surcharge: 20, surchargeType: "valor", discount: 10, mode: "igualitaria" });
    expect(result.finalCents).toBe(11000);
    expect(result.payments.map((payment) => payment.cents)).toEqual([5500, 5500]);
  });

  it("conclui a divisão personalizada quando os valores fecham com o total", () => {
    const result = splitBill({ original: 300, participantNames: ["Ana", "Beto", "Caio"], surchargeType: "valor", mode: "personalizada", customAmounts: [120, 80, 100] });
    expect(result.payments.map((payment) => payment.cents)).toEqual([12000, 8000, 10000]);
    expect(result.customDifferenceCents).toBe(0);
    expect(result.customTotalCents).toBe(30000);
  });

  it("não conclui a personalizada com diferença para menos ou para mais", () => {
    expect(() => splitBill({ original: 300, participantNames: ["Ana", "Beto"], surchargeType: "valor", mode: "personalizada", customAmounts: [100, 100] })).toThrow(/Faltam R\$\s*100,00/);
    expect(() => splitBill({ original: 300, participantNames: ["Ana", "Beto"], surchargeType: "valor", mode: "personalizada", customAmounts: [200, 200] })).toThrow(/R\$\s*100,00 a mais/);
  });

  it("rejeita negativos, zero participantes e desconto maior que o total", () => {
    expect(() => splitBill({ original: -1, participantNames: ["Ana"], surchargeType: "valor", mode: "igualitaria" })).toThrow("maior que zero");
    expect(() => splitBill({ original: 100, participantNames: [], surchargeType: "valor", mode: "igualitaria" })).toThrow("pelo menos um participante");
    expect(() => splitBill({ original: 100, participantNames: ["Ana"], surcharge: -1, surchargeType: "valor", mode: "igualitaria" })).toThrow("zero ou maior");
    expect(() => splitBill({ original: 100, participantNames: ["Ana"], discount: -1, surchargeType: "valor", mode: "igualitaria" })).toThrow("zero ou maior");
    expect(() => splitBill({ original: 100, participantNames: ["Ana"], discount: 101, surchargeType: "valor", mode: "igualitaria" })).toThrow("não pode ser maior");
    expect(() => splitBill({ original: 100, participantNames: ["Ana"], surchargeType: "valor", mode: "personalizada", customAmounts: [-1] })).toThrow("zero ou maior");
  });

  it("monta a mensagem apenas com os resultados calculados", () => {
    const result = splitBill({ original: 100, participantNames: ["Ana", ""], surchargeType: "valor", mode: "igualitaria" });
    const message = formatSplitBillMessage(result);
    expect(message).toMatch(/Valor total final: R\$\s*100,00/);
    expect(message).toMatch(/• Ana: R\$\s*50,00/);
    expect(message).toMatch(/• Participante 2: R\$\s*50,00/);
    expect(message).toMatch(/Soma dos pagamentos: R\$\s*100,00/);
  });
});
