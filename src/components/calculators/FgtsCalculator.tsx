import { useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumField, Actions, ErrorBox, ModeSwitch } from "./shared";
import { formatBRL, formatNumber, parseNumber } from "@/lib/calc";
import { parseMoney, parseYMD } from "@/lib/rescisao";
import { calculateFgts, monthsBetweenDates, type FgtsPoint, type FgtsResult } from "@/lib/fgts";

type PeriodMode = "meses" | "datas";

function FgtsChart({ series }: { series: FgtsPoint[] }) {
  const W = 600, H = 220, P = 8;
  const max = Math.max(...series.map((s) => Math.max(s.total, s.principal))) || 1;
  const x = (k: number) => P + (k / Math.max(series.length - 1, 1)) * (W - 2 * P);
  const y = (v: number) => H - P - (Math.max(v, 0) / max) * (H - 2 * P);
  const prin = series.map((s, k) => `${x(k)},${y(s.principal)}`).join(" ");
  const tot = series.map((s, k) => `${x(k)},${y(s.total)}`).join(" ");
  const prinRev = series.map((s, k) => `${x(k)},${y(s.principal)}`).reverse().join(" ");
  const last = series[series.length - 1] ?? { month: 0, principal: 0, total: 0 };
  const earnings = Math.max(0, last.total - last.principal);

  return (
    <figure className="rounded-xl bg-card p-4 shadow-card">
      <figcaption className="mb-2 text-sm font-semibold text-foreground">
        Evolução estimada do saldo ({last.month} {last.month === 1 ? "mês" : "meses"})
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-44 w-full"
        role="img"
        aria-label={`Saldo final projetado ${formatBRL(last.total)}, sendo ${formatBRL(last.principal)} de saldo inicial e depósitos e ${formatBRL(earnings)} de rendimentos estimados`}
      >
        <polygon points={`${P},${H - P} ${prin} ${W - P},${H - P}`} className="fill-muted-foreground/25" />
        <polygon points={`${tot} ${prinRev}`} className="fill-primary/30" />
        <polyline points={tot} fill="none" className="stroke-primary" strokeWidth={3} strokeLinejoin="round" />
      </svg>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-muted-foreground/40" />
          Saldo inicial + depósitos: {formatBRL(last.principal)}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-primary/50" />
          Rendimentos estimados: {formatBRL(earnings)}
        </span>
      </div>
    </figure>
  );
}

