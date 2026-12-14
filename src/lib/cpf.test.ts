import { describe, expect, it } from "vitest";
import { formatarCpf, limparCpf, mascararCpf, validarCpf } from "./cpf";

describe("lib/cpf", () => {
  it("limpa caracteres não numéricos e limita a 11 dígitos", () => {
    expect(limparCpf("529.982.247-25")).toBe("52998224725");
    expect(limparCpf("52998224725999")).toBe("52998224725");
  });

  it("aplica máscara 000.000.000-00 progressivamente", () => {
    expect(formatarCpf("52")).toBe("52");
    expect(formatarCpf("5299")).toBe("529.9");
    expect(formatarCpf("5299822")).toBe("529.982.2");
    expect(formatarCpf("52998224725")).toBe("529.982.247-25");
  });

  it("valida CPFs válidos com e sem pontuação", () => {
    expect(validarCpf("52998224725")).toBe(true);
    expect(validarCpf("529.982.247-25")).toBe(true);
    expect(validarCpf("01234567890")).toBe(true);
  });

  it.each([
    "00000000000",
    "111.111.111-11",
    "99999999999",
    "52998224724",
    "52998224715",
    "1234567890",
    "abc52998224725",
    "",
  ])("rejeita CPF inválido (%s)", (invalido) => {
    expect(validarCpf(invalido)).toBe(false);
  });

  it("mascara CPF no formato *.456.789-", () => {
    expect(mascararCpf("12345678901")).toBe("*.456.789-");
  });
});
