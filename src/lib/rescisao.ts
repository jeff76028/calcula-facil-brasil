/** Cálculo estimado de rescisão trabalhista (CLT + tabelas INSS/IRRF 2026). Tudo no navegador. */
import { parseNumber, type Parsed } from "./calc";

export type TerminationType = "sem_justa_causa" | "pedido_demissao" | "justa_causa" | "acordo" | "termino_contrato";
export type NoticeType = "trabalhado" | "indenizado" | "nao_cumprido";

export interface RescisaoInput {
  salary: number;
  admissionDate: string; // YYYY-MM-DD
  terminationDate: string; // YYYY-MM-DD
  terminationType: TerminationType;
  noticeType: NoticeType;
  hasOverdueVacation: boolean;
  overdueVacationPeriods: number;
}

export interface VerbaItem {
  label: string;
  value: number;
  detail: string;
}

export interface RescisaoResult {
  earnings: VerbaItem[];
  deductions: VerbaItem[];
  grossTotal: number;
  deductionsTotal: number;
  netTotal: number;
  deductionsExceededGross: boolean;
  fgts: {
    estimatedBalance: number;
    fineRate: number;
    fineAmount: number;
    withdrawalNote: string;
  };
  meta: {
    completeYears: number;
    noticeDays: number;
    projectedDate: string | null;
    avos13: number;
    avosFerias: number;
    workedDaysInMonth: number;
    daysInTerminationMonth: number;
  };
}

interface YMD { y: number; m: number; d: number }

const round2 = (n: number) => Math.round((n + 1e-10) * 100) / 100;
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const toUTC = (x: YMD) => Date.UTC(x.y, x.m - 1, x.d);
const cmpYMD = (a: YMD, b: YMD) => toUTC(a) - toUTC(b);
const diffDays = (a: YMD, b: YMD) => Math.round((toUTC(b) - toUTC(a)) / 86_400_000);

export function parseYMD(iso: string): YMD | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null;
  return { y, m: mo, d };
}

function formatYMD(x: YMD) {
  return `${String(x.d).padStart(2, "0")}/${String(x.m).padStart(2, "0")}/${x.y}`;
}

function addDays(x: YMD, days: number): YMD {
  const dt = new Date(Date.UTC(x.y, x.m - 1, x.d + days));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

function addMonthsClamped(x: YMD, months: number): YMD {
  const total = (x.y * 12 + (x.m - 1)) + months;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  return { y, m, d: Math.min(x.d, daysInMonth(y, m)) };
}

/** Interpreta valor monetário pt-BR (ex.: "3.000", "3.000,50", "3000.50", "R$ 4.500"). */
export function parseMoney(raw: string, label = "O valor"): Parsed {
  const cleaned = raw.trim().replace(/\s/g, "").replace(/^R\$/i, "");
  if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    return parseNumber(cleaned.replace(/\./g, ""), label);
  }
  return parseNumber(raw, label);
}

/** INSS progressivo 2026 (Portaria Interministerial MPS/MF nº 13/2026). */
export function calcINSS2026(base: number): number {
  if (base <= 0) return 0;
  const brackets: [number, number][] = [
    [1621.0, 0.075],
    [2902.84, 0.09],
    [4354.27, 0.12],
    [8475.55, 0.14],
  ];
  let total = 0;
  let prev = 0;
  for (const [limit, rate] of brackets) {
    if (base <= prev) break;
    const slice = Math.min(base, limit) - prev;
    total += slice * rate;
    prev = limit;
  }
  return round2(total);
}

/**
 * IRRF mensal 2026: tabela progressiva (Lei 15.191/2025), desconto simplificado de R$ 607,20
 * (quando mais vantajoso que o INSS) e tabela de redução mensal (Lei 15.270/2025: isenção até R$ 5.000
 * e redução linear até R$ 7.350). Sem dependentes/pensão.
 */
export function calcIRRF2026(taxableGross: number, inss: number): number {
  if (taxableGross <= 0 || taxableGross <= 5000) return 0;
  const deduction = Math.max(inss, 607.2);
  const base = Math.max(0, taxableGross - deduction);
  let tax = 0;
  if (base <= 2428.8) tax = 0;
  else if (base <= 2826.65) tax = base * 0.075 - 182.16;
  else if (base <= 3751.05) tax = base * 0.15 - 394.16;
  else if (base <= 4664.68) tax = base * 0.225 - 675.49;
  else tax = base * 0.275 - 908.73;
  tax = Math.max(0, tax);
  if (taxableGross <= 7350) {
    const reduction = Math.max(0, 978.62 - 0.133145 * taxableGross);
    tax = Math.max(0, tax - reduction);
  }
  return round2(tax);
}

function completeYears(start: YMD, end: YMD): number {
  let years = end.y - start.y;
  if (end.m < start.m || (end.m === start.m && end.d < start.d)) years--;
  return Math.max(0, years);
}

/** Conta avos de 13º (fração >= 15 dias no mês) desde 01/01 do ano de saída (ou admissão) até refDate. */
function countAvos13(admission: YMD, termDate: YMD, refDate: YMD): number {
  const yearStart: YMD = { y: termDate.y, m: 1, d: 1 };
  const start = cmpYMD(admission, yearStart) > 0 ? admission : yearStart;
  let avos = 0;
  let y = start.y, m = start.m;
  while (y < refDate.y || (y === refDate.y && m <= refDate.m)) {
    const firstDay = y === start.y && m === start.m ? start.d : 1;
    const lastDay = y === refDate.y && m === refDate.m ? refDate.d : daysInMonth(y, m);
    if (lastDay - firstDay + 1 >= 15) avos++;
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return avos;
}

/** Conta avos de férias proporcionais no período aquisitivo atual (fração >= 15 dias = +1 avo). */
function countAvosFerias(admission: YMD, termDate: YMD, refDate: YMD): number {
  const annThisYear: YMD = { y: termDate.y, m: admission.m, d: Math.min(admission.d, daysInMonth(termDate.y, admission.m)) };
  const periodStart = cmpYMD(annThisYear, termDate) <= 0
    ? annThisYear
    : { y: termDate.y - 1, m: admission.m, d: Math.min(admission.d, daysInMonth(termDate.y - 1, admission.m)) };
  let fullMonths = 0;
  while (cmpYMD(addMonthsClamped(periodStart, fullMonths + 1), refDate) <= 0) {
    fullMonths++;
  }
  const remStart = addMonthsClamped(periodStart, fullMonths);
  const remDays = diffDays(remStart, refDate) + 1;
  return fullMonths + (remDays >= 15 ? 1 : 0);
}

/** Estima o saldo de FGTS acumulado (8% ao mês + 13ºs anteriores + verbas rescisórias com FGTS). */
function estimateFgtsBalance(admission: YMD, termDate: YMD, salary: number, rescisaoFgtsBase: number): number {
  let priorYearMonths = 0;
  let sameYearPriorMonths = 0;
  let y = admission.y, m = admission.m;
  while (y < termDate.y || (y === termDate.y && m < termDate.m)) {
    const firstDay = y === admission.y && m === admission.m ? admission.d : 1;
    const dim = daysInMonth(y, m);
    const frac = (dim - firstDay + 1) / dim;
    if (y < termDate.y) priorYearMonths += frac;
    else sameYearPriorMonths += frac;
    m++;
    if (m > 12) { m = 1; y++; }
  }
  const priorDeposits = (priorYearMonths * (13 / 12) + sameYearPriorMonths) * salary * 0.08;
  const rescisaoDeposits = rescisaoFgtsBase * 0.08;
  return round2(priorDeposits + rescisaoDeposits);
}

export function calculateRescisao(input: RescisaoInput): RescisaoResult {
  const adm = parseYMD(input.admissionDate)!;
  const term = parseYMD(input.terminationDate)!;
  const { salary, terminationType: type, noticeType } = input;

  const years = completeYears(adm, term);
  const proportionalNoticeDays = Math.min(90, 30 + years * 3);
  const hasNoticeProjection =
    noticeType === "indenizado" && (type === "sem_justa_causa" || type === "acordo");
  const refDate = hasNoticeProjection ? addDays(term, proportionalNoticeDays) : term;

  // 1. Saldo de salário
  const dim = daysInMonth(term.y, term.m);
  const sameMonth = adm.y === term.y && adm.m === term.m;
  const workedDays = sameMonth ? term.d - adm.d + 1 : term.d;
  const saldoSalario = round2((salary / dim) * workedDays);

  const earnings: VerbaItem[] = [
    {
      label: "Saldo de salário",
      value: saldoSalario,
      detail: `${workedDays} de ${dim} dias trabalhados no mês de desligamento.`,
    },
  ];

  // 2. Aviso prévio indenizado (quando pago pela empresa)
  let avisoPago = 0;
  let avisoDescontado = 0;
  if (type === "sem_justa_causa" && noticeType === "indenizado") {
    avisoPago = round2((salary / 30) * proportionalNoticeDays);
    earnings.push({
      label: "Aviso prévio indenizado",
      value: avisoPago,
      detail: `${proportionalNoticeDays} dias (30 dias + 3 por ano completo; projeção até ${formatYMD(refDate)}).`,
    });
  } else if (type === "acordo" && noticeType === "indenizado") {
    avisoPago = round2(((salary / 30) * proportionalNoticeDays) * 0.5);
    earnings.push({
      label: "Aviso prévio indenizado (50%)",
      value: avisoPago,
      detail: `Metade de ${proportionalNoticeDays} dias pela regra do acordo (art. 484-A da CLT); projeção até ${formatYMD(refDate)}.`,
    });
  } else if (type === "pedido_demissao" && noticeType === "nao_cumprido") {
    avisoDescontado = round2(salary);
  }

  // 3. 13º salário proporcional
  const entitled13 = type !== "justa_causa";
  const avos13 = entitled13 ? countAvos13(adm, term, refDate) : 0;
  const decimoTerceiro = entitled13 ? round2((salary / 12) * avos13) : 0;
  if (entitled13 && decimoTerceiro > 0) {
    earnings.push({
      label: "13º salário proporcional",
      value: decimoTerceiro,
      detail: `${avos13}/12 avos no ano${hasNoticeProjection ? " (incluindo projeção do aviso prévio)" : ""}; meses com 15 dias ou mais.`,
    });
  }

  // 4. Férias vencidas (devidas em todas as modalidades, se houver)
  const overduePeriods = input.hasOverdueVacation ? Math.max(0, Math.floor(input.overdueVacationPeriods)) : 0;
  const feriasVencidas = round2(salary * overduePeriods);
  if (feriasVencidas > 0) {
    earnings.push({
      label: `Férias vencidas (${overduePeriods} ${overduePeriods === 1 ? "período" : "períodos"})`,
      value: feriasVencidas,
      detail: `${overduePeriods} × salário bruto mensal.`,
    });
  }

  // 5. Férias proporcionais
  const entitledPropVac = type !== "justa_causa";
  const avosFerias = entitledPropVac ? countAvosFerias(adm, term, refDate) : 0;
  const feriasProporcionais = entitledPropVac ? round2((salary / 12) * avosFerias) : 0;
  if (entitledPropVac && feriasProporcionais > 0) {
    earnings.push({
      label: "Férias proporcionais",
      value: feriasProporcionais,
      detail: `${avosFerias}/12 avos no período aquisitivo${hasNoticeProjection ? " (com projeção do aviso prévio)" : ""}; fração de 15 dias ou mais conta 1 avo.`,
    });
  }

  // 6. Adicional de 1/3 sobre férias
  const tercoFerias = round2((feriasVencidas + feriasProporcionais) / 3);
  if (tercoFerias > 0) {
    earnings.push({
      label: "Adicional de 1/3 sobre férias",
      value: tercoFerias,
      detail: "1/3 constitucional sobre as férias vencidas e proporcionais indenizadas (isento de INSS e IRRF).",
    });
  }

  // 7. FGTS estimado (separado) e Multa do FGTS (quando aplicável)
  const fgtsBaseRescisao = saldoSalario + decimoTerceiro + avisoPago;
  const estimatedFgts = estimateFgtsBalance(adm, term, salary, fgtsBaseRescisao);
  const fineRate = type === "sem_justa_causa" ? 0.4 : type === "acordo" ? 0.2 : 0;
  const fineAmount = fineRate > 0 ? round2(estimatedFgts * fineRate) : 0;
  if (fineAmount > 0) {
    earnings.push({
      label: `Multa do FGTS (${fineRate * 100}%)`,
      value: fineAmount,
      detail: `${fineRate * 100}% sobre o saldo estimado de FGTS (depositada pela empresa na conta do FGTS).`,
    });
  }

  const withdrawalNote =
    type === "sem_justa_causa"
      ? "Na demissão sem justa causa, há direito ao saque integral do FGTS + multa de 40%."
      : type === "acordo"
        ? "Na rescisão por acordo, é possível sacar até 80% do saldo do FGTS (incluindo a multa de 20%)."
        : type === "termino_contrato"
          ? "No término regular de contrato por prazo determinado, há direito ao saque do FGTS, sem multa."
          : "Nesta modalidade não há saque imediato do FGTS por motivo da rescisão nem multa rescisória.";

  // 8. Descontos estimados (INSS 2026 e IRRF 2026 separados para salário e 13º + aviso não cumprido)
  const deductions: VerbaItem[] = [];
  const inssSalario = calcINSS2026(saldoSalario);
  if (inssSalario > 0) {
    deductions.push({
      label: "INSS sobre saldo de salário",
      value: inssSalario,
      detail: "Tabela progressiva 2026 (7,5% a 14%, teto R$ 8.475,55).",
    });
  }
  const inss13 = calcINSS2026(decimoTerceiro);
  if (inss13 > 0) {
    deductions.push({
      label: "INSS sobre 13º proporcional",
      value: inss13,
      detail: "Cálculo separado do saldo de salário pela tabela progressiva 2026.",
    });
  }
  const irrfSalario = calcIRRF2026(saldoSalario, inssSalario);
  if (irrfSalario > 0) {
    deductions.push({
      label: "IRRF sobre saldo de salário",
      value: irrfSalario,
      detail: "Tabela mensal 2026 com isenção até R$ 5.000 e redução gradual até R$ 7.350 (sem dependentes).",
    });
  }
  const irrf13 = calcIRRF2026(decimoTerceiro, inss13);
  if (irrf13 > 0) {
    deductions.push({
      label: "IRRF sobre 13º proporcional",
      value: irrf13,
      detail: "Tributação exclusiva na fonte pela tabela 2026 (calculada separadamente).",
    });
  }
  if (avisoDescontado > 0) {
    deductions.push({
      label: "Desconto de aviso prévio não cumprido",
      value: avisoDescontado,
      detail: "Equivalente a 30 dias de salário por falta de cumprimento no pedido de demissão (art. 487, §2º, CLT).",
    });
  }

  const grossTotal = round2(earnings.reduce((s, i) => s + i.value, 0));
  const deductionsTotal = round2(deductions.reduce((s, i) => s + i.value, 0));
  const deductionsExceededGross = deductionsTotal > grossTotal;
  const netTotal = round2(Math.max(0, grossTotal - deductionsTotal));

  return {
    earnings,
    deductions,
    grossTotal,
    deductionsTotal,
    netTotal,
    deductionsExceededGross,
    fgts: { estimatedBalance: estimatedFgts, fineRate, fineAmount, withdrawalNote },
    meta: {
      completeYears: years,
      noticeDays: hasNoticeProjection ? proportionalNoticeDays : noticeType === "nao_cumprido" && type === "pedido_demissao" ? 30 : 0,
      projectedDate: hasNoticeProjection ? formatYMD(refDate) : null,
      avos13,
      avosFerias,
      workedDaysInMonth: workedDays,
      daysInTerminationMonth: dim,
    },
  };
}