import { useState, type FormEvent } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatBRL, formatNumber, formatPercent, parseNumber } from "@/lib/calc";
import { simpleInterest, type TimeUnit } from "@/lib/jurosSimples";
import { Actions, ErrorBox, NumField, Results } from "./shared";

const EXAMPLE = { capital: "1000", rate: "2", period: "5" };
const RATE_LABELS: Record<TimeUnit, string> = { dias: "ao dia", meses: "ao mês", anos: "ao ano" };
const UNITS: TimeUnit[] = ["dias", "meses", "anos"];
const isTimeUnit = (value: string): value is TimeUnit => value === "dias" || value === "meses" || value === "anos";
const periodText = (value: number, unit: TimeUnit) =>
  `${formatNumber(value, 8)} ${value === 1 ? { dias: "dia", meses: "mês", anos: "ano" }[unit] : unit}`;

export function SimpleInterestCalculator() {
  const [fields, setFields] = useState(EXAMPLE);
  const [rateUnit, setRateUnit] = useState<TimeUnit>("meses");
  const [periodUnit, setPeriodUnit] = useState<TimeUnit>("meses");
  const [errors, setErrors] = useState<string[]>([]);
  const [result, setResult] = useState<ReturnType<typeof simpleInterest> | null>(null);

  const change = (key: keyof typeof EXAMPLE) => (value: string) => {
    setFields((previous) => ({ ...previous, [key]: value }));
    setResult(null);
    setErrors([]);
  };

  function reset(example: boolean) {
    setFields(example ? EXAMPLE : { capital: "", rate: "", period: "" });
    setRateUnit("meses");
    setPeriodUnit("meses");
    setResult(null);
    setErrors([]);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const capital = parseNumber(fields.capital, "O capital inicial");
    const rate = parseNumber(fields.rate, "A taxa de juros");
    const period = parseNumber(fields.period, "O período");
    const parsingErrors = [capital, rate, period].flatMap((parsed) => parsed.ok ? [] : [parsed.error]);
    if (!capital.ok || !rate.ok || !period.ok) {
      setErrors(parsingErrors);
      setResult(null);
      return;
    }
    try {
      setResult(simpleInterest({ capital: capital.value, ratePct: rate.value, period: period.value, rateUnit, periodUnit }));
      setErrors([]);
    } catch (error) {
      setErrors([error instanceof Error ? error.message : "Não foi possível calcular. Revise os valores."]);
      setResult(null);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <NumField id="simples-capital" label="Capital inicial (R$)" value={fields.capital} onChange={change("capital")} placeholder="Ex.: 1000" />
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField id="simples-taxa" label="Taxa de juros" suffix="%" value={fields.rate} onChange={change("rate")} placeholder="Ex.: 2" />
        <div className="space-y-1.5">
          <Label htmlFor="simples-unidade-taxa" className="font-semibold">Unidade da taxa</Label>
          <Select value={rateUnit} onValueChange={(value) => {
            if (!isTimeUnit(value)) return;
            setRateUnit(value); setResult(null); setErrors([]);
          }}>
            <SelectTrigger id="simples-unidade-taxa" className="h-12 text-base"><SelectValue /></SelectTrigger>
            <SelectContent>{UNITS.map((unit) => <SelectItem key={unit} value={unit}>{RATE_LABELS[unit]}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <NumField id="simples-periodo" label="Período da aplicação" value={fields.period} onChange={change("period")} placeholder="Ex.: 5" />
        <div className="space-y-1.5">
          <Label htmlFor="simples-unidade-periodo" className="font-semibold">Unidade do período</Label>
          <Select value={periodUnit} onValueChange={(value) => {
            if (!isTimeUnit(value)) return;
            setPeriodUnit(value); setResult(null); setErrors([]);
          }}>
            <SelectTrigger id="simples-unidade-periodo" className="h-12 text-base"><SelectValue /></SelectTrigger>
            <SelectContent>{UNITS.map((unit) => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Juros sempre sobre o capital inicial, sem juros sobre juros. Conversões: mês de 30 dias e ano de 360 dias.</p>
      <Button type="button" variant="outline" onClick={() => reset(true)}><RotateCcw aria-hidden className="h-4 w-4" /> Preencher exemplo</Button>
      <Actions onClear={() => reset(false)} />
      <ErrorBox errors={errors} />
      {result && (
        <Results items={[
          { label: "Montante final", value: formatBRL(result.amount), highlight: true },
          { label: "Valor total dos juros", value: formatBRL(result.interest) },
          { label: "Capital inicial", value: formatBRL(result.capital) },
          { label: "Taxa de juros utilizada", value: `${formatPercent(result.ratePct)} ${RATE_LABELS[result.rateUnit]}` },
          { label: "Período informado", value: periodText(result.period, result.periodUnit) },
          { label: "Período considerado na fórmula", value: periodText(result.convertedPeriod, result.rateUnit) },
          { label: "Crescimento do capital", value: formatPercent(result.growthPct) },
        ]} explanation={
          <div className="space-y-3">
            <h3 className="font-display font-bold text-foreground">Memória de cálculo</h3>
            <ol className="list-decimal space-y-2 pl-5">
              <li>Capital C = {formatBRL(result.capital)}. Taxa i = {formatPercent(result.ratePct)} ÷ 100 = {formatNumber(result.rateDecimal, 10)} {RATE_LABELS[result.rateUnit]}.</li>
              <li>{result.periodUnit === result.rateUnit ? "Taxa e período já estão na mesma unidade: " : "Convertendo o prazo pela convenção de 30 dias por mês e 360 dias por ano: "}{periodText(result.period, result.periodUnit)} = {periodText(result.convertedPeriod, result.rateUnit)}. O cálculo usa o período convertido sem arredondamento intermediário.</li>
              <li>J = C × i × t = {formatNumber(result.capital, 8)} × {formatNumber(result.rateDecimal, 10)} × {formatNumber(result.convertedPeriod, 8)} = {formatBRL(result.interest)}.</li>
              <li>M = C + J = {formatBRL(result.capital)} + {formatBRL(result.interest)} = <strong>{formatBRL(result.amount)}</strong>.</li>
              <li>Crescimento = (J ÷ C) × 100 = {formatPercent(result.growthPct)}.</li>
            </ol>
            <p>Os juros acumulados não são incorporados ao capital. Esta simulação não inclui impostos, tarifas ou inflação.</p>
          </div>
        } />
      )}
    </form>
  );
}