/**
 * Garante que o redirecionamento pós-login só navegue para rotas internas do app.
 * Rejeita URLs externas, protocol-relative (`//evil.com`) ou strings com controle.
 */
export function safeFrom(path?: string | null): string {
  if (!path) return "/";
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "/";
  }
  return trimmed;
}
