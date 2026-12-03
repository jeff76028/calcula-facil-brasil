/**
 * Tabelas tributárias oficiais de INSS e IRRF organizadas por ano de referência.
 * Mantidas separadas da lógica de cálculo para facilitar atualizações anuais.
 *
 * Fontes oficiais:
 * - 2026: Portaria Interministerial MPS/MF nº 13/2026 (INSS); Lei nº 15.191/2025 e Lei nº 15.270/2025 (IRRF).
 * - 2025 (vigente em dez/2025): Portaria Interministerial MPS/MF nº 6/2025 (INSS); Lei nº 15.191/2025 (IRRF).
 */
import { TAX_TABLES_2026, type InssBracket, type IrrfBracket } from "./taxTables2026";

export interface IrrfMonthlyReductionRule {
  readonly fullExemptionLimit: number;
  readonly maxFullReduction: number;
  readonly gradualLimit: number;
  readonly gradualFixed: number;
  readonly gradualSlope: number;
}

export interface TaxYearTable {
  readonly year: number;
  readonly inss: {
    readonly reference: string;
    readonly ceiling: number;
    readonly brackets: readonly InssBracket[];
  };
  readonly irrf: {
    readonly reference: string;
    readonly dependentDeduction: number;
    readonly simplifiedDiscount: number;
    readonly brackets: readonly IrrfBracket[];
    readonly monthlyReduction: IrrfMonthlyReductionRule | null;
  };
}

export const TAX_TABLES_2025: TaxYearTable = {
  year: 2025,
  inss: {
    reference: "Portaria Interministerial MPS/MF nº 6/2025",
    ceiling: 8157.41,
    brackets: [
      { min: 0, max: 1518.0, rate: 0.075 },
      { min: 1518.01, max: 2793.88, rate: 0.09 },
      { min: 2793.89, max: 4190.83, rate: 0.12 },
      { min: 4190.84, max: 8157.41, rate: 0.14 },
    ],
  },
  irrf: {
    reference: "Lei nº 15.191/2025 (vigente em dez/2025)",
    dependentDeduction: 189.59,
    simplifiedDiscount: 607.2,
    brackets: [
      { min: 0, max: 2428.8, rate: 0, deduction: 0 },
      { min: 2428.81, max: 2826.65, rate: 0.075, deduction: 182.16 },
      { min: 2826.66, max: 3751.05, rate: 0.15, deduction: 394.16 },
      { min: 3751.06, max: 4664.68, rate: 0.225, deduction: 675.49 },
      { min: 4664.69, max: Infinity, rate: 0.275, deduction: 908.73 },
    ],
    monthlyReduction: null,
  },
};

export const SUPPORTED_TAX_YEARS = [2026, 2025] as const;
export type TaxReferenceYear = (typeof SUPPORTED_TAX_YEARS)[number];

export const TAX_TABLES_BY_YEAR: Record<TaxReferenceYear, TaxYearTable> = {
  2026: TAX_TABLES_2026,
  2025: TAX_TABLES_2025,
};