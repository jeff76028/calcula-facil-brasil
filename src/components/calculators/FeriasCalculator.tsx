import { useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import { NumField, Actions, ErrorBox, ModeSwitch } from "./shared";
import { formatBRL, formatNumber, parseNumber } from "@/lib/calc";
import { parseMoney } from "@/lib/rescisao";
import { calculateFerias, validateVacationDays, type FeriasResult } from "@/lib/ferias";

type DaysPreset = "30" | "20" | "15" | "outro";

export function FeriasCalculator() {
  const [salary, setSalary] = useState("");
  const [daysPreset, setDaysPreset] = useState<DaysPreset>("30");
  const [customDays, setCustomDays] = useState("");
  const [soldDays, setSoldDays] = useState("0");
  const [dependents, setDependents] = useState("0");
  const [includeAvg, setIncludeAvg] = useState<"nao" | "sim">("nao");
  const [avgExtras, setAvgExtras] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [res, setRes] = useState<FeriasResult | null>(null);

  const resetResult = () => setRes(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];

    const pSal = parseMoney(salary, "O salário bruto mensal");
    const salVal = pSal.ok ? pSal.value : undefined;
    if (!pSal.ok) errs.push(pSal.error);
    else if (pSal.value <= 0) errs.push("O salário bruto mensal deve ser maior que zero.");

    let daysVal: number | undefined;
    if (daysPreset === "outro") {
      const pDays = parseNumber(customDays, "A quantidade de dias de férias");
      if (!pDays.ok) errs.push(pDays.error.replace("está vazio", "está vazia"));
      else if (!Number.isInteger(pDays.value) || pDays.value < 1 || pDays.value > 30) {
        errs.push("A quantidade de dias de férias deve ser um número inteiro entre 1 e 30.");
      } else {
        daysVal = pDays.value;
      }
    } else {
      daysVal = Number(daysPreset);
    }

    let soldVal: number | undefined = 0;
    if (soldDays.trim() !== "") {
      const pSold = parseNumber(soldDays, "A quantidade de dias vendidos");
      if (!pSold.ok) {
        errs.push(pSold.error.replace("está vazio", "está vazia"));
        soldVal = undefined;
      } else if (!Number.isInteger(pSold.value) || pSold.value < 0 || pSold.value > 10) {
        errs.push("A quantidade de dias vendidos deve ser um número inteiro entre 0 e 10.");
        soldVal = undefined;
      } else {
        soldVal = pSold.value;
      }
    }

    if (daysVal !== undefined && soldVal !== undefined) {
      const comboErr = validateVacationDays(daysVal, soldVal);
      if (comboErr) errs.push(comboErr);
    }

    let depVal: number | undefined = 0;
    if (dependents.trim() !== "") {
      const pDep = parseNumber(dependents, "A quantidade de dependentes");
      if (!pDep.ok) {
        errs.push(pDep.error.replace("está vazio", "está vazia"));
        depVal = undefined;
      } else if (!Number.isInteger(pDep.value) || pDep.value < 0 || pDep.value > 20) {
        errs.push("Informe um número inteiro de dependentes entre 0 e 20.");
        depVal = undefined;
      } else {
        depVal = pDep.value;
      }
    }

    let avgVal: number | undefined = 0;
    if (includeAvg === "sim") {
      const pAvg = parseMoney(avgExtras, "O valor médio mensal de horas extras e adicionais");
      if (!pAvg.ok) {
        errs.push(pAvg.error);
        avgVal = undefined;
      } else if (pAvg.value < 0) {
        errs.push("O valor médio mensal de horas extras e adicionais não pode ser negativo.");
        avgVal = undefined;
      } else {
        avgVal = pAvg.value;
      }
    }

    setErrors(errs);
    if (errs.length || salVal === undefined || daysVal === undefined || soldVal === undefined || depVal === undefined || avgVal === undefined) {
      setRes(null);
      return;
    }

    setRes(
      calculateFerias({
        salary: salVal,
        vacationDays: daysVal,
        soldDays: soldVal,
        dependents: depVal,
        averageExtras: avgVal,
      }),
    );
  }

  function clear() {
    setSalary("");
    setDaysPreset("30");
    setCustomDays("");
    setSoldDays("0");
    setDependents("0");
    setIncludeAvg("nao");
    setAvgExtras("");
    setErrors([]);
    setRes(null);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Remuneração</legend>
        <NumField
          id="ferias-salario"
          label="Salário bruto mensal"
          suffix="R$"
          placeholder="Ex.: 3.000,00"
          value={salary}
          onChange={(v) => { setSalary(v); resetResult(); }}
        />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Incluir médias de horas extras e adicionais?</p>
          <ModeSwitch
            label="Incluir médias de horas extras e adicionais"
            value={includeAvg}
            onChange={(v) => { setIncludeAvg(v); resetResult(); }}
            options={[{ value: "nao", label: "Não" }, { value: "sim", label: "Sim" }]}
          />
        </div>
        {includeAvg === "sim" && (
          <NumField
            id="ferias-medias"
            label="Valor médio mensal de horas extras e adicionais"
            suffix="R$"
            placeholder="Ex.: 450,00"
            value={avgExtras}
            onChange={(v) => { setAvgExtras(v); resetResult(); }}
            hint="Somado ao salário bruto para formar a base das férias e do abono."
          />
        )}
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Dias de férias e abono pecuniário</legend>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Quantidade de dias de férias usufruídos</p>
          <ModeSwitch
            label="Quantidade de dias de férias"
            value={daysPreset}
            onChange={(v) => { setDaysPreset(v); resetResult(); }}
            options={[
              { value: "30", label: "30 dias" },
              { value: "20", label: "20 dias" },
              { value: "15", label: "15 dias" },
              { value: "outro", label: "Outro" },
            ]}
          />
        </div>
        {daysPreset === "outro" && (
          <NumField
            id="ferias-dias-outro"
            label="Informe os dias de férias (1 a 30)"
            suffix="dias"
            placeholder="Ex.: 14"
            value={customDays}
            onChange={(v) => { setCustomDays(v); resetResult(); }}
          />
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <NumField
            id="ferias-vendidos"
            label="Dias vendidos (abono pecuniário)"
            suffix="dias"
            placeholder="0 a 10"
            value={soldDays}
            onChange={(v) => { setSoldDays(v); resetResult(); }}
            hint="De 0 a 10 dias (máx. 1/3 do período). Para vender 10 dias, selecione 20 dias de férias."
          />
          <NumField
            id="ferias-dep"
            label="Dependentes para IRRF"
            placeholder="Ex.: 0"
            value={dependents}
            onChange={(v) => { setDependents(v); resetResult(); }}
            hint="Dedução legal de R$ 189,59 por dependente (tabela 2026)."
          />
        </div>
      </fieldset>

      <Actions onClear={clear} submitLabel="Calcular férias" />
      <ErrorBox errors={errors} />

      {res && (
        <div aria-live="polite" className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <h3 className="font-display text-sm font-bold uppercase tracking-wide text-primary">Resultado estimado</h3>

          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-card p-4 shadow-card sm:col-span-2">
              <dt className="text-sm text-muted-foreground">Valor líquido estimado</dt>
              <dd className="mt-1 break-words font-display text-3xl font-extrabold text-foreground">{formatBRL(res.netTotal)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card">
              <dt className="text-sm text-muted-foreground">Total bruto</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatBRL(res.grossTotal)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card">
              <dt className="text-sm text-muted-foreground">Descontos estimados</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">− {formatBRL(res.deductionsTotal)}</dd>
            </div>
          </dl>

          <div className="rounded-xl bg-card p-4 shadow-card">
            <h4 className="font-display text-sm font-bold text-foreground">Proventos (valores brutos)</h4>
            <ul className="mt-3 divide-y divide-border text-sm">
              <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">Valor bruto das férias ({res.vacationDays} {res.vacationDays === 1 ? "dia" : "dias"})</p>
                  <p className="text-xs text-muted-foreground">Remuneração proporcional aos dias efetivamente usufruídos.</p>
                </div>
                <span className="shrink-0 font-display font-bold text-foreground">{formatBRL(res.vacationPay)}</span>
              </li>
              <li className="flex items-start justify-between gap-3 py-2.5 last:pb-0">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">Adicional constitucional de 1/3</p>
                  <p className="text-xs text-muted-foreground">Um terço sobre a remuneração das férias gozadas.</p>
                </div>
                <span className="shrink-0 font-display font-bold text-foreground">{formatBRL(res.vacationThird)}</span>
              </li>
              {res.soldDays > 0 && (
                <>
                  <li className="flex items-start justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">Abono pecuniário ({res.soldDays} {res.soldDays === 1 ? "dia vendido" : "dias vendidos"})</p>
                      <p className="text-xs text-muted-foreground">Verba indenizatória isenta de INSS e IRRF.</p>
                    </div>
                    <span className="shrink-0 font-display font-bold text-foreground">{formatBRL(res.abonoPay)}</span>
                  </li>
                  <li className="flex items-start justify-between gap-3 py-2.5 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">Adicional de 1/3 sobre o abono</p>
                      <p className="text-xs text-muted-foreground">Um terço sobre os dias vendidos; isento de INSS e IRRF.</p>
                    </div>
                    <span className="shrink-0 font-display font-bold text-foreground">{formatBRL(res.abonoThird)}</span>
                  </li>
                </>
              )}
            </ul>
          </div>

          <div className="rounded-xl bg-card p-4 shadow-card">
            <h4 className="font-display text-sm font-bold text-foreground">Descontos estimados</h4>
            <ul className="mt-3 divide-y divide-border text-sm">
              <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">INSS estimado (tabela 2026)</p>
                  <p className="text-xs text-muted-foreground">Incide apenas sobre férias + 1/3 ({formatBRL(res.taxableGross)}).</p>
                </div>
                <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(res.inss)}</span>
              </li>
              <li className="flex items-start justify-between gap-3 py-2.5 last:pb-0">
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">IRRF estimado (tabela 2026)</p>
                  <p className="text-xs text-muted-foreground">
                    {res.taxableGross <= 5000
                      ? "Isento pela faixa de redução mensal 2026 (rendimento tributável até R$ 5.000,00)."
                      : res.usedSimplifiedDiscount
                        ? `Aplicado desconto simplificado mensal de ${formatBRL(res.irrfDeductionUsed)} (mais vantajoso que INSS + dependentes).`
                        : `Deduções legais aplicadas: INSS (${formatBRL(res.inss)})${res.dependents > 0 ? ` + ${res.dependents} ${res.dependents === 1 ? "dependente" : "dependentes"} (${formatBRL(res.dependentsDeduction)})` : ""}.`}
                  </p>
                </div>
                <span className="shrink-0 font-display font-bold text-destructive">
                  {res.irrf > 0 ? `− ${formatBRL(res.irrf)}` : formatBRL(0)}
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl bg-card p-4 shadow-card text-sm text-muted-foreground">
            <h4 className="font-display text-sm font-bold text-foreground">Memória de cálculo</h4>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Remuneração base mensal: <strong>{formatBRL(res.baseRemuneration)}</strong></li>
              <li>Férias ({res.vacationDays} dias): ({formatBRL(res.baseRemuneration)} ÷ 30) × {formatNumber(res.vacationDays, 0)} = <strong>{formatBRL(res.vacationPay)}</strong></li>
              <li>Adicional de 1/3 sobre férias: {formatBRL(res.vacationPay)} ÷ 3 = <strong>{formatBRL(res.vacationThird)}</strong></li>
              {res.soldDays > 0 && (
                <li>
                  Abono pecuniário ({res.soldDays} dias): {formatBRL(res.abonoPay)} + 1/3 ({formatBRL(res.abonoThird)}) = <strong>{formatBRL(res.abonoPay + res.abonoThird)}</strong> (isento de INSS e IRRF)
                </li>
              )}
              <li>Base tributável (férias + 1/3): <strong>{formatBRL(res.taxableGross)}</strong> → INSS {formatBRL(res.inss)} + IRRF {formatBRL(res.irrf)} = <strong>{formatBRL(res.deductionsTotal)}</strong></li>
              <li>Valor líquido estimado: {formatBRL(res.grossTotal)} − {formatBRL(res.deductionsTotal)} = <strong>{formatBRL(res.netTotal)}</strong></li>
            </ol>
          </div>

          <p className="flex gap-2 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span>
              <strong>Aviso de estimativa:</strong> os resultados são estimativas baseadas na CLT e nas tabelas 2026 de INSS e IRRF e podem variar conforme a situação contratual, faltas, pensão alimentícia, adiantamento de 13º, convenção coletiva e a legislação aplicável.
            </span>
          </p>
        </div>
      )}
    </form>
  );
}