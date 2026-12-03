import { AlertCircle, Info } from "lucide-react";
import { formatBRL, formatPercent } from "@/lib/calc";
import { TAX_TABLES_BY_YEAR } from "@/lib/taxTablesByYear";
import type { DecimoTerceiroResult } from "@/lib/decimoTerceiro";

export function DecimoTerceiroResults({ res }: { res: DecimoTerceiroResult }) {
  const table = TAX_TABLES_BY_YEAR[res.referenceYear];

  const irrfSummary =
    res.irrfReductionRule === "isento_ate_5000"
      ? "Isento pela faixa de redução da Lei nº 15.270/2025 (13º bruto até R$ 5.000,00)."
      : res.irrfReductionRule === "reducao_gradual"
        ? `Imposto na tabela (${formatBRL(res.irrfTaxBeforeReduction)}) com redução gradual de ${formatBRL(res.irrfMonthlyReduction)} (Lei nº 15.270/2025).`
        : res.irrf > 0
          ? `Alíquota nominal de ${formatPercent(res.irrfNominalRate * 100)} sobre a base de ${formatBRL(res.irrfBase)} (efetiva de ${formatPercent(res.irrfEffectiveRate)}).`
          : "Base de cálculo dentro da faixa isenta da tabela progressiva.";

  return (
    <div aria-live="polite" className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
      <h3 className="font-display text-sm font-bold uppercase tracking-wide text-primary">
        Resultado estimado ({res.referenceYear})
      </h3>

      {res.firstInstallmentExceededNet && (
        <div role="alert" className="flex gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            O valor informado para a 1ª parcela ({formatBRL(res.firstInstallment)}) supera o 13º líquido estimado ({formatBRL(res.netTotal)}). O saldo restante exibido foi limitado a R$ 0,00.
          </span>
        </div>
      )}

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-card p-4 shadow-card sm:col-span-2">
          <dt className="text-sm text-muted-foreground">
            {res.firstInstallmentAlreadyPaid
              ? "Valor restante a receber (2ª parcela)"
              : "Valor restante a receber (total líquido)"}
          </dt>
          <dd className="mt-1 break-words font-display text-3xl font-extrabold text-foreground">
            {formatBRL(res.remainingToReceive)}
          </dd>
          <p className="mt-1 text-xs text-muted-foreground">
            {res.firstInstallmentAlreadyPaid
              ? `Líquido total de ${formatBRL(res.netTotal)} menos a 1ª parcela já paga (${formatBRL(res.firstInstallmentPaid)}).`
              : `Soma da 1ª parcela (${formatBRL(res.firstInstallment)}) e da 2ª parcela (${formatBRL(res.secondInstallment)}).`}
          </p>
        </div>

        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Décimo terceiro bruto ({res.monthsWorked}/12)</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">
            {formatBRL(res.grossThirteenth)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Valor líquido total</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">
            {formatBRL(res.netTotal)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">
            Primeira parcela {res.firstInstallmentAlreadyPaid ? "(já paga)" : "(50%, sem descontos)"}
          </dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">
            {formatBRL(res.firstInstallment)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Segunda parcela (com descontos)</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">
            {formatBRL(res.secondInstallment)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">INSS estimado ({formatPercent(res.inssEffectiveRate)})</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">
            − {formatBRL(res.inss)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">
            IRRF estimado {res.irrf > 0 ? `(${formatPercent(res.irrfEffectiveRate)})` : "(isento)"}
          </dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">
            {res.irrf > 0 ? `− ${formatBRL(res.irrf)}` : formatBRL(0)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Total de descontos (INSS + IRRF)</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">
            − {formatBRL(res.deductionsTotal)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Valor já pago (1ª parcela)</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">
            {formatBRL(res.firstInstallmentPaid)}
          </dd>
        </div>
      </dl>

      <div className="rounded-xl bg-card p-4 shadow-card">
        <h4 className="font-display text-sm font-bold text-foreground">Detalhamento dos descontos</h4>
        <ul className="mt-3 divide-y divide-border text-sm">
          <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
            <div className="min-w-0">
              <p className="font-semibold text-foreground">INSS sobre o 13º (tabela {res.referenceYear})</p>
              <p className="text-xs text-muted-foreground">
                {res.inssHitCeiling
                  ? `Limitado ao teto previdenciário de ${formatBRL(res.inssCeiling)} (${res.inssReference}).`
                  : `Calculado progressivamente sobre ${formatBRL(res.inssBase)} (${res.inssReference}).`}
              </p>
            </div>
            <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(res.inss)}</span>
          </li>
          <li className="flex items-start justify-between gap-3 py-2.5 last:pb-0">
            <div className="min-w-0">
              <p className="font-semibold text-foreground">IRRF exclusivo na fonte ({res.referenceYear})</p>
              <p className="text-xs text-muted-foreground">{irrfSummary}</p>
            </div>
            <span className="shrink-0 font-display font-bold text-destructive">
              {res.irrf > 0 ? `− ${formatBRL(res.irrf)}` : formatBRL(0)}
            </span>
          </li>
        </ul>
      </div>

      <div className="rounded-xl bg-card p-4 shadow-card text-sm text-muted-foreground">
        <h4 className="font-display text-sm font-bold text-foreground">Memória de cálculo</h4>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>
            <strong>Remuneração considerada:</strong>{" "}
            {res.averageExtras > 0
              ? `${formatBRL(res.salary)} (salário) + ${formatBRL(res.averageExtras)} (média de extras/adicionais) = ${formatBRL(res.monthlyRemuneration)}.`
              : `${formatBRL(res.monthlyRemuneration)}.`}
          </li>
          <li>
            <strong>13º salário bruto ({res.monthsWorked}/12):</strong>{" "}
            {formatBRL(res.monthlyRemuneration)} × {res.monthsWorked} ÷ 12 = <strong>{formatBRL(res.grossThirteenth)}</strong>.
          </li>
          <li>
            <strong>1ª parcela ({res.firstInstallmentAlreadyPaid ? "já recebida" : "sem descontos"}):</strong>{" "}
            {res.firstInstallmentWasCustom
              ? `Valor informado pelo usuário: ${formatBRL(res.firstInstallment)} (metade padrão seria ${formatBRL(res.standardFirstInstallment)}).`
              : `50% de ${formatBRL(res.grossThirteenth)} = ${formatBRL(res.firstInstallment)} (sem desconto de INSS ou IRRF).`}
          </li>
          <li>
            <strong>INSS progressivo ({formatBRL(res.inss)}):</strong>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
              {res.inssSlices.map((s) => (
                <li key={s.bracketIndex}>
                  {s.bracketIndex}ª faixa ({formatPercent(s.rate * 100)}): {formatBRL(s.sliceBase)} × {formatPercent(s.rate * 100)} = {formatBRL(s.amount)}
                </li>
              ))}
              {res.inssHitCeiling && <li>Parcela acima de {formatBRL(res.inssCeiling)} não sofre incidência de INSS (teto).</li>}
            </ul>
          </li>
          <li>
            <strong>IRRF exclusivo na fonte ({formatBRL(res.irrf)}):</strong>{" "}
            {res.usedSimplifiedDiscount
              ? `Aplicado o desconto simplificado mensal de ${formatBRL(table.irrf.simplifiedDiscount)} (supera deduções legais de ${formatBRL(res.legalDeductionsTotal)}), sem somá-los.`
              : `Aplicadas as deduções legais de ${formatBRL(res.legalDeductionsTotal)} (INSS ${formatBRL(res.inss)}${res.dependents > 0 ? ` + ${res.dependents} ${res.dependents === 1 ? "dependente" : "dependentes"} × ${formatBRL(table.irrf.dependentDeduction)} = ${formatBRL(res.dependentsDeduction)}` : ""}).`}{" "}
            Base: {formatBRL(res.grossThirteenth)} − {formatBRL(res.irrfDeductionUsed)} = <strong>{formatBRL(res.irrfBase)}</strong>.
            {res.irrfReductionRule === "isento_ate_5000" && (
              <span> Imposto na tabela ({formatBRL(res.irrfTaxBeforeReduction)}) zerado pela redução 2026 até R$ 5.000,00.</span>
            )}
            {res.irrfReductionRule === "reducao_gradual" && (
              <span> Imposto na tabela ({formatBRL(res.irrfTaxBeforeReduction)}) − redução gradual ({formatBRL(res.irrfMonthlyReduction)}) = {formatBRL(res.irrf)}.</span>
            )}
          </li>
          <li>
            <strong>2ª parcela e saldo restante:</strong> líquido total {formatBRL(res.netTotal)} ({formatBRL(res.grossThirteenth)} − {formatBRL(res.deductionsTotal)} de descontos) − 1ª parcela ({formatBRL(res.firstInstallment)}) = <strong>{formatBRL(res.secondInstallment)}</strong> na 2ª parcela.{" "}
            {res.firstInstallmentAlreadyPaid
              ? `Como a 1ª parcela já foi paga, o saldo restante a receber é ${formatBRL(res.remainingToReceive)} (sem descontar o valor pago novamente).`
              : `Como nenhuma parcela foi recebida ainda, o valor restante a receber corresponde ao líquido total de ${formatBRL(res.remainingToReceive)}.`}
          </li>
        </ol>
      </div>

      <p className="flex gap-2 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
        <span>
          <strong>Aviso de estimativa:</strong> os resultados são estimativas calculadas com base nas tabelas oficiais de INSS e IRRF de {res.referenceYear} e podem variar conforme a remuneração, médias variáveis, faltas injustificadas, pensão alimentícia, convenção coletiva e regras aplicáveis ao contrato de trabalho.
        </span>
      </p>
    </div>
  );
}