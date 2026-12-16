import { useMemo, useRef, useState } from "react";
import { CheckCircle2, Copy, MessageCircle, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatBRL, parseNumber } from "@/lib/calc";
import {
  calculateBillTotals,
  formatSplitBillMessage,
  splitBill,
  type BillDivisionMode,
  type BillSurchargeType,
  type SplitBillResult,
} from "@/lib/divisaoContas";
import { Actions, ErrorBox, ModeSwitch, NumField } from "./shared";

interface Participant {
  id: number;
  name: string;
  amount: string;
}

const initialParticipants = (): Participant[] => [
  { id: 1, name: "", amount: "" },
  { id: 2, name: "", amount: "" },
];
const money = (cents: number) => formatBRL(cents / 100);

export function DivisaoContasCalculator() {
  const nextId = useRef(3);
  const [original, setOriginal] = useState("");
  const [surcharge, setSurcharge] = useState("");
  const [surchargeType, setSurchargeType] = useState<BillSurchargeType>("percentual");
  const [discount, setDiscount] = useState("");
  const [mode, setMode] = useState<BillDivisionMode>("igualitaria");
  const [countText, setCountText] = useState("2");
  const [participants, setParticipants] = useState<Participant[]>(initialParticipants);
  const [result, setResult] = useState<SplitBillResult | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [notice, setNotice] = useState("");

  const invalidate = () => {
    setResult(null);
    setErrors([]);
    setNotice("");
  };
  const changeValue = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    invalidate();
  };
  const resize = (count: number) => {
    setParticipants((current) => {
      if (count <= current.length) return current.slice(0, count);
      const added = Array.from({ length: count - current.length }, () => {
        const id = nextId.current;
        nextId.current += 1;
        return { id, name: "", amount: "" };
      });
      return [...current, ...added];
    });
  };
  const changeCount = (raw: string) => {
    setCountText(raw);
    if (/^\d+$/.test(raw.trim())) {
      const count = Number(raw);
      if (Number.isSafeInteger(count) && count <= 100) resize(count);
    }
    invalidate();
  };
  const addParticipant = () => {
    if (participants.length >= 100) return;
    const id = nextId.current;
    nextId.current += 1;
    const next = [...participants, { id, name: "", amount: "" }];
    setParticipants(next);
    setCountText(String(next.length));
    invalidate();
  };
  const removeParticipant = (id: number) => {
    if (participants.length <= 1) return;
    const next = participants.filter((participant) => participant.id !== id);
    setParticipants(next);
    setCountText(String(next.length));
    invalidate();
  };
  const updateParticipant = (id: number, key: "name" | "amount", value: string) => {
    setParticipants((current) => current.map((participant) => participant.id === id ? { ...participant, [key]: value } : participant));
    invalidate();
  };

  const reconciliation = useMemo(() => {
    if (mode !== "personalizada") return null;
    const originalParsed = parseNumber(original, "O valor da conta");
    const surchargeParsed = parseNumber(surcharge.trim() || "0", "A gorjeta ou taxa");
    const discountParsed = parseNumber(discount.trim() || "0", "O desconto");
    if (!originalParsed.ok || !surchargeParsed.ok || !discountParsed.ok) return null;
    try {
      const totals = calculateBillTotals({ original: originalParsed.value, surcharge: surchargeParsed.value, surchargeType, discount: discountParsed.value });
      const parsedAmounts = participants.map((participant) => participant.amount.trim() ? parseNumber(participant.amount, "O valor") : null);
      const complete = parsedAmounts.every((parsed) => parsed?.ok === true);
      const totalCents = parsedAmounts.reduce((sum, parsed) => sum + (parsed?.ok ? Math.round(parsed.value * 100) : 0), 0);
      return { ...totals, totalCents, differenceCents: totalCents - totals.finalCents, complete };
    } catch {
      return null;
    }
  }, [discount, mode, original, participants, surcharge, surchargeType]);

  const calculate = () => {
    const originalParsed = parseNumber(original, "O valor da conta");
    const surchargeParsed = parseNumber(surcharge.trim() || "0", "A gorjeta ou taxa adicional");
    const discountParsed = parseNumber(discount.trim() || "0", "O desconto");
    const countParsed = parseNumber(countText, "O número de participantes");
    const nextErrors = [originalParsed, surchargeParsed, discountParsed, countParsed].flatMap((parsed) => parsed.ok ? [] : [parsed.error]);

    if (countParsed.ok && (!Number.isInteger(countParsed.value) || countParsed.value < 1)) {
      nextErrors.push("O número de participantes deve ser um inteiro maior que zero.");
    } else if (countParsed.ok && countParsed.value > 100) {
      nextErrors.push("Use no máximo 100 participantes por divisão.");
    } else if (countParsed.ok && countParsed.value !== participants.length) {
      nextErrors.push("Revise o número de participantes.");
    }

    const customParsed = mode === "personalizada"
      ? participants.map((participant, index) => parseNumber(participant.amount, `O valor de ${participant.name.trim() || `Participante ${index + 1}`}`))
      : [];
    customParsed.forEach((parsed) => { if (!parsed.ok) nextErrors.push(parsed.error); });

    if (nextErrors.length) {
      setErrors(nextErrors);
      setResult(null);
      return;
    }
    if (!originalParsed.ok || !surchargeParsed.ok || !discountParsed.ok) return;

    try {
      const nextResult = splitBill({
        original: originalParsed.value,
        participantNames: participants.map((participant) => participant.name),
        surcharge: surchargeParsed.value,
        surchargeType,
        discount: discountParsed.value,
        mode,
        ...(mode === "personalizada" ? { customAmounts: customParsed.map((parsed) => parsed.ok ? parsed.value : 0) } : {}),
      });
      setResult(nextResult);
      setErrors([]);
      setNotice("");
    } catch (error) {
      setResult(null);
      setErrors([error instanceof Error ? error.message : "Revise os valores para concluir a divisão."]);
    }
  };

  const clear = () => {
    nextId.current = 3;
    setOriginal("");
    setSurcharge("");
    setSurchargeType("percentual");
    setDiscount("");
    setMode("igualitaria");
    setCountText("2");
    setParticipants(initialParticipants());
    setResult(null);
    setErrors([]);
    setNotice("");
  };

  const copyResult = async () => {
    if (!result) return;
    const message = formatSplitBillMessage(result);
    try {
      await navigator.clipboard.writeText(message);
      setNotice("Resultado copiado.");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = message;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      setNotice(copied ? "Resultado copiado." : "Não foi possível copiar. Selecione os valores manualmente.");
    }
  };

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); calculate(); }} className="min-w-0 max-w-full space-y-6">
      <div className="space-y-3">
        <Label className="font-semibold">Forma de divisão</Label>
        <ModeSwitch
          label="Forma de divisão"
          value={mode}
          onChange={(value) => { setMode(value); invalidate(); }}
          options={[{ value: "igualitaria", label: "Divisão igualitária" }, { value: "personalizada", label: "Divisão personalizada" }]}
        />
        <p className="text-sm text-muted-foreground">
          {mode === "igualitaria" ? "O total final será dividido igualmente, com ajuste automático dos centavos." : "Informe quanto cada pessoa pagará do total final, já considerando taxa e desconto."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <NumField id="divisao-total" label="Valor total da conta (R$)" value={original} onChange={changeValue(setOriginal)} placeholder="Ex.: 300" />
        <div className="space-y-1.5">
          <Label htmlFor="divisao-participantes" className="font-semibold">Número de participantes</Label>
          <Input id="divisao-participantes" inputMode="numeric" autoComplete="off" value={countText} onChange={(event) => changeCount(event.target.value)} className="h-12 text-base" />
        </div>
      </div>

      <div className="grid gap-4 rounded-2xl border border-border bg-muted/40 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-3">
          <ModeSwitch label="Tipo de gorjeta ou taxa" value={surchargeType} onChange={(value) => { setSurchargeType(value); invalidate(); }} options={[{ value: "percentual", label: "Percentual (%)" }, { value: "valor", label: "Valor (R$)" }]} />
          <NumField id="divisao-gorjeta" label={surchargeType === "percentual" ? "Gorjeta ou taxa adicional (%)" : "Gorjeta ou taxa adicional (R$)"} value={surcharge} onChange={changeValue(setSurcharge)} placeholder="Opcional: 0" hint={surchargeType === "percentual" ? "O percentual incide sobre o valor original da conta." : "Deixe em branco se não houver acréscimo."} />
        </div>
        <NumField id="divisao-desconto" label="Desconto (R$)" value={discount} onChange={changeValue(setDiscount)} placeholder="Opcional: 0" hint="Subtraído depois de somar a gorjeta ou taxa." />
      </div>

      <section aria-labelledby="participantes-title" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 id="participantes-title" className="font-display text-lg font-bold">Participantes</h3>
            <p className="text-sm text-muted-foreground">Os nomes são opcionais.</p>
          </div>
          <Button type="button" variant="outline" onClick={addParticipant} disabled={participants.length >= 100} className="h-11 w-full sm:w-auto">
            <UserPlus aria-hidden /> Adicionar participante
          </Button>
        </div>
        <div className="space-y-3">
          {participants.map((participant, index) => (
            <div key={participant.id} className="grid min-w-0 gap-3 rounded-xl border border-border bg-card p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
              <div className="space-y-1.5">
                <Label htmlFor={`participante-nome-${participant.id}`}>Nome do participante {index + 1} (opcional)</Label>
                <Input id={`participante-nome-${participant.id}`} value={participant.name} onChange={(event) => updateParticipant(participant.id, "name", event.target.value)} placeholder={`Participante ${index + 1}`} className="h-11" />
              </div>
              {mode === "personalizada" ? (
                <NumField id={`participante-valor-${participant.id}`} label={`Valor de ${participant.name.trim() || `Participante ${index + 1}`} (R$)`} value={participant.amount} onChange={(value) => updateParticipant(participant.id, "amount", value)} placeholder="Ex.: 60,00" />
              ) : <div className="hidden sm:block" />}
              <Button type="button" variant="ghost" size="icon" onClick={() => removeParticipant(participant.id)} disabled={participants.length <= 1} aria-label={`Remover participante ${index + 1}`} className="h-11 w-11 justify-self-end text-muted-foreground hover:text-destructive">
                <Trash2 aria-hidden />
              </Button>
            </div>
          ))}
        </div>
      </section>

      {mode === "personalizada" && reconciliation && (
        <div className="grid gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:grid-cols-3" aria-live="polite">
          <div><p className="text-sm text-muted-foreground">Total informado</p><p className="mt-1 font-bold">{money(reconciliation.totalCents)}</p></div>
          <div><p className="text-sm text-muted-foreground">Total final da conta</p><p className="mt-1 font-bold">{money(reconciliation.finalCents)}</p></div>
          <div>
            <p className="text-sm text-muted-foreground">Diferença</p>
            <p className="mt-1 font-bold">{money(Math.abs(reconciliation.differenceCents))}{reconciliation.differenceCents < 0 ? " faltando" : reconciliation.differenceCents > 0 ? " a mais" : ""}</p>
          </div>
          <p className={`flex items-center gap-2 text-sm font-semibold sm:col-span-3 ${reconciliation.complete && reconciliation.differenceCents === 0 ? "text-secondary" : "text-muted-foreground"}`}>
            {reconciliation.complete && reconciliation.differenceCents === 0 ? <><CheckCircle2 className="h-4 w-4" aria-hidden /> Os valores fecham com o total final.</> : "Preencha todos os valores e ajuste a diferença para concluir."}
          </p>
        </div>
      )}

      <Actions submitLabel="Calcular divisão" onClear={clear} />
      <ErrorBox errors={errors} />

      {result && (
        <section aria-labelledby="divisao-resultado-title" aria-live="polite" className="space-y-5 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <h3 id="divisao-resultado-title" className="font-display text-xl font-extrabold text-primary">Resultado da divisão</h3>
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Valor original da conta", money(result.originalCents)],
              ["Gorjeta ou taxa adicional", money(result.surchargeCents)],
              ["Desconto aplicado", money(result.discountCents)],
              ["Valor total final", money(result.finalCents)],
              ["Quantidade de participantes", String(result.payments.length)],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-card p-4 shadow-card"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-1 text-xl font-extrabold">{value}</dd></div>
            ))}
          </dl>
          <div>
            <h4 className="font-display font-bold">Valor de cada participante</h4>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {result.payments.map((payment, index) => (
                <li key={`${payment.name}-${index}`} className="flex items-center justify-between gap-3 rounded-xl bg-card p-4 shadow-card">
                  <span className="min-w-0 break-words">{payment.name}</span><strong className="shrink-0 text-lg text-primary">{money(payment.cents)}</strong>
                </li>
              ))}
            </ul>
            {result.mode === "igualitaria" && new Set(result.payments.map((payment) => payment.cents)).size > 1 && (
              <p className="mt-3 text-sm text-muted-foreground">A diferença de centavos foi distribuída entre os primeiros participantes. A soma dos pagamentos é exatamente {money(result.finalCents)}.</p>
            )}
          </div>
          <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
            <Button type="button" variant="outline" onClick={copyResult} className="h-12 w-full"><Copy aria-hidden /> Copiar resultado</Button>
            <Button type="button" asChild className="h-12 w-full">
              <a href={`https://wa.me/?text=${encodeURIComponent(formatSplitBillMessage(result))}`} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden /> Compartilhar no WhatsApp</a>
            </Button>
          </div>
          {notice && <p role="status" className="text-sm font-semibold text-secondary">{notice}</p>}
        </section>
      )}
    </form>
  );
}
