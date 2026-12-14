import { describe, expect, it } from "vitest";
import { safeFrom } from "./safe-from";

describe("lib/safe-from", () => {
  it("aceita caminhos internos começando com uma única barra", () => {
    expect(safeFrom("/checkout")).toBe("/checkout");
    expect(safeFrom("/perfil?aba=dados")).toBe("/perfil?aba=dados");
    expect(safeFrom("/festas/calourada#topo")).toBe("/festas/calourada#topo");
  });

  it.each([
    undefined,
    null,
    "",
    "   ",
    "//evil.com",
    "//evil.com/login",
    "/\\evil.com",
    "https://evil.com",
    "http://localhost:3000",
    "javascript:alert(1)",
    "perfil",
  ])("faz fallback para / quando o caminho é inseguro ou inválido (%s)", (valor) => {
    expect(safeFrom(valor)).toBe("/");
  });
});
