import { createContext, useContext } from "react";
import type { AuthSessaoResponse } from "../api/auth";
import type { UsuarioPerfil } from "../api/me";

export interface AuthContextValue {
  usuario: UsuarioPerfil | null;
  carregando: boolean;
  entrar: (accessToken: string, usuarioInicial?: AuthSessaoResponse["usuario"]) => Promise<void>;
  sair: () => Promise<void>;
  atualizarSessao: () => Promise<UsuarioPerfil | null>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }
  return ctx;
}
