import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { parseNumber } from "@/lib/calc";
import { savingsGoal, type DepositTiming } from "@/lib/metaEconomia";
import { Actions, ErrorBox, NumField } from "./shared";
import { MetaEconomiaResults } from "./MetaEconomiaResults";

const EMPTY = { name: "", goal: "", initial: "0", months: "", rate: "0" };

export function MetaEconomiaCalculator() {
  const [fields, setFields] = useState(EMPTY);
  const [timing, setTiming] = useState<DepositTiming>("final");
  const [submitted, setSubmitted] = useState(false);
  const change = (key: keyof typeof EMPTY) => (value: string) => setFields((previous) => ({ ...previous, [key]: value }));
  const calculation = useMemo(() => {
    const goal = parseNumber(fields.goal, "O valor da meta");
    const initial = parseNumber(fields.initial, "O valor já guardado");
    const months = parseNumber(fields.months, "O prazo");
    const rate = parseNumber(fields.rate.trim() || "0", "A rentabilidade mensal");
    if (!goal.ok || !initial.ok || !months.ok || !rate.ok) {
      const errors = [goal, initial, months, rate].flatMap((p) => p.ok ? [] : [p.error]);
      return { result: null, errors: submitted ? errors : errors.filter((error) => !error.includes("está vazio")) };
    }
    try {
      return { result: savingsGoal({ goal: goal.value, initial: initial.value, months: months.value, ratePct: rate.value, timing }), errors: [] };
    } catch (error) {
      return { result: null, errors: [error instanceof Error ? error.message : "Revise os valores para calcular sua meta."] };
    }
  }, [fields, timing, submitted]);

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }} className="min-w-0 max-w-full space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="meta-nome" className="font-semibold">Nome da meta (opcional)</Label>
        <Input id="meta-nome" value={fields.name} onChange={(event) => change("name")(event.target.value)} placeholder="Ex.: Reserva de emergência" className="h-12 text-base" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <NumField id="meta-valor" label="Valor total desejado (R$)" value={fields.goal} onChange={change("goal")} placeholder="Ex.: 12000" />
        <NumField id="meta-guardado" label="Valor já guardado (R$)" value={fields.initial} onChange={change("initial")} placeholder="Ex.: 0" />
        <NumField id="meta-prazo" label="Prazo (meses)" value={fields.months} onChange={change("months")} placeholder="Ex.: 12" hint="Informe um número inteiro de meses." />
        <NumField id="meta-taxa" label="Rentabilidade mensal estimada (%)" value={fields.rate} onChange={change("rate")} suffix="%" hint="Opcional. Deixe 0 para economizar sem rendimento." />
      </div>
      <fieldset className="min-w-0 space-y-2">
        <legend className="mb-2 font-semibold">Momento dos depósitos</legend>
        <div role="radiogroup" aria-label="Momento dos depósitos" className="grid gap-2 sm:grid-cols-2">
          {([ ["final", "Final do mês"], ["inicio", "Início do mês"] ] as const).map(([value, label]) => (
            <Button key={value} type="button" role="radio" aria-checked={timing === value} variant={timing === value ? "default" : "outline"} onClick={() => setTiming(value)} className="h-12 w-full">{label}</Button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{timing === "final" ? "No final do mês, o aporte começa a render no mês seguinte." : "No início do mês, o aporte já rende durante o mês do depósito."}</p>
      </fieldset>
      <Actions submitLabel="Calcular meta" onClear={() => { setFields(EMPTY); setTiming("final"); setSubmitted(false); }} />
      <ErrorBox errors={calculation.errors} />
      {calculation.result && <MetaEconomiaResults result={calculation.result} name={fields.name} />}
    </form>
  );
}