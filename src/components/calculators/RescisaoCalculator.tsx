import { useState, type FormEvent } from "react";
import { Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NumField, Actions, ErrorBox, ModeSwitch } from "./shared";
import { formatBRL, parseNumber } from "@/lib/calc";
import {
  calculateRescisao,
  parseMoney,
  parseYMD,
  type NoticeType,
  type RescisaoResult,
  type TerminationType,
} from "@/lib/rescisao";

const TERMINATION_OPTIONS: { value: TerminationType; label: string }[] = [
  { value: "sem_justa_causa", label: "Demissão sem justa causa" },
  { value: "pedido_demissao", label: "Pedido de demissão" },
  { value: "justa_causa", label: "Demissão por justa causa" },
  { value: "acordo", label: "Rescisão por acordo (empregado e empregador)" },
  { value: "termino_contrato", label: "Término de contrato por prazo determinado" },
];

const NOTICE_HINTS: Record<TerminationType, string> = {
  sem_justa_causa: "Indenizado: a empresa paga o aviso proporcional (30 a 90 dias) e projeta a saída para 13º e férias.",
  pedido_demissao: "Não cumprido: a empresa pode descontar o equivalente a 30 dias de salário. Trabalhado: sem desconto.",
  justa_causa: "Na demissão por justa causa não há aviso prévio pago nem descontado.",
  acordo: "No acordo (art. 484-A da CLT), o aviso prévio indenizado é pago pela metade (50%), mantendo a projeção.",
  termino_contrato: "No término regular de contrato por prazo determinado não há aviso prévio.",
};

export function RescisaoCalculator() {
  const [salary, setSalary] = useState("");
  const [admissionDate, setAdmissionDate] = useState("");
  const [terminationDate, setTerminationDate] = useState("");
  const [terminationType, setTerminationType] = useState<TerminationType>("sem_justa_causa");
  const [noticeType, setNoticeType] = useState<NoticeType>("indenizado");
  const [hasOverdue, setHasOverdue] = useState<"nao" | "sim">("nao");
  const [overduePeriods, setOverduePeriods] = useState("1");
  const [errors, setErrors] = useState<string[]>([]);
  const [res, setRes] = useState<RescisaoResult | null>(null);

  const resetResult = () => setRes(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];

    const pSal = parseMoney(salary, "O salário bruto mensal");
    const salVal = pSal.ok ? pSal.value : undefined;
    if (!pSal.ok) errs.push(pSal.error);
    else if (pSal.value <= 0) errs.push("O salário bruto mensal deve ser maior que zero.");

    const adm = parseYMD(admissionDate);
    if (!admissionDate) errs.push("Informe a data de admissão.");
    else if (!adm) errs.push("A data de admissão é inválida.");

    const term = parseYMD(terminationDate);
    if (!terminationDate) errs.push("Informe a data de desligamento.");
    else if (!term) errs.push("A data de desligamento é inválida.");

    if (adm && term) {
      const admUtc = Date.UTC(adm.y, adm.m - 1, adm.d);
      const termUtc = Date.UTC(term.y, term.m - 1, term.d);
      if (termUtc < admUtc) {
        errs.push("A data de desligamento não pode ser anterior à data de admissão.");
      }
    }

    let periodsVal = 0;
    if (hasOverdue === "sim") {
      const pPer = parseNumber(overduePeriods, "A quantidade de períodos de férias vencidas");
      if (!pPer.ok) errs.push(pPer.error.replace("está vazio", "está vazia"));
      else if (!Number.isInteger(pPer.value) || pPer.value < 1) {
        errs.push("A quantidade de períodos de férias vencidas deve ser um número inteiro maior ou igual a 1.");
      } else if (pPer.value > 10) {
        errs.push("Informe uma quantidade válida de períodos de férias vencidas (até 10).");
      } else {
        periodsVal = pPer.value;
      }
    }

    setErrors(errs);
    if (errs.length || salVal === undefined || !adm || !term) {
      setRes(null);
      return;
    }

    setRes(
      calculateRescisao({
        salary: salVal,
        admissionDate,
        terminationDate,
        terminationType,
        noticeType,
        hasOverdueVacation: hasOverdue === "sim",
        overdueVacationPeriods: periodsVal,
      }),
    );
  }

  function clear() {
    setSalary("");
    setAdmissionDate("");
    setTerminationDate("");
    setTerminationType("sem_justa_causa");
    setNoticeType("indenizado");
    setHasOverdue("nao");
    setOverduePeriods("1");
    setErrors([]);
    setRes(null);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Dados do contrato</legend>
        <NumField
          id="resc-salario"
          label="Salário bruto mensal"
          suffix="R$"
          placeholder="Ex.: 3.500,00"
          value={salary}
          onChange={(v) => { setSalary(v); resetResult(); }}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="resc-admissao" className="font-semibold">Data de admissão</Label>
            <Input id="resc-admissao" type="date" value={admissionDate} onChange={(e) => { setAdmissionDate(e.target.value); resetResult(); }} className="h-12 text-base" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="resc-desligamento" className="font-semibold">Data de desligamento</Label>
            <Input id="resc-desligamento" type="date" value={terminationDate} onChange={(e) => { setTerminationDate(e.target.value); resetResult(); }} className="h-12 text-base" />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Motivo e aviso prévio</legend>
        <div className="space-y-1.5">
          <Label htmlFor="resc-tipo" className="font-semibold">Tipo de desligamento</Label>
          <select
            id="resc-tipo"
            value={terminationType}
            onChange={(e) => { setTerminationType(e.target.value as TerminationType); resetResult(); }}
            className="h-12 w-full rounded-md border border-input bg-background px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {TERMINATION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Aviso prévio</p>
          <ModeSwitch
            label="Aviso prévio"
            value={noticeType}
            onChange={(v) => { setNoticeType(v); resetResult(); }}
            options={[
              { value: "trabalhado", label: "Trabalhado" },
              { value: "indenizado", label: "Indenizado" },
              { value: "nao_cumprido", label: "Não cumprido" },
            ]}
          />
          <p className="text-xs text-muted-foreground">{NOTICE_HINTS[terminationType]}</p>
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Férias vencidas</legend>
        <ModeSwitch
          label="Possui férias vencidas?"
          value={hasOverdue}
          onChange={(v) => { setHasOverdue(v); resetResult(); }}
          options={[{ value: "nao", label: "Não" }, { value: "sim", label: "Sim" }]}
        />
        {hasOverdue === "sim" && (
          <NumField
            id="resc-ferias-venc"
            label="Quantidade de períodos de férias vencidas"
            placeholder="Ex.: 1"
            value={overduePeriods}
            onChange={(v) => { setOverduePeriods(v); resetResult(); }}
            hint="Cada período equivale a 12 meses já completados sem gozo de férias."
          />
        )}
      </fieldset>

      <Actions onClear={clear} submitLabel="Calcular rescisão" />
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
              <dt className="text-sm text-muted-foreground">Total bruto das verbas</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatBRL(res.grossTotal)}</dd>
            </div>
            <div className="rounded-xl bg-card p-4 shadow-card">
              <dt className="text-sm text-muted-foreground">Descontos estimados</dt>
              <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">− {formatBRL(res.deductionsTotal)}</dd>
            </div>
          </dl>

          <div className="rounded-xl bg-card p-4 shadow-card">
            <h4 className="font-display text-sm font-bold text-foreground">Verbas rescisórias (proventos)</h4>
            <ul className="mt-3 divide-y divide-border text-sm">
              {res.earnings.map((item) => (
                <li key={item.label} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.detail}</p>
                  </div>
                  <span className="shrink-0 font-display font-bold text-foreground">{formatBRL(item.value)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-card p-4 shadow-card">
            <h4 className="font-display text-sm font-bold text-foreground">Descontos estimados</h4>
            {res.deductions.length > 0 ? (
              <ul className="mt-3 divide-y divide-border text-sm">
                {res.deductions.map((item) => (
                  <li key={item.label} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    </div>
                    <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(item.value)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">Nenhum desconto de INSS, IRRF ou aviso prévio aplicável nesta simulação.</p>
            )}
            {res.deductionsExceededGross && (
              <p className="mt-3 rounded-lg bg-muted p-2.5 text-xs text-muted-foreground">
                Os descontos superaram o total bruto das verbas. Na rescisão CLT, o valor líquido a receber é limitado a R$ 0,00 (não fica saldo negativo para o trabalhador pagar).
              </p>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-display text-sm font-bold text-foreground">FGTS acumulado estimado (informativo)</h4>
                <p className="text-xs text-muted-foreground">Não somado ao valor líquido pago diretamente pela empresa.</p>
              </div>
              <span className="shrink-0 font-display text-lg font-extrabold text-primary">{formatBRL(res.fgts.estimatedBalance)}</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{res.fgts.withdrawalNote}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Estimativa baseada em 8% ao mês sobre o salário informado (sem rendimentos/TR, reajustes ou saques anteriores). Consulte o saldo oficial no aplicativo FGTS.
            </p>
          </div>

          <p className="flex gap-2 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            <span>
              <strong>Aviso de simulação:</strong> os valores são estimados com base na CLT e nas tabelas 2026 de INSS e IRRF (sem dependentes). Não constituem cálculo oficial ou garantido e podem variar conforme convenção coletiva, horas extras, adicionais, faltas, adiantamentos e histórico contratual.
            </span>
          </p>
        </div>
      )}
    </form>
  );
}