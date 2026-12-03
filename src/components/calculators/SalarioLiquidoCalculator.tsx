import { useState, type FormEvent } from "react";
import { NumField, Actions, ErrorBox, ModeSwitch } from "./shared";
import { SalarioLiquidoResults } from "./SalarioLiquidoResults";
import { parseNumber } from "@/lib/calc";
import { parseMoney } from "@/lib/rescisao";
import {
  calculateSalarioLiquido,
  type SalarioLiquidoResult,
  type ValeTransporteMode,
} from "@/lib/salarioLiquido";

export function SalarioLiquidoCalculator() {
  const [salary, setSalary] = useState("");
  const [hasExtras, setHasExtras] = useState<"nao" | "sim">("nao");
  const [taxableExtras, setTaxableExtras] = useState("");
  const [dependents, setDependents] = useState("0");
  const [vtMode, setVtMode] = useState<ValeTransporteMode>("nao");
  const [vtValue, setVtValue] = useState("");
  const [healthPlan, setHealthPlan] = useState("");
  const [alimony, setAlimony] = useState("");
  const [otherDeductions, setOtherDeductions] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [res, setRes] = useState<SalarioLiquidoResult | null>(null);

  const resetResult = () => setRes(null);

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

    const extrasVal = hasExtras === "sim"
      ? parseOptionalMoney(taxableExtras, "O valor de adicionais tributáveis", errs)
      : 0;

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

    const vtVal = vtMode === "valor"
      ? parseOptionalMoney(vtValue, "O valor do vale-transporte", errs)
      : 0;
    const healthVal = parseOptionalMoney(healthPlan, "O desconto de plano de saúde", errs);
    const alimonyVal = parseOptionalMoney(alimony, "O valor de pensão alimentícia", errs);
    const otherVal = parseOptionalMoney(otherDeductions, "O valor de outros descontos", errs);

    setErrors(errs);
    if (
      errs.length ||
      salVal === undefined ||
      extrasVal === undefined ||
      depVal === undefined ||
      vtVal === undefined ||
      healthVal === undefined ||
      alimonyVal === undefined ||
      otherVal === undefined
    ) {
      setRes(null);
      return;
    }

    setRes(
      calculateSalarioLiquido({
        salary: salVal,
        taxableExtras: extrasVal,
        dependents: depVal,
        valeTransporteMode: vtMode,
        valeTransporteValue: vtVal,
        healthPlan: healthVal,
        alimony: alimonyVal,
        otherDeductions: otherVal,
      }),
    );
  }

  function clear() {
    setSalary("");
    setHasExtras("nao");
    setTaxableExtras("");
    setDependents("0");
    setVtMode("nao");
    setVtValue("");
    setHealthPlan("");
    setAlimony("");
    setOtherDeductions("");
    setErrors([]);
    setRes(null);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Remuneração mensal</legend>
        <NumField
          id="sl-salario"
          label="Salário bruto mensal"
          suffix="R$"
          placeholder="Ex.: 4.000,00"
          value={salary}
          onChange={(v) => { setSalary(v); resetResult(); }}
        />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Informar outros adicionais tributáveis (ex.: horas extras)?</p>
          <ModeSwitch
            label="Informar outros adicionais tributáveis"
            value={hasExtras}
            onChange={(v) => { setHasExtras(v); resetResult(); }}
            options={[{ value: "nao", label: "Não" }, { value: "sim", label: "Sim" }]}
          />
        </div>
        {hasExtras === "sim" && (
          <NumField
            id="sl-adicionais"
            label="Outros adicionais tributáveis"
            suffix="R$"
            placeholder="Ex.: 500,00"
            value={taxableExtras}
            onChange={(v) => { setTaxableExtras(v); resetResult(); }}
            hint="Horas extras, adicional noturno, periculosidade ou comissões. Entram na base do INSS e do IRRF."
          />
        )}
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Deduções do IRRF e descontos opcionais</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumField
            id="sl-dependentes"
            label="Dependentes para IRRF"
            placeholder="Ex.: 0"
            value={dependents}
            onChange={(v) => { setDependents(v); resetResult(); }}
            hint="Dedução legal de R$ 189,59 por dependente (tabela 2026)."
          />
          <NumField
            id="sl-pensao"
            label="Pensão alimentícia (opcional)"
            suffix="R$"
            placeholder="Ex.: 0,00"
            value={alimony}
            onChange={(v) => { setAlimony(v); resetResult(); }}
            hint="Descontada do líquido e dedutível no IRRF (quando judicial)."
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Desconto de vale-transporte (opcional)</p>
          <ModeSwitch
            label="Desconto de vale-transporte"
            value={vtMode}
            onChange={(v) => { setVtMode(v); resetResult(); }}
            options={[
              { value: "nao", label: "Não desconta" },
              { value: "percentual", label: "6% do salário" },
              { value: "valor", label: "Informar valor" },
            ]}
          />
          {vtMode === "percentual" && (
            <p className="text-xs text-muted-foreground">Aplica o teto legal de 6% sobre o salário bruto base (Lei nº 7.418/1985).</p>
          )}
          {vtMode === "valor" && (
            <NumField
              id="sl-vt"
              label="Valor mensal do vale-transporte"
              suffix="R$"
              placeholder="Ex.: 220,00"
              value={vtValue}
              onChange={(v) => { setVtValue(v); resetResult(); }}
              hint="Se o valor informado passar de 6% do salário bruto base, o desconto é limitado automaticamente a 6%."
            />
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <NumField
            id="sl-saude"
            label="Plano de saúde (opcional)"
            suffix="R$"
            placeholder="Ex.: 0,00"
            value={healthPlan}
            onChange={(v) => { setHealthPlan(v); resetResult(); }}
            hint="Mensalidade ou coparticipação descontada em folha."
          />
          <NumField
            id="sl-outros"
            label="Outros descontos mensais (opcional)"
            suffix="R$"
            placeholder="Ex.: 0,00"
            value={otherDeductions}
            onChange={(v) => { setOtherDeductions(v); resetResult(); }}
            hint="Ex.: vale-refeição, seguro de vida ou empréstimo consignado."
          />
        </div>
      </fieldset>

      <Actions onClear={clear} submitLabel="Calcular salário líquido" />
      <ErrorBox errors={errors} />
      {res && <SalarioLiquidoResults res={res} />}
    </form>
  );
}