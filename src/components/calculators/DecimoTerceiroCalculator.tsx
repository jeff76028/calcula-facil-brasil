import { useState, type FormEvent } from "react";
import { NumField, Actions, ErrorBox, ModeSwitch } from "./shared";
import { DecimoTerceiroResults } from "./DecimoTerceiroResults";
import { parseNumber } from "@/lib/calc";
import { parseMoney } from "@/lib/rescisao";
import {
  calculateDecimoTerceiro,
  type DecimoTerceiroInput,
  type DecimoTerceiroResult,
} from "@/lib/decimoTerceiro";
import { TAX_TABLES_BY_YEAR, type TaxReferenceYear } from "@/lib/taxTablesByYear";

type YearOption = "2026" | "2025";

export function DecimoTerceiroCalculator() {
  const [salary, setSalary] = useState("");
  const [monthsWorked, setMonthsWorked] = useState("12");
  const [yearOpt, setYearOpt] = useState<YearOption>("2026");
  const [dependents, setDependents] = useState("0");
  const [averageExtras, setAverageExtras] = useState("");
  const [firstPaidMode, setFirstPaidMode] = useState<"nao" | "sim">("nao");
  const [firstPaidAmount, setFirstPaidAmount] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [res, setRes] = useState<DecimoTerceiroResult | null>(null);

  const resetResult = () => setRes(null);
  const refYear: TaxReferenceYear = yearOpt === "2025" ? 2025 : 2026;
  const yearTable = TAX_TABLES_BY_YEAR[refYear];

  function parseOptionalMoney(raw: string, label: string, errs: string[]): number | undefined {
    if (raw.trim() === "") return 0;
    const p = parseMoney(raw, label);
    if (!p.ok) {
      errs.push(p.error);
      return undefined;
    }
    if (p.value < 0) {
      errs.push(`${label} não pode ser negativo.`);
      return undefined;
    }
    return p.value;
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];

    const pSal = parseMoney(salary, "O salário bruto mensal");
    const salVal = pSal.ok ? pSal.value : undefined;
    if (!pSal.ok) errs.push(pSal.error);
    else if (pSal.value <= 0) errs.push("O salário bruto mensal deve ser maior que zero.");

    const pMonths = parseNumber(monthsWorked, "O número de meses trabalhados");
    let monthsVal: number | undefined;
    if (!pMonths.ok) {
      errs.push(pMonths.error);
    } else if (!Number.isInteger(pMonths.value) || pMonths.value < 1 || pMonths.value > 12) {
      errs.push("Informe um número inteiro de meses trabalhados entre 1 e 12.");
    } else {
      monthsVal = pMonths.value;
    }

    let depVal: number | undefined = 0;
    if (dependents.trim() !== "") {
      const pDep = parseNumber(dependents, "O número de dependentes");
      if (!pDep.ok) {
        errs.push(pDep.error);
        depVal = undefined;
      } else if (!Number.isInteger(pDep.value) || pDep.value < 0 || pDep.value > 20) {
        errs.push("Informe um número inteiro de dependentes entre 0 e 20.");
        depVal = undefined;
      } else {
        depVal = pDep.value;
      }
    }

    const extrasVal = parseOptionalMoney(
      averageExtras,
      "O valor médio de horas extras e adicionais",
      errs,
    );

    let customFirstVal: number | undefined;
    let customFirstInvalid = false;
    if (firstPaidMode === "sim" && firstPaidAmount.trim() !== "") {
      const pFirst = parseMoney(firstPaidAmount, "O valor da 1ª parcela já recebida");
      if (!pFirst.ok) {
        errs.push(pFirst.error);
        customFirstInvalid = true;
      } else if (pFirst.value < 0) {
        errs.push("O valor da 1ª parcela já recebida não pode ser negativo.");
        customFirstInvalid = true;
      } else {
        customFirstVal = pFirst.value;
      }
    }

    setErrors(errs);
    if (
      errs.length ||
      salVal === undefined ||
      monthsVal === undefined ||
      depVal === undefined ||
      extrasVal === undefined ||
      customFirstInvalid
    ) {
      setRes(null);
      return;
    }

    const input: DecimoTerceiroInput = {
      salary: salVal,
      monthsWorked: monthsVal,
      referenceYear: refYear,
      dependents: depVal,
      averageExtras: extrasVal,
      firstInstallmentAlreadyPaid: firstPaidMode === "sim",
      ...(customFirstVal !== undefined ? { firstInstallmentPaidAmount: customFirstVal } : {}),
    };
    setRes(calculateDecimoTerceiro(input));
  }

  function clear() {
    setSalary("");
    setMonthsWorked("12");
    setYearOpt("2026");
    setDependents("0");
    setAverageExtras("");
    setFirstPaidMode("nao");
    setFirstPaidAmount("");
    setErrors([]);
    setRes(null);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Dados do 13º salário</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumField
            id="dt-salario"
            label="Salário bruto mensal"
            suffix="R$"
            placeholder="Ex.: 4.000,00"
            value={salary}
            onChange={(v) => { setSalary(v); resetResult(); }}
          />
          <NumField
            id="dt-meses"
            label="Meses trabalhados no ano"
            placeholder="1 a 12"
            value={monthsWorked}
            onChange={(v) => { setMonthsWorked(v); resetResult(); }}
            hint="Cada mês com pelo menos 15 dias trabalhados conta como 1/12."
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Ano de referência</p>
          <ModeSwitch
            label="Ano de referência"
            value={yearOpt}
            onChange={(v) => { setYearOpt(v); resetResult(); }}
            options={[
              { value: "2026", label: "2026 (tabelas atuais)" },
              { value: "2025", label: "2025" },
            ]}
          />
          <p className="text-xs text-muted-foreground">
            INSS: {yearTable.inss.reference} · IRRF: {yearTable.irrf.reference}.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <NumField
            id="dt-dependentes"
            label="Dependentes para IRRF"
            placeholder="Ex.: 0"
            value={dependents}
            onChange={(v) => { setDependents(v); resetResult(); }}
            hint="Dedução legal de R$ 189,59 por dependente."
          />
          <NumField
            id="dt-adicionais"
            label="Média de horas extras e adicionais (opcional)"
            suffix="R$"
            placeholder="Ex.: 0,00"
            value={averageExtras}
            onChange={(v) => { setAverageExtras(v); resetResult(); }}
            hint="Média mensal de horas extras, comissões e adicionais habituais."
          />
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Primeira parcela</legend>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Você já recebeu a primeira parcela?</p>
          <ModeSwitch
            label="Primeira parcela já recebida"
            value={firstPaidMode}
            onChange={(v) => { setFirstPaidMode(v); resetResult(); }}
            options={[
              { value: "nao", label: "Ainda não recebi" },
              { value: "sim", label: "Já recebi a 1ª parcela" },
            ]}
          />
        </div>
        {firstPaidMode === "sim" && (
          <NumField
            id="dt-primeira-paga"
            label="Valor da 1ª parcela já recebida (opcional)"
            suffix="R$"
            placeholder="Ex.: 2.000,00"
            value={firstPaidAmount}
            onChange={(v) => { setFirstPaidAmount(v); resetResult(); }}
            hint="Deixe em branco para usar a metade padrão (50% do 13º bruto) ou informe o valor exato recebido."
          />
        )}
      </fieldset>

      <Actions onClear={clear} submitLabel="Calcular 13º salário" />
      <ErrorBox errors={errors} />
      {res && <DecimoTerceiroResults res={res} />}
    </form>
  );
}