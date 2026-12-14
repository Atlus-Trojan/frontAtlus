import { api } from "./client";
import type { UsuarioPerfil } from "./me";

export interface CadastroPayload {
  nome: string;
  email: string;
  senha: string;
  rga?: string;
  termoVersao: string;
}

export interface LoginPayload {
  email: string;
  senha: string;
}

export interface ConfirmarEmailPayload {
  email: string;
  codigo: string;
}

export interface RedefinirSenhaPayload {
  token: string;
  novaSenha: string;
}

export interface AuthSessaoResponse {
  accessToken: string;
  usuario?: Partial<UsuarioPerfil> & { id: string; nome: string; isPlatformAdmin?: boolean };
}

export function cadastrar(payload: CadastroPayload): Promise<void> {
  return api<void>("/auth/cadastro", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function login(payload: LoginPayload): Promise<AuthSessaoResponse> {
  return api<AuthSessaoResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function confirmarEmail(payload: ConfirmarEmailPayload): Promise<AuthSessaoResponse> {
  return api<AuthSessaoResponse>("/auth/confirmar-email", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function reenviarCodigo(email: string): Promise<void> {
  return api<void>("/auth/reenviar-codigo", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function esqueciSenha(email: string): Promise<void> {
  return api<void>("/auth/esqueci-senha", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function redefinirSenha(payload: RedefinirSenhaPayload): Promise<void> {
  return api<void>("/auth/redefinir-senha", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logout(): Promise<void> {
  return api<void>("/auth/logout", { method: "POST" });
}
