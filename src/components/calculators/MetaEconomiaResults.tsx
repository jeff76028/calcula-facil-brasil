import { formatBRL, formatNumber } from "@/lib/calc";
import type { SavingsGoalResult } from "@/lib/metaEconomia";
import { Results } from "./shared";

function SavingsChart({ result }: { result: SavingsGoalResult }) {
  // Sample only the drawing; every month remains available in the schedule.
  const stride = Math.max(1, Math.ceil(result.months / 120));
  const points = [{ month: 0, invested: result.initial, balance: result.initial }, ...result.rows.filter((row) => row.month % stride === 0 || row.month === result.months)];
  const maximum = Math.max(result.balance, result.goal, 1);
  const x = (month: number) => 12 + (month / result.months) * 456;
  const y = (value: number) => 190 - (value / maximum) * 170;
  const investedLine = points.map((p) => `${x(p.month)},${y(p.invested)}`).join(" ");
  const totalLine = points.map((p) => `${x(p.month)},${y(p.balance)}`).join(" ");
  const reverseInvested = [...points].reverse().map((p) => `${x(p.month)},${y(p.invested)}`).join(" ");
  return (
    <figure className="min-w-0 space-y-3">
      <figcaption className="font-display text-lg font-bold">Evolução do patrimônio</figcaption>
      <p className="break-words text-sm text-muted-foreground">De {formatBRL(result.initial)} a {formatBRL(result.balance)} em {formatNumber(result.months)} meses.</p>
      <svg viewBox="0 0 480 220" role="img" aria-label={`Patrimônio projetado em ${result.months} meses: ${formatBRL(result.balance)}; rendimentos: ${formatBRL(result.earnings)}`} className="block aspect-[24/11] w-full">
        <line x1="12" y1="190" x2="468" y2="190" className="stroke-border" />
        <polygon points={`12,190 ${investedLine} 468,190`} className="fill-primary/15" />
        <polygon points={`${totalLine} ${reverseInvested}`} className="fill-teal/30" />
        <polyline points={investedLine} fill="none" className="stroke-primary" strokeWidth="2" />
        <polyline points={totalLine} fill="none" className="stroke-teal-strong" strokeWidth="3" />
        <text x="12" y="212" className="fill-muted-foreground text-xs">Mês 0</text>
        <text x="468" y="212" textAnchor="end" className="fill-muted-foreground text-xs">Mês {result.months}</text>
      </svg>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-sm bg-primary" />Saldo inicial + aportes</span>
        <span className="flex items-center gap-2"><span aria-hidden className="h-3 w-3 rounded-sm bg-teal" />Rendimentos acumulados</span>
      </div>
    </figure>
  );
}

export function MetaEconomiaResults({ result, name }: { result: SavingsGoalResult; name: string }) {
  return (
    <div className="min-w-0 space-y-6">
      {name.trim() && <h3 className="break-words font-display text-xl font-bold text-primary">Meta: {name.trim()}</h3>}
      {(result.alreadyReached || result.initialSuffices) && (
        <p role="status" className="rounded-lg border border-teal/30 bg-teal-soft p-4 text-sm text-foreground">
          {result.alreadyReached ? "Sua meta já foi atingida! Não é necessário fazer novos aportes." : "Com a rentabilidade estimada, seu saldo inicial já alcança a meta nesse prazo, sem novos aportes."}
        </p>
      )}
      <Results items={[
        { label: "Quanto guardar por mês", value: formatBRL(result.monthlyDeposit), highlight: true },
        { label: "Valor que ainda falta", value: formatBRL(result.remaining) },
        { label: "Total em novos aportes", value: formatBRL(result.contributions) },
        { label: "Rendimento estimado acumulado", value: formatBRL(result.earnings) },
        { label: "Patrimônio final projetado", value: formatBRL(result.balance) },
      ]} explanation={
        <div className="space-y-2">
          <h3 className="font-display font-bold text-foreground">Memória de cálculo</h3>
          <p>Meta de {formatBRL(result.goal)}, saldo inicial de {formatBRL(result.initial)} e prazo de {formatNumber(result.months)} meses, com {formatNumber(result.ratePct, 6)}% ao mês.</p>
          {result.ratePct === 0
            ? <p>Aporte mensal = ({formatBRL(result.goal)} − {formatBRL(result.initial)}) ÷ {result.months} = {formatBRL(result.monthlyDeposit)}.</p>
            : <p>Aporte mensal = máximo de zero e (Meta − Saldo inicial × (1 + i)ⁿ) ÷ {result.timing === "inicio" ? "([(1 + i)ⁿ − 1] ÷ i × (1 + i))" : "([(1 + i)ⁿ − 1] ÷ i)"}. Aqui, i = {formatNumber(result.ratePct / 100, 10)} e n = {result.months}.</p>}
          <p>Patrimônio final = saldo inicial + novos aportes + rendimentos. Depósitos no {result.timing === "inicio" ? "início" : "final"} de cada mês.</p>
          <p>Valores exibidos com duas casas decimais; o cálculo mantém precisão interna. Pode haver diferença de centavos ao somar valores arredondados ou ao depositar apenas o valor mensal exibido.</p>
        </div>
      } />
      <SavingsChart result={result} />
      <section className="min-w-0 space-y-3" aria-labelledby="meta-evolucao">
        <h3 id="meta-evolucao" className="font-display text-lg font-bold">Evolução mensal</h3>
        <ol aria-label="Evolução mensal da meta" tabIndex={0} className="grid max-h-[32rem] min-w-0 gap-3 overflow-y-auto md:hidden">
          {result.rows.map((row) => (
            <li key={row.month} className="min-w-0 rounded-lg border border-border bg-card p-4">
              <h4 className="mb-3 font-semibold">Mês {row.month}</h4>
              <dl className="grid min-w-0 gap-2 text-sm">
                {([ ["Saldo inicial", row.opening], ["Aporte realizado", row.deposit], ["Rendimentos do período", row.interest], ["Saldo acumulado", row.balance] ] as const).map(([label, value]) => (
                  <div key={label} className="grid min-w-0 grid-cols-2 gap-3">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="min-w-0 break-words text-right font-semibold tabular-nums">{formatBRL(value)}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
        <div tabIndex={0} role="region" aria-label="Tabela de evolução mensal" className="hidden max-h-[32rem] min-w-0 overflow-auto rounded-lg border border-border md:block">
          <table className="w-full table-fixed text-sm">
            <caption className="sr-only">Evolução mensal da meta de economia</caption>
            <thead className="sticky top-0 bg-muted text-left"><tr>
              {["Mês", "Saldo inicial", "Aporte realizado", "Rendimentos do período", "Saldo acumulado"].map((label) => <th key={label} scope="col" className="break-words px-2 py-3 font-semibold">{label}</th>)}
            </tr></thead>
            <tbody>{result.rows.map((row) => <tr key={row.month} className="border-t border-border tabular-nums">
              <th scope="row" className="px-2 py-3 text-left">{row.month}</th>
              {[row.opening, row.deposit, row.interest, row.balance].map((value, index) => <td key={index} className="break-words px-2 py-3">{formatBRL(value)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </section>
      <p className="text-sm text-muted-foreground">Projeção com rentabilidade mensal constante, sem impostos, tarifas ou inflação. Rendimentos não são garantidos; revise seu plano quando sua situação mudar.</p>
    </div>
  );
}