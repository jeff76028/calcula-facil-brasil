import { useState, type FormEvent } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { formatBRL, formatNumber, parseNumber } from "@/lib/calc";
import { simulateFinancing, type AmortizationSystem, type FinancingSchedule, type RatePeriod } from "@/lib/financiamento";
import { Actions, ErrorBox, NumField, Results } from "./shared";

const EXAMPLE = { asset: "100000", down: "0", rate: "1", months: "12" };
const EMPTY = { asset: "", down: "", rate: "", months: "" };
const NAMES: Record<AmortizationSystem, string> = { price: "Tabela Price", sac: "Sistema SAC" };
const pct = (decimal: number) => `${formatNumber(decimal * 100, 4)}%`;

function ScheduleTable({ schedule }: { schedule: FinancingSchedule }) {
  return (
    <>
    <ol aria-label={`Evolução das parcelas – ${NAMES[schedule.system]}`} className="grid min-w-0 gap-3 md:hidden">
      {schedule.rows.map((r) => (
        <li key={r.number} className="min-w-0 rounded-lg border border-border bg-card p-4">
          <div className="grid min-w-0 gap-1 border-b border-border pb-3">
            <h4 className="text-sm font-semibold">Parcela {r.number} de {schedule.rows.length}</h4>
            <p className="break-words text-xl font-bold tabular-nums text-primary"><span className="sr-only">Prestação: </span>{formatBRL(r.payment)}</p>
          </div>
          <dl className="mt-3 grid min-w-0 gap-2 text-sm">
            {([["Amortização", r.amortization], ["Juros", r.interest], ["Saldo devedor", r.balance]] as const).map(([label, value]) => (
              <div key={label} className="grid min-w-0 grid-cols-2 gap-2">
                <dt className="min-w-0 text-muted-foreground">{label}</dt>
                <dd className="min-w-0 break-words text-right font-medium tabular-nums">{formatBRL(value)}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
    <div className="hidden max-h-[28rem] min-w-0 max-w-full overflow-auto rounded-xl border border-border bg-card md:block">
      <table className="w-full min-w-[34rem] text-sm">
        <caption className="sr-only">Evolução das parcelas – {NAMES[schedule.system]}</caption>
        <thead className="sticky top-0 bg-muted text-left">
          <tr>{["Nº", "Prestação", "Amortização", "Juros", "Saldo devedor"].map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {schedule.rows.map((r) => (
            <tr key={r.number} className="border-t border-border tabular-nums">
              <td className="px-3 py-2">{r.number}</td>
              <td className="px-3 py-2 font-semibold">{formatBRL(r.payment)}</td>
              <td className="px-3 py-2">{formatBRL(r.amortization)}</td>
              <td className="px-3 py-2">{formatBRL(r.interest)}</td>
              <td className="px-3 py-2">{formatBRL(r.balance)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

export function FinancingCalculator() {
  const [fields, setFields] = useState(EXAMPLE);
  const [ratePeriod, setRatePeriod] = useState<RatePeriod>("mensal");
  const [system, setSystem] = useState<AmortizationSystem>("price");
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof simulateFinancing> | null>(null);

  const change = (key: keyof typeof EXAMPLE) => (v: string) => { setFields((p) => ({ ...p, [key]: v })); setResult(null); setErrors([]); };
  function reset(example: boolean) { setFields(example ? EXAMPLE : EMPTY); setRatePeriod("mensal"); setSystem("price"); setResult(null); setErrors([]); }

  function submit(event: FormEvent) {
    event.preventDefault();
    const asset = parseNumber(fields.asset, "O valor do bem");
    const down = fields.down.trim() === "" ? { ok: true as const, value: 0 } : parseNumber(fields.down, "A entrada");
    const rate = parseNumber(fields.rate, "A taxa de juros");
    const months = parseNumber(fields.months, "O prazo");
    if (!asset.ok || !down.ok || !rate.ok || !months.ok) {
      setErrors([asset, down, rate, months].flatMap((p) => (p.ok ? [] : [p.error]))); setResult(null); return;
    }
    try {
      setResult(simulateFinancing({ assetValue: asset.value, downPayment: down.value, ratePct: rate.value, ratePeriod, months: months.value }));
      setErrors([]);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Não foi possível calcular. Revise os valores."]); setResult(null);
    }
  }

  const chosen = result ? result[system] : null;
  return (
    <form onSubmit={submit} noValidate className="min-w-0 max-w-full space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField id="fin-bem" label="Valor do bem ou imóvel (R$)" value={fields.asset} onChange={change("asset")} placeholder="Ex.: 100000" />
        <NumField id="fin-entrada" label="Valor da entrada (R$)" value={fields.down} onChange={change("down")} placeholder="Ex.: 0" hint="Deixe 0 se não houver entrada." />
        <NumField id="fin-taxa" label="Taxa de juros" suffix="%" value={fields.rate} onChange={change("rate")} placeholder="Ex.: 1" />
        <div className="space-y-1.5">
          <Label htmlFor="fin-periodicidade" className="font-semibold">Periodicidade da taxa</Label>
          <Select value={ratePeriod} onValueChange={(v) => { if (v === "mensal" || v === "anual") { setRatePeriod(v); setResult(null); setErrors([]); } }}>
            <SelectTrigger id="fin-periodicidade" className="h-12 text-base"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="mensal">ao mês</SelectItem><SelectItem value="anual">ao ano (efetiva)</SelectItem></SelectContent>
          </Select>
        </div>
        <NumField id="fin-prazo" label="Prazo (meses)" value={fields.months} onChange={change("months")} placeholder="Ex.: 12" hint="De 1 a 600 meses." />
        <div className="space-y-1.5">
          <Label htmlFor="fin-sistema" className="font-semibold">Sistema de amortização</Label>
          <Select value={system} onValueChange={(v) => { if (v === "price" || v === "sac") setSystem(v); }}>
            <SelectTrigger id="fin-sistema" className="h-12 text-base"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="price">Tabela Price</SelectItem><SelectItem value="sac">Sistema SAC</SelectItem></SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Simulação sem seguros, tarifas, impostos ou taxas administrativas. Não representa a proposta de uma instituição financeira.</p>
      <Button type="button" variant="outline" onClick={() => reset(true)}><RotateCcw aria-hidden className="h-4 w-4" /> Preencher exemplo</Button>
      <Actions onClear={() => reset(false)} />
      <ErrorBox errors={errors} />
      {result && chosen && (
        <>
          <Results items={[
            { label: system === "price" ? "Parcela mensal (fixa)" : "Primeira parcela", value: formatBRL(chosen.firstPayment), highlight: true },
            { label: "Última parcela", value: formatBRL(chosen.lastPayment) },
            { label: "Quantidade de parcelas", value: String(result.months) },
            { label: "Valor do bem", value: formatBRL(result.assetValue) },
            { label: "Valor da entrada", value: formatBRL(result.downPayment) },
            { label: "Valor financiado", value: formatBRL(result.financed) },
            { label: "Taxa mensal equivalente", value: pct(result.monthlyRate) },
            { label: "Total de juros", value: formatBRL(chosen.totalInterest) },
            { label: "Total pago no financiamento", value: formatBRL(chosen.totalPaid) },
            { label: "Total geral com entrada", value: formatBRL(chosen.totalPaid + result.downPayment) },
          ]} explanation={
            <div className="space-y-2">
              <h3 className="font-display font-bold text-foreground">Memória de cálculo – {NAMES[system]}</h3>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Valor financiado = {formatBRL(result.assetValue)} − {formatBRL(result.downPayment)} = {formatBRL(result.financed)}.</li>
                <li>{ratePeriod === "anual" ? `Taxa mensal equivalente = (1 + ${formatNumber(result.ratePct, 6)}%)^(1/12) − 1 = ${pct(result.monthlyRate)}.` : `Taxa mensal = ${pct(result.monthlyRate)}.`}</li>
                {system === "price"
                  ? <li>PMT = PV × [i × (1+i)^n] ÷ [(1+i)^n − 1] = {formatBRL(chosen.firstPayment)}, igual em todas as {result.months} parcelas.</li>
                  : <li>Amortização constante = {formatBRL(result.financed)} ÷ {result.months} = {formatBRL(result.financed / result.months)}. Cada parcela soma essa amortização aos juros do saldo devedor, por isso as parcelas diminuem.</li>}
              </ol>
            </div>
          } />
          <section className="min-w-0 max-w-full space-y-3">
            <h3 className="font-display text-lg font-bold">Tabela de evolução – {NAMES[system]}</h3>
            <ScheduleTable schedule={chosen} />
          </section>
          <section className="min-w-0 max-w-full space-y-3">
            <h3 className="font-display text-lg font-bold">Comparação entre Price e SAC</h3>
            <div className="grid min-w-0 gap-3 md:hidden">
              {([["Primeira parcela", "firstPayment"], ["Última parcela", "lastPayment"], ["Total de juros", "totalInterest"], ["Total pago", "totalPaid"]] as const).map(([label, key]) => (
                <div key={key} className="min-w-0 rounded-lg border border-border bg-card p-4">
                  <h4 className="mb-2 text-sm font-semibold">{label}</h4>
                  <dl className="grid min-w-0 gap-2 text-sm">
                    {(["price", "sac"] as const).map((mode) => (
                      <div key={mode} className="grid min-w-0 grid-cols-2 gap-2">
                        <dt className="text-muted-foreground">{NAMES[mode]}</dt>
                        <dd className={cn("min-w-0 break-words text-right tabular-nums", system === mode && "font-semibold")}>{formatBRL(result[mode][key])}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <div className="hidden min-w-0 max-w-full overflow-x-auto rounded-xl border border-border bg-card md:block">
              <table className="w-full min-w-[22rem] text-sm">
                <thead className="bg-muted text-left"><tr><th scope="col" className="px-3 py-2">Item</th><th scope="col" className="px-3 py-2">Price</th><th scope="col" className="px-3 py-2">SAC</th></tr></thead>
                <tbody>
                  {([["Primeira parcela", "firstPayment"], ["Última parcela", "lastPayment"], ["Total de juros", "totalInterest"], ["Total pago", "totalPaid"]] as const).map(([label, key]) => (
                    <tr key={key} className="border-t border-border tabular-nums">
                      <th scope="row" className="px-3 py-2 text-left font-medium">{label}</th>
                      <td className={cn("px-3 py-2", system === "price" && "font-semibold")}>{formatBRL(result.price[key])}</td>
                      <td className={cn("px-3 py-2", system === "sac" && "font-semibold")}>{formatBRL(result.sac[key])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground">Na Price, a parcela é fixa e começa menor. No SAC, a amortização é fixa: a parcela começa maior, cai a cada mês e o total de juros fica menor ({formatBRL(result.price.totalInterest - result.sac.totalInterest)} a menos nesta simulação).</p>
          </section>
        </>
      )}
    </form>
  );
}
