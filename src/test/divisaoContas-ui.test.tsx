import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DivisaoContasCalculator } from "@/components/calculators/DivisaoContasCalculator";

afterEach(cleanup);
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("calculadora de divisão de contas", () => {
  it("calcula a divisão igualitária e limpa todos os modos e campos", () => {
    render(<DivisaoContasCalculator />);
    fill("Valor total da conta (R$)", "300");
    fill("Número de participantes", "5");
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getAllByText("R$ 60,00").length).toBe(5);
    fireEvent.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.getByLabelText("Valor total da conta (R$)")).toHaveValue("");
    expect(screen.getByLabelText("Número de participantes")).toHaveValue("2");
    expect(screen.queryByText("Resultado da divisão")).toBeNull();
  });

  it("aceita vírgula, distribui os centavos e mantém a soma exata", () => {
    render(<DivisaoContasCalculator />);
    fill("Valor total da conta (R$)", "100,00");
    fill("Número de participantes", "3");
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getByText("R$ 33,34")).toBeInTheDocument();
    expect(screen.getAllByText("R$ 33,33").length).toBe(2);
    expect(screen.getByText(/A soma dos pagamentos é exatamente/)).toBeInTheDocument();
  });

  it("mostra a diferença personalizada e só conclui quando os valores fecham", () => {
    render(<DivisaoContasCalculator />);
    fill("Valor total da conta (R$)", "300");
    fireEvent.click(screen.getByRole("radio", { name: "Divisão personalizada" }));
    fill("Nome do participante 1 (opcional)", "Ana");
    fill("Valor de Ana (R$)", "200");
    fill("Valor de Participante 2 (R$)", "50");
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getByRole("alert").textContent).toMatch(/Faltam R\$\s*50,00/);
    expect(screen.queryByText("Resultado da divisão")).toBeNull();
    fill("Valor de Participante 2 (R$)", "100");
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getByText("Resultado da divisão")).toBeInTheDocument();
    expect(screen.getByText("Ana")).toBeInTheDocument();
  });

  it("adiciona e remove participantes, mantendo o campo de quantidade sincronizado", () => {
    render(<DivisaoContasCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Adicionar participante" }));
    expect(screen.getByLabelText("Número de participantes")).toHaveValue("3");
    expect(screen.getByLabelText("Nome do participante 3 (opcional)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Remover participante 3" }));
    expect(screen.getByLabelText("Número de participantes")).toHaveValue("2");
    expect(screen.queryByLabelText("Nome do participante 3 (opcional)")).toBeNull();
  });

  it("valida vazios, inválidos, negativos e quantidade zero", () => {
    render(<DivisaoContasCalculator />);
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getByRole("alert").textContent).toContain("está vazio");
    fill("Valor total da conta (R$)", "abc");
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getByRole("alert").textContent).toContain("não é um número válido");
    fill("Valor total da conta (R$)", "100");
    fill("Desconto (R$)", "-1");
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getByRole("alert").textContent).toContain("zero ou maior");
    fill("Desconto (R$)", "0");
    fill("Número de participantes", "0");
    fireEvent.click(screen.getByRole("button", { name: "Calcular divisão" }));
    expect(screen.getByRole("alert").textContent).toContain("maior que zero");
  });
});
