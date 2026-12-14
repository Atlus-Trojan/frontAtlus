import { api } from "./client";

export interface VinculoUsuario {
  diretoriaId: string;
  atleticaNome: string;
  papel: "DIRETORIA" | "MEMBRO";
  principal: boolean;
  socioAte?: string | null;
}

export interface PedidoEntradaResumo {
  diretoriaId: string;
  atleticaNome: string;
  status: "PENDENTE" | "ATIVO" | "REJEITADO";
  motivoDecisao?: string | null;
}

export interface UsuarioPerfil {
  id: string;
  nome: string;
  isPlatformAdmin: boolean;
  email: string | null;
  rga: string | null;
  cpfMascarado: string | null;
  emailVerificadoEm: string | null;
  criadoEm: string;
  vinculos: VinculoUsuario[];
  pedidosEntrada: PedidoEntradaResumo[];
}

export interface MeDadosExportados {
  exportadoEm: string;
  conta: {
    id: string;
    nome: string;
    email: string | null;
    rga: string | null;
    cpf: string | null;
    cpfConsentimentoEm: string | null;
    emailVerificadoEm: string | null;
    consentimentoEm: string;
    termoVersao: string;
    criadoEm: string;
  };
  vinculos: unknown[];
  pedidos: unknown[];
  ingressos: unknown[];
}

export function buscarMe(): Promise<UsuarioPerfil> {
  return api<UsuarioPerfil>("/me");
}

export function atualizarNome(nome: string): Promise<UsuarioPerfil> {
  return api<UsuarioPerfil>("/me", {
    method: "PATCH",
    body: JSON.stringify({ nome }),
  });
}

export function alterarSenha(senhaAtual: string, novaSenha: string): Promise<void> {
  return api<void>("/me/senha", {
    method: "PUT",
    body: JSON.stringify({ senhaAtual, novaSenha }),
  });
}

export function informarCpf(cpf: string, consentimento: true): Promise<{ cpfMascarado: string }> {
  return api<{ cpfMascarado: string }>("/me/cpf", {
    method: "PUT",
    body: JSON.stringify({ cpf, consentimento }),
  });
}

export function exportarDados(): Promise<MeDadosExportados> {
  return api<MeDadosExportados>("/me/dados");
}

export function excluirConta(senha: string): Promise<void> {
  return api<void>("/me", {
    method: "DELETE",
    body: JSON.stringify({ senha }),
  });
}
