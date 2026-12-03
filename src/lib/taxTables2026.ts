/**
 * Tabelas tributárias oficiais vigentes no Brasil em 2026.
 * Mantidas separadas da lógica de cálculo para facilitar atualizações futuras.
 *
 * Fontes oficiais:
 * - INSS 2026: Portaria Interministerial MPS/MF nº 13, de 09/01/2026 (vigência 01/01/2026).
 * - IRRF 2026: Lei nº 15.191/2025 (tabela progressiva) e Lei nº 15.270/2025 (isenção até R$ 5.000 e redução gradual até R$ 7.350).
 * - Vale-transporte: Lei nº 7.418/1985 (limite de 6% sobre o salário básico).
 */

export interface InssBracket {
  readonly min: number;
  readonly max: number;
  readonly rate: number;
}

export interface IrrfBracket {
  readonly min: number;
  readonly max: number;
  readonly rate: number;
  readonly deduction: number;
}

export const TAX_TABLES_2026 = {
  year: 2026,
  inss: {
    reference: "Portaria Interministerial MPS/MF nº 13/2026",
    ceiling: 8475.55,
    brackets: [
      { min: 0, max: 1621.0, rate: 0.075 },
      { min: 1621.01, max: 2902.84, rate: 0.09 },
      { min: 2902.85, max: 4354.27, rate: 0.12 },
      { min: 4354.28, max: 8475.55, rate: 0.14 },
    ] as readonly InssBracket[],
  },
  irrf: {
    reference: "Lei nº 15.191/2025 e Lei nº 15.270/2025",
    dependentDeduction: 189.59,
    simplifiedDiscount: 607.2,
    brackets: [
      { min: 0, max: 2428.8, rate: 0, deduction: 0 },
      { min: 2428.81, max: 2826.65, rate: 0.075, deduction: 182.16 },
      { min: 2826.66, max: 3751.05, rate: 0.15, deduction: 394.16 },
      { min: 3751.06, max: 4664.68, rate: 0.225, deduction: 675.49 },
      { min: 4664.69, max: Infinity, rate: 0.275, deduction: 908.73 },
    ] as readonly IrrfBracket[],
    monthlyReduction: {
      fullExemptionLimit: 5000.0,
      maxFullReduction: 312.89,
      gradualLimit: 7350.0,
      gradualFixed: 978.62,
      gradualSlope: 0.133145,
    },
  },
  valeTransporte: {
    reference: "Lei nº 7.418/1985",
    maxSalaryRate: 0.06,
  },
} as const;