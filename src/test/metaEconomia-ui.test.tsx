import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MetaEconomiaCalculator } from "@/components/calculators/MetaEconomiaCalculator";

afterEach(cleanup);
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("meta de economia com atualização automática", () => {
  it("recalcula com prazo anual e taxa anual e restaura unidades ao limpar", () => {
    render(<MetaEconomiaCalculator />);
    fill("Valor total desejado (R$)", "12000");
    fireEvent.click(screen.getByRole("radio", { name: "Anos" }));
    fill("Prazo (anos)", "2");
    fireEvent.click(screen.getByRole("radio", { name: "Anual" }));
    expect(screen.getByText("Quanto guardar por mês").nextElementSibling?.textContent).toMatch(/500,00/);
    fill("Rentabilidade anual estimada (%)", "12");
    expect(screen.getByText("Quanto guardar por mês").nextElementSibling?.textContent).not.toMatch(/500,00/);
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByRole("radio", { name: "Meses" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("radio", { name: "Mensal" })).toHaveAttribute("aria-checked", "true");
  });
  it("atualiza o aporte sem clicar em Calcular e não mantém resultado antigo", () => {
    render(<MetaEconomiaCalculator />);
    fill("Valor total desejado (R$)", "12000");
    fill("Prazo (meses)", "12");
    const label = screen.getByText("Quanto guardar por mês");
    expect(label.nextElementSibling?.textContent).toMatch(/1\.000,00/);
    fill("Valor já guardado (R$)", "2400");
    expect(screen.getByText("Quanto guardar por mês").nextElementSibling?.textContent).toMatch(/800,00/);
    fill("Prazo (meses)", "0");
    expect(screen.queryByText("Quanto guardar por mês")).toBeNull();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
  it("aceita vírgula e ponto e recalcula ao mudar o momento do depósito", () => {
    render(<MetaEconomiaCalculator />);
    fill("Valor total desejado (R$)", "100,00");
    fill("Prazo (meses)", "1");
    fill("Rentabilidade mensal estimada (%)", "10.0");
    expect(screen.getByText("Quanto guardar por mês").nextElementSibling?.textContent).toMatch(/100,00/);
    fireEvent.click(screen.getByRole("radio", { name: "Início do mês" }));
    expect(screen.getByText("Quanto guardar por mês").nextElementSibling?.textContent).toMatch(/90,91/);
    expect(screen.getByText("Patrimônio final projetado").nextElementSibling?.textContent).toMatch(/100,00/);
  });
  it("valida obrigatórios, entradas inválidas e limpa os resultados", () => {
    render(<MetaEconomiaCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Calcular meta" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    fill("Valor total desejado (R$)", "abc");
    expect(screen.getByRole("alert").textContent).toContain("não é um número válido");
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("radio", { name: "Final do mês" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByLabelText("Valor total desejado (R$)")).toHaveValue("");
  });
});