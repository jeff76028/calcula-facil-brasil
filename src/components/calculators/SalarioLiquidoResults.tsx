import { AlertCircle, Info } from "lucide-react";
import { formatBRL, formatNumber, formatPercent } from "@/lib/calc";
import { TAX_TABLES_2026 } from "@/lib/taxTables2026";
import type { SalarioLiquidoResult } from "@/lib/salarioLiquido";

export function SalarioLiquidoResults({ res }: { res: SalarioLiquidoResult }) {
  const { inss: inssTable, irrf: irrfTable } = TAX_TABLES_2026;

  const irrfSummary =
    res.irrfReductionRule === "isento_ate_5000"
      ? "Isento pela faixa de redução mensal 2026 (rendimentos tributáveis até R$ 5.000,00)."
      : res.irrfReductionRule === "reducao_gradual"
        ? `Imposto da tabela (${formatBRL(res.irrfTaxBeforeReduction)}) com redução gradual de ${formatBRL(res.irrfMonthlyReduction)} (Lei nº 15.270/2025).`
        : res.irrf > 0
          ? `Alíquota nominal de ${formatPercent(res.irrfNominalRate * 100)} sobre a base de ${formatBRL(res.irrfBase)} (efetiva de ${formatPercent(res.irrfEffectiveRate)}).`
          : "Base de cálculo dentro da faixa isenta da tabela progressiva.";

  return (
    <div aria-live="polite" className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
      <h3 className="font-display text-sm font-bold uppercase tracking-wide text-primary">Resultado estimado</h3>

      {res.deductionsExceededGross && (
        <div role="alert" className="flex gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>O total de descontos informados supera o salário bruto. O salário líquido exibido foi limitado a R$ 0,00.</span>
        </div>
      )}

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-card p-4 shadow-card sm:col-span-2">
          <dt className="text-sm text-muted-foreground">Salário líquido estimado</dt>
          <dd className="mt-1 break-words font-display text-3xl font-extrabold text-foreground">{formatBRL(res.netSalary)}</dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">{res.taxableExtras > 0 ? "Salário bruto total" : "Salário bruto"}</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatBRL(res.grossTotal)}</dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Desconto de INSS ({formatPercent(res.inssEffectiveRate)})</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">− {formatBRL(res.inss)}</dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">
            Desconto de IRRF {res.irrf > 0 ? `(${formatPercent(res.irrfEffectiveRate)})` : "(isento)"}
          </dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">
            {res.irrf > 0 ? `− ${formatBRL(res.irrf)}` : formatBRL(0)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Outros descontos</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">
            {res.otherDeductionsTotal > 0 ? `− ${formatBRL(res.otherDeductionsTotal)}` : formatBRL(0)}
          </dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Total de descontos</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-destructive">− {formatBRL(res.deductionsTotal)}</dd>
        </div>
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-sm text-muted-foreground">Comprometido com descontos</dt>
          <dd className="mt-1 break-words font-display text-xl font-extrabold text-foreground">{formatPercent(res.discountPercentage)}</dd>
        </div>
      </dl>

      <div className="rounded-xl bg-card p-4 shadow-card">
        <h4 className="font-display text-sm font-bold text-foreground">Detalhamento dos descontos</h4>
        <ul className="mt-3 divide-y divide-border text-sm">
          <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
            <div className="min-w-0">
              <p className="font-semibold text-foreground">INSS (tabela progressiva {TAX_TABLES_2026.year})</p>
              <p className="text-xs text-muted-foreground">
                {res.inssHitCeiling
                  ? `Limitado ao teto previdenciário de ${formatBRL(inssTable.ceiling)} (${inssTable.reference}).`
                  : `Calculado progressivamente sobre ${formatBRL(res.inssBase)} (${inssTable.reference}).`}
              </p>
            </div>
            <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(res.inss)}</span>
          </li>
          <li className="flex items-start justify-between gap-3 py-2.5">
            <div className="min-w-0">
              <p className="font-semibold text-foreground">IRRF (tabela progressiva {TAX_TABLES_2026.year})</p>
              <p className="text-xs text-muted-foreground">{irrfSummary}</p>
            </div>
            <span className="shrink-0 font-display font-bold text-destructive">
              {res.irrf > 0 ? `− ${formatBRL(res.irrf)}` : formatBRL(0)}
            </span>
          </li>
          {res.valeTransporte > 0 && (
            <li className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">Vale-transporte</p>
                <p className="text-xs text-muted-foreground">
                  {res.valeTransporteCapped
                    ? `Valor informado (${formatBRL(res.valeTransporteRequested)}) limitado ao teto legal de 6% do salário bruto base (${formatBRL(res.valeTransporteLegalCap)}).`
                    : `Dentro do limite legal de 6% do salário bruto base (${formatBRL(res.valeTransporteLegalCap)}).`}
                </p>
              </div>
              <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(res.valeTransporte)}</span>
            </li>
          )}
          {res.healthPlan > 0 && (
            <li className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">Plano de saúde</p>
                <p className="text-xs text-muted-foreground">Desconto informado em folha (não reduz a base mensal do IRRF).</p>
              </div>
              <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(res.healthPlan)}</span>
            </li>
          )}
          {res.alimony > 0 && (
            <li className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">Pensão alimentícia</p>
                <p className="text-xs text-muted-foreground">Descontada do líquido e considerada nas deduções legais do IRRF.</p>
              </div>
              <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(res.alimony)}</span>
            </li>
          )}
          {res.otherDeductions > 0 && (
            <li className="flex items-start justify-between gap-3 py-2.5 last:pb-0">
              <div className="min-w-0">
                <p className="font-semibold text-foreground">Outros descontos mensais</p>
                <p className="text-xs text-muted-foreground">Demais descontos informados no contracheque.</p>
              </div>
              <span className="shrink-0 font-display font-bold text-destructive">− {formatBRL(res.otherDeductions)}</span>
            </li>
          )}
        </ul>
      </div>

      <div className="rounded-xl bg-card p-4 shadow-card text-sm text-muted-foreground">
        <h4 className="font-display text-sm font-bold text-foreground">Memória de cálculo</h4>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>
            <strong>Remuneração tributável:</strong>{" "}
            {res.taxableExtras > 0
              ? `${formatBRL(res.salary)} (salário) + ${formatBRL(res.taxableExtras)} (adicionais tributáveis) = ${formatBRL(res.grossTotal)}.`
              : `${formatBRL(res.grossTotal)}.`}
          </li>
          <li>
            <strong>INSS progressivo por faixa ({formatBRL(res.inss)}):</strong>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
              {res.inssSlices.map((s) => (
                <li key={s.bracketIndex}>
                  {s.bracketIndex}ª faixa ({formatPercent(s.rate * 100)}): {formatBRL(s.sliceBase)} × {formatPercent(s.rate * 100)} = {formatBRL(s.amount)}
                </li>
              ))}
              {res.inssHitCeiling && <li>Parcela acima de {formatBRL(inssTable.ceiling)} não sofre incidência de INSS (teto).</li>}
            </ul>
          </li>
          <li>
            <strong>IRRF progressivo ({formatBRL(res.irrf)}):</strong>{" "}
            {res.usedSimplifiedDiscount
              ? `Aplicado o desconto simplificado mensal de ${formatBRL(irrfTable.simplifiedDiscount)}, pois supera as deduções legais (${formatBRL(res.legalDeductionsTotal)}), substituindo-as sem duplicidade.`
              : `Aplicadas as deduções legais de ${formatBRL(res.legalDeductionsTotal)} (INSS ${formatBRL(res.inss)}${res.dependents > 0 ? ` + ${res.dependents} ${res.dependents === 1 ? "dependente" : "dependentes"} × ${formatBRL(irrfTable.dependentDeduction)} = ${formatBRL(res.dependentsDeduction)}` : ""}${res.alimony > 0 ? ` + pensão ${formatBRL(res.alimony)}` : ""}), mais vantajosas que o desconto simplificado de ${formatBRL(irrfTable.simplifiedDiscount)}.`}{" "}
            Base de cálculo: {formatBRL(res.grossTotal)} − {formatBRL(res.irrfDeductionUsed)} = <strong>{formatBRL(res.irrfBase)}</strong>.
            {res.irrfSlices.length > 0 && (
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
                {res.irrfSlices.map((s) => (
                  <li key={s.bracketIndex}>
                    {s.bracketIndex}ª faixa ({formatPercent(s.rate * 100)}): {formatBRL(s.sliceBase)} × {formatPercent(s.rate * 100)} = {formatBRL(s.amount)}
                  </li>
                ))}
                <li>
                  Imposto na tabela progressiva: {formatBRL(res.irrfTaxBeforeReduction)}
                  {res.irrfReductionRule === "isento_ate_5000"
                    ? " → redução integral 2026 (rendimento até R$ 5.000,00) = R$ 0,00."
                    : res.irrfReductionRule === "reducao_gradual"
                      ? ` − redução gradual 2026 (${formatBRL(res.irrfMonthlyReduction)}) = ${formatBRL(res.irrf)}.`
                      : "."}
                </li>
              </ul>
            )}
          </li>
          {res.otherDeductionsTotal > 0 && (
            <li>
              <strong>Outros descontos:</strong>{" "}
              {[
                res.valeTransporte > 0 ? `vale-transporte ${formatBRL(res.valeTransporte)}` : null,
                res.healthPlan > 0 ? `plano de saúde ${formatBRL(res.healthPlan)}` : null,
                res.alimony > 0 ? `pensão alimentícia ${formatBRL(res.alimony)}` : null,
                res.otherDeductions > 0 ? `outros ${formatBRL(res.otherDeductions)}` : null,
              ]
                .filter(Boolean)
                .join(" + ")}{" "}
              = <strong>{formatBRL(res.otherDeductionsTotal)}</strong>.
            </li>
          )}
          <li>
            <strong>Salário líquido:</strong> {formatBRL(res.grossTotal)} − {formatBRL(res.deductionsTotal)} (equivalente a{" "}
            {formatNumber(res.discountPercentage, 2)}% de descontos) = <strong>{formatBRL(res.netSalary)}</strong>.
          </li>
        </ol>
      </div>

      <p className="flex gap-2 rounded-xl border border-border bg-card p-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
        <span>
          <strong>Aviso de estimativa:</strong> o resultado é uma estimativa baseada nas tabelas oficiais vigentes de INSS e IRRF de{" "}
          {TAX_TABLES_2026.year} e pode variar conforme a situação individual, convenção coletiva, benefícios, faltas e critérios da folha de pagamento da empresa.
        </span>
      </p>
    </div>
  );
}