import { ApiError } from "./client";

const MENSAGENS_POR_CODE: Record<string, string> = {
  VALIDATION_ERROR: "Confira os campos informados e tente novamente.",
  EMAIL_EM_USO: "Este e-mail já está cadastrado.",
  CREDENCIAIS_INVALIDAS: "E-mail ou senha incorretos.",
  EMAIL_NAO_CONFIRMADO: "Confirme seu e-mail para entrar.",
  OTP_INVALIDO: "Código inválido. Confira os 6 dígitos e tente novamente.",
  OTP_EXPIRADO: "Este código expirou. Solicite um novo código.",
  SESSAO_INVALIDA: "Sua sessão expirou. Faça login novamente.",
  SESSAO_REVOGADA: "Sua sessão foi encerrada. Faça login novamente.",
  TOKEN_INVALIDO: "Este link é inválido ou expirou. Solicite um novo.",
  CPF_INVALIDO: "CPF inválido. Confira os dígitos informados.",
  CPF_EM_USO: "Este CPF já está vinculado a outra conta.",
  CPF_JA_INFORMADO: "O CPF desta conta já foi cadastrado.",
  CPF_OBRIGATORIO: "Informe seu CPF para continuar.",
  ULTIMO_DIRETORIA: "Você é a única pessoa na DIRETORIA de uma atlética. Transfira o papel antes.",
  RATE_LIMIT: "Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.",
};

/** Traduz erros da API decidindo pelo `code`, nunca pelo texto do servidor. */
export function mensagemErroApi(
  erro: unknown,
  fallback = "Não foi possível concluir a operação. Tente novamente.",
): string {
  if (erro instanceof ApiError) {
    return MENSAGENS_POR_CODE[erro.code] ?? (erro.message || fallback);
  }
  return fallback;
}