export function FgtsCalculator() {
  const [salary, setSalary] = useState("");
  const [periodMode, setPeriodMode] = useState<PeriodMode>("meses");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [monthsStr, setMonthsStr] = useState("12");
  const [depositPct, setDepositPct] = useState("8");
  const [include13th, setInclude13th] = useState<"sim" | "nao">("sim");
  const [initialBal, setInitialBal] = useState("");
  const [annualRate, setAnnualRate] = useState("3");
  const [errors, setErrors] = useState<string[]>([]);
  const [res, setRes] = useState<FgtsResult | null>(null);

  const resetResult = () => setRes(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];

    const pSal = parseMoney(salary, "O salário bruto mensal");
    const salVal = pSal.ok ? pSal.value : undefined;
    if (!pSal.ok) errs.push(pSal.error);
    else if (pSal.value <= 0) errs.push("O salário bruto mensal deve ser maior que zero.");

    let monthsVal: number | undefined;
    let startMonth = 1;
    if (periodMode === "meses") {
      if (startDate) {
        const parsedStart = parseYMD(startDate);
        if (!parsedStart) errs.push("A data de início do período é inválida.");
        else startMonth = parsedStart.m;
      }
      const pM = parseNumber(monthsStr, "A quantidade de meses trabalhados");
      if (!pM.ok) errs.push(pM.error.replace("está vazio", "está vazia"));
      else if (!Number.isInteger(pM.value) || pM.value < 1) {
        errs.push("A quantidade de meses trabalhados deve ser um número inteiro maior que zero.");
      } else if (pM.value > 600) {
        errs.push("Informe até 600 meses (50 anos) para a simulação.");
      } else {
        monthsVal = pM.value;
      }
    } else {
      const s = parseYMD(startDate);
      const ed = parseYMD(endDate);
      if (!startDate) errs.push("Informe a data de início do período.");
      else if (!s) errs.push("A data de início do período é inválida.");
      if (!endDate) errs.push("Informe a data final do período.");
      else if (!ed) errs.push("A data final do período é inválida.");
      if (s && ed) {
        const calcM = monthsBetweenDates(startDate, endDate);
        if (calcM === null) errs.push("A data final não pode ser anterior à data de início.");
        else if (calcM > 600) errs.push("O intervalo entre as datas não pode ultrapassar 600 meses.");
        else {
          monthsVal = calcM;
          startMonth = s.m;
        }
      }
    }

    const pDep = parseNumber(depositPct, "O percentual de depósito do FGTS");
    const depVal = pDep.ok ? pDep.value : undefined;
    if (!pDep.ok) errs.push(pDep.error);
    else if (pDep.value <= 0 || pDep.value > 100) errs.push("O percentual de depósito do FGTS deve ficar entre 0,1% e 100%.");

    let initVal: number | undefined = 0;
    if (initialBal.trim() !== "") {
      const pInit = parseMoney(initialBal, "O saldo inicial do FGTS");
      if (!pInit.ok) {
        errs.push(pInit.error);
        initVal = undefined;
      } else if (pInit.value < 0) {
        errs.push("O saldo inicial do FGTS não pode ser negativo.");
        initVal = undefined;
      } else {
        initVal = pInit.value;
      }
    }

    const pRate = parseNumber(annualRate, "A taxa de rendimento anual");
    const rateVal = pRate.ok ? pRate.value : undefined;
    if (!pRate.ok) errs.push(pRate.error.replace("está vazio", "está vazia"));
    else if (pRate.value < 0 || pRate.value > 100) errs.push("A taxa de rendimento anual deve estar entre 0% e 100%.");

    setErrors(errs);
    if (errs.length || salVal === undefined || monthsVal === undefined || depVal === undefined || initVal === undefined || rateVal === undefined) {
      setRes(null);
      return;
    }

    setRes(
      calculateFgts({
        salary: salVal,
        months: monthsVal,
        startMonth,
        depositRatePct: depVal,
        include13th: include13th === "sim",
        initialBalance: initVal,
        annualReturnPct: rateVal,
      }),
    );
  }

  function clear() {
    setSalary("");
    setPeriodMode("meses");
    setStartDate("");
    setEndDate("");
    setMonthsStr("12");
    setDepositPct("8");
    setInclude13th("sim");
    setInitialBal("");
    setAnnualRate("3");
    setErrors([]);
    setRes(null);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Salário e período</legend>
        <NumField
          id="fgts-salario"
          label="Salário bruto mensal"
          suffix="R$"
          placeholder="Ex.: 3.000,00"
          value={salary}
          onChange={(v) => { setSalary(v); resetResult(); }}
        />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Como informar o período</p>
          <ModeSwitch
            label="Como informar o período"
            value={periodMode}
            onChange={(v) => { setPeriodMode(v); resetResult(); }}
            options={[
              { value: "meses", label: "Quantidade de meses" },
              { value: "datas", label: "Datas (início e fim)" },
            ]}
          />
        </div>
        {periodMode === "meses" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <NumField
              id="fgts-meses"
              label="Quantidade de meses trabalhados"
              placeholder="Ex.: 12"
              value={monthsStr}
              onChange={(v) => { setMonthsStr(v); resetResult(); }}
            />
            <div className="space-y-1.5">
              <Label htmlFor="fgts-inicio" className="font-semibold">Data de início (opcional)</Label>
              <Input id="fgts-inicio" type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); resetResult(); }} className="h-12 text-base" />
            </div>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="fgts-inicio" className="font-semibold">Data de início do período</Label>
              <Input id="fgts-inicio" type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); resetResult(); }} className="h-12 text-base" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fgts-fim" className="font-semibold">Data final do período</Label>
              <Input id="fgts-fim" type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); resetResult(); }} className="h-12 text-base" />
            </div>
          </div>
        )}
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Parâmetros do FGTS</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumField
            id="fgts-pct"
            label="Percentual de depósito"
            suffix="%"
            placeholder="Ex.: 8"
            value={depositPct}
            onChange={(v) => { setDepositPct(v); resetResult(); }}
            hint="Padrão de 8% para CLT. Outras categorias têm alíquotas diferentes (ex.: 2% Jovem Aprendiz)."
          />
          <NumField
            id="fgts-taxa"
            label="Rendimento anual estimado"
            suffix="% a.a."
            placeholder="Ex.: 3"
            value={annualRate}
            onChange={(v) => { setAnnualRate(v); resetResult(); }}
            hint="Padrão de 3% a.a. (juros legais base). Edite para simular com TR + distribuição de lucros ou IPCA."
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumField
            id="fgts-inicial"
            label="Saldo inicial do FGTS (opcional)"
            suffix="R$"
            placeholder="Ex.: 0,00"
            value={initialBal}
            onChange={(v) => { setInitialBal(v); resetResult(); }}
            hint="Deixe vazio ou digite 0 para começar do zero."
          />
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Incluir depósitos de 13º salário?</p>
            <ModeSwitch
              label="Incluir depósitos de 13º salário"
              value={include13th}
              onChange={(v) => { setInclude13th(v); resetResult(); }}
              options={[{ value: "sim", label: "Sim" }, { value: "nao", label: "Não" }]}
            />
          </div>
        </div>
      </fieldset>

      <Actions onClear={clear} submitLabel="Calcular FGTS" />
      <ErrorBox errors={errors} />

      {res && (
        <div aria-live="polite" className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <h3 className="font-display text-sm font-bold uppercase tracking-wide text-primary">Resultado estimado</h3>

          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-card p-4 shadow-card sm:col-span-2">
              <dt className="text-sm text-muted-foreground">Saldo final projetado</dt>
              <dd className="mt-1 break-words font-display text-3xl font-extrabold text-foreground">{formatBRL(res.finalBalance)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card">
              <dt className="text-sm text-muted-foreground">Valor mensal depositado ({formatNumber(res.depositRatePct, 2)}%)</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatBRL(res.monthlyDeposit)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card">
              <dt className="text-sm text-muted-foreground">Total de depósitos realizados</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatBRL(res.totalDeposits)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card">
              <dt className="text-sm text-muted-foreground">Total referente ao 13º salário</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatBRL(res.thirteenthDepositsTotal)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card">
              <dt className="text-sm text-muted-foreground">Saldo inicial</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatBRL(res.initialBalance)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card sm:col-span-2">
              <dt className="text-sm text-muted-foreground">Rendimentos estimados ({formatNumber(res.annualReturnPct, 2)}% a.a.)</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-primary">{formatBRL(res.estimatedEarnings)}</dd>
            </div>
          </dl>

          <FgtsChart series={res.series} />

          <div className="rounded-xl bg-card p-4 shadow-card text-sm text-muted-foreground">
            <h4 className="font-display text-sm font-bold text-foreground">Resumo do cálculo mês a mês</h4>
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              <li>Depósito mensal: {formatNumber(res.depositRatePct, 2)}% do salário = <strong>{formatBRL(res.monthlyDeposit)}</strong> por mês.</li>
              <li>
                Depósitos ao longo de {res.months} {res.months === 1 ? "mês" : "meses"}: <strong>{formatBRL(res.salaryDepositsTotal)}</strong> sobre salários
                {res.thirteenthDepositsTotal > 0 ? <> + <strong>{formatBRL(res.thirteenthDepositsTotal)}</strong> sobre 13º salário = <strong>{formatBRL(res.totalDeposits)}</strong></> : null}.
              </li>
              <li>
                Rendimentos aplicados mês a mês ({formatNumber(res.monthlyReturnPct, 4)}% ao mês equivalente a {formatNumber(res.annualReturnPct, 2)}% ao ano) sobre o saldo acumulado: <strong>{formatBRL(res.estimatedEarnings)}</strong>.
              </li>
              <li>
                Saldo final projetado: {formatBRL(res.initialBalance)} (inicial) + {formatBRL(res.totalDeposits)} (depósitos) + {formatBRL(res.estimatedEarnings)} (rendimentos) = <strong>{formatBRL(res.finalBalance)}</strong>.
              </li>
            </ol>
          </div>

          <p className="flex gap-2 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span>
              <strong>Aviso de simulação:</strong> este resultado é uma estimativa e não substitui nem garante igualdade com o extrato oficial da Caixa. O saldo real depende dos depósitos efetivamente feitos pelo empregador, eventuais saques, alterações salariais e das regras vigentes de remuneração do FGTS.
            </span>
          </p>
        </div>
      )}
    </form>
  );
}