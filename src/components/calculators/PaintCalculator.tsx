import { useState, type FormEvent } from "react";
import { NumField, Actions, ErrorBox, Results, ModeSwitch } from "./shared";
import { parseNumber, formatNumber, paintNeeded } from "@/lib/calc";

type Coats = "1" | "2" | "3";
type Out = ReturnType<typeof paintNeeded> & {
  wallLength: number;
  wallHeight: number;
  wallCount: number;
  coats: number;
  coverage: number;
};

const INITIAL = { length: "", height: "", walls: "", openings: "", coverage: "10" };

export function PaintCalculator() {
  const [f, setF] = useState(INITIAL);
  const [coats, setCoats] = useState<Coats>("2");
  const [errors, setErrors] = useState<string[]>([]);
  const [res, setRes] = useState<Out | null>(null);

  const set = (k: keyof typeof INITIAL) => (v: string) => {
    setF((s) => ({ ...s, [k]: v }));
    setRes(null);
  };
  const m2 = (n: number) => `${formatNumber(n, 2)} m²`;
  const litersText = (n: number, maxDigits = 2) =>
    `${formatNumber(n, maxDigits)} ${n === 1 ? "litro" : "litros"}`;

  function submit(e: FormEvent) {
    e.preventDefault();
    const errs: string[] = [];

    const pLen = parseNumber(f.length, "O comprimento de cada parede");
    const length = pLen.ok ? pLen.value : undefined;
    if (!pLen.ok) errs.push(pLen.error);
    else if (pLen.value <= 0) errs.push("O comprimento de cada parede deve ser maior que zero.");

    const pHeight = parseNumber(f.height, "A altura das paredes");
    const height = pHeight.ok ? pHeight.value : undefined;
    if (!pHeight.ok) errs.push(pHeight.error.replace("está vazio", "está vazia"));
    else if (pHeight.value <= 0) errs.push("A altura das paredes deve ser maior que zero.");

    const pWalls = parseNumber(f.walls, "A quantidade de paredes");
    const walls = pWalls.ok ? pWalls.value : undefined;
    if (!pWalls.ok) errs.push(pWalls.error.replace("está vazio", "está vazia"));
    else if (pWalls.value <= 0) errs.push("A quantidade de paredes deve ser maior que zero.");
    else if (!Number.isInteger(pWalls.value)) errs.push("A quantidade de paredes deve ser um número inteiro.");

    let openings: number | undefined = 0;
    if (f.openings.trim() !== "") {
      const pOpen = parseNumber(f.openings, "A área de portas e janelas");
      if (!pOpen.ok) {
        errs.push(pOpen.error.replace("está vazio", "está vazia"));
        openings = undefined;
      } else if (pOpen.value < 0) {
        errs.push("A área de portas e janelas não pode ser negativa.");
        openings = undefined;
      } else {
        openings = pOpen.value;
      }
    }

    const pCov = parseNumber(f.coverage, "O rendimento da tinta");
    const coverage = pCov.ok ? pCov.value : undefined;
    if (!pCov.ok) errs.push(pCov.error);
    else if (pCov.value <= 0) errs.push("O rendimento da tinta deve ser maior que zero.");

    if (
      length !== undefined && length > 0 &&
      height !== undefined && height > 0 &&
      walls !== undefined && walls > 0 && Number.isInteger(walls) &&
      openings !== undefined && openings >= 0
    ) {
      const totalArea = length * height * walls;
      if (openings >= totalArea) {
        errs.push("A área de portas e janelas deve ser menor que a área total das paredes.");
      }
    }

    setErrors(errs);
    if (errs.length || length === undefined || height === undefined || walls === undefined || openings === undefined || coverage === undefined) {
      setRes(null);
      return;
    }

    const c = Number(coats);
    setRes({
      ...paintNeeded(length, height, walls, openings, c, coverage),
      wallLength: length,
      wallHeight: height,
      wallCount: walls,
      coats: c,
      coverage,
    });
  }

  const clear = () => {
    setF(INITIAL);
    setCoats("2");
    setErrors([]);
    setRes(null);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <fieldset className="rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Medidas das paredes</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumField id="tinta-comp" label="Comprimento de cada parede" suffix="m" placeholder="Ex.: 4" value={f.length} onChange={set("length")} />
          <NumField id="tinta-alt" label="Altura das paredes" suffix="m" placeholder="Ex.: 2,5" value={f.height} onChange={set("height")} />
          <NumField id="tinta-qtd" label="Quantidade de paredes" placeholder="Ex.: 4" value={f.walls} onChange={set("walls")} />
          <NumField id="tinta-desc" label="Portas e janelas a descontar (opcional)" suffix="m²" placeholder="Ex.: 0" value={f.openings} onChange={set("openings")} hint="Deixe em branco ou digite 0 se não houver descontos." />
        </div>
      </fieldset>

      <fieldset className="space-y-4 rounded-xl border border-border bg-card p-4">
        <legend className="px-1 font-display font-bold text-foreground">Aplicação e tinta</legend>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Número de demãos</p>
          <ModeSwitch
            label="Número de demãos"
            value={coats}
            onChange={(x) => { setCoats(x); setRes(null); }}
            options={[
              { value: "1", label: "1 demão" },
              { value: "2", label: "2 demãos" },
              { value: "3", label: "3 demãos" },
            ]}
          />
        </div>
        <NumField
          id="tinta-rend"
          label="Rendimento da tinta (m² por litro por demão)"
          suffix="m²/L"
          placeholder="Ex.: 10"
          value={f.coverage}
          onChange={set("coverage")}
          hint="Valor inicial de 10 m²/L. Confira o rendimento indicado na embalagem do fabricante."
        />
      </fieldset>

      <Actions onClear={clear} />
      <ErrorBox errors={errors} />

      {res && (
        <Results
          items={[
            { label: "Quantidade estimada de tinta", value: litersText(res.liters, 2), highlight: true },
            { label: "Estimativa arredondada para cima", value: litersText(res.roundedLiters, 0) },
            { label: "Área total das paredes", value: m2(res.wallArea) },
            { label: "Área descontada (portas e janelas)", value: m2(res.openingsArea) },
            { label: "Área efetiva a pintar", value: m2(res.paintArea) },
            { label: "Número de demãos", value: `${res.coats} ${res.coats === 1 ? "demão" : "demãos"}` },
            { label: "Rendimento utilizado", value: `${formatNumber(res.coverage, 2)} m²/L` },
          ]}
          explanation={
            <div className="space-y-3">
              <ol className="list-decimal space-y-1 pl-5">
                <li>
                  Área total das paredes: {formatNumber(res.wallLength, 2)} × {formatNumber(res.wallHeight, 2)} × {formatNumber(res.wallCount, 0)} = {m2(res.wallArea)}
                </li>
                <li>
                  Área efetiva a pintar: {m2(res.wallArea)} − {m2(res.openingsArea)} = {m2(res.paintArea)}
                </li>
                <li>
                  Tinta necessária: ({m2(res.paintArea)} × {res.coats}) ÷ {formatNumber(res.coverage, 2)} m²/L = <strong>{litersText(res.liters, 2)}</strong>
                  {res.roundedLiters !== res.liters && <> (arredondado para cima: <strong>{litersText(res.roundedLiters, 0)}</strong>)</>}
                </li>
              </ol>
              <p className="rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
                <strong>Atenção:</strong> o rendimento real varia conforme a marca, o tipo de tinta, a superfície e a forma de aplicação. Confira sempre o rendimento informado pelo fabricante na embalagem.
              </p>
            </div>
          }
        />
      )}
    </form>
  );
}