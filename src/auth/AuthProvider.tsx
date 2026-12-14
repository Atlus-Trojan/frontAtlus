import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { logout as logoutApi, type AuthSessaoResponse } from "../api/auth";
import { refreshSessao, setAccessToken, setOnSessaoExpirada } from "../api/client";
import { buscarMe, type UsuarioPerfil } from "../api/me";
import { AuthContext, type AuthContextValue } from "./auth-context";

function isPerfilCompleto(u: AuthSessaoResponse["usuario"] | undefined): u is UsuarioPerfil {
  return Boolean(
    u &&
    "cpfMascarado" in u &&
    "vinculos" in u &&
    "pedidosEntrada" in u &&
    Array.isArray(u.vinculos),
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [usuario, setUsuario] = useState<UsuarioPerfil | null>(null);
  const [carregando, setCarregando] = useState(true);

  const atualizarSessao = useCallback(async (): Promise<UsuarioPerfil | null> => {
    try {
      const perfil = await buscarMe();
      setUsuario(perfil);
      return perfil;
    } catch {
      setUsuario(null);
      return null;
    }
  }, []);

  const entrar = useCallback(
    async (accessToken: string, usuarioInicial?: AuthSessaoResponse["usuario"]) => {
      setAccessToken(accessToken);
      if (isPerfilCompleto(usuarioInicial)) {
        setUsuario(usuarioInicial);
        return;
      }
      await atualizarSessao();
    },
    [atualizarSessao],
  );

  const sair = useCallback(async () => {
    try {
      await logoutApi();
    } catch {
      // Se o cookie já expirou ou a rede falhou, ainda limpamos o estado local.
    } finally {
      setAccessToken(null);
      setUsuario(null);
      queryClient.clear();
    }
  }, [queryClient]);

  useEffect(() => {
    setOnSessaoExpirada(() => {
      setAccessToken(null);
      setUsuario(null);
      queryClient.clear();
    });
    return () => setOnSessaoExpirada(null);
  }, [queryClient]);

  useEffect(() => {
    let ativo = true;
    async function restaurarSessao() {
      try {
        const renovou = await refreshSessao();
        if (!ativo || !renovou) return;
        const perfil = await buscarMe();
        if (ativo) setUsuario(perfil);
      } catch {
        if (ativo) {
          setAccessToken(null);
          setUsuario(null);
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }
    void restaurarSessao();
    return () => {
      ativo = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ usuario, carregando, entrar, sair, atualizarSessao }),
    [usuario, carregando, entrar, sair, atualizarSessao],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
