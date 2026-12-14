import { env } from "../env";

export interface ApiErrorPayload {
  statusCode: number;
  code: string;
  message: string;
  traceId: string;
  details?: Record<string, unknown>;
}

/**
 * Erro tipado retornado pela API (Guia 1.5).
 * Expõe `status` além de `statusCode` para integração com `query-client.ts`.
 */
export class ApiError extends Error {
  readonly statusCode: number;
  readonly status: number;
  readonly code: string;
  readonly traceId: string;
  readonly details?: Record<string, unknown>;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.statusCode = payload.statusCode;
    this.status = payload.statusCode;
    this.code = payload.code;
    this.traceId = payload.traceId;
    this.details = payload.details;
  }
}

let accessToken: string | null = null;
let refreshing: Promise<boolean> | null = null;
let diretoriaAtivaGetter: (() => string | null) | null = null;
let onSessaoExpirada: (() => void) | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setDiretoriaAtivaGetter(getter: (() => string | null) | null): void {
  diretoriaAtivaGetter = getter;
}

export function setOnSessaoExpirada(callback: (() => void) | null): void {
  onSessaoExpirada = callback;
}

/**
 * Renova o access token usando o cookie httpOnly `atlus_rt`.
 * Chamadas simultâneas compartilham a mesma requisição em andamento.
 */
export function refreshSessao(): Promise<boolean> {
  refreshing ??= fetch(`${env.VITE_API_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
  })
    .then(async (res) => {
      if (!res.ok) {
        accessToken = null;
        return false;
      }
      const data = (await res.json()) as { accessToken?: string };
      accessToken = data.accessToken ?? null;
      return accessToken !== null;
    })
    .catch(() => {
      accessToken = null;
      return false;
    })
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
}

async function lerErro(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as Partial<ApiErrorPayload>;
    return new ApiError({
      statusCode: body.statusCode ?? res.status,
      code: body.code ?? "ERRO_DESCONHECIDO",
      message: body.message ?? "Não foi possível concluir a requisição.",
      traceId: body.traceId ?? "",
      details: body.details,
    });
  } catch {
    return new ApiError({
      statusCode: res.status,
      code: "ERRO_DESCONHECIDO",
      message: "Não foi possível concluir a requisição.",
      traceId: "",
    });
  }
}

export async function api<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (path.startsWith("/gestao")) {
    const diretoriaId = diretoriaAtivaGetter?.();
    if (diretoriaId) {
      headers.set("X-Diretoria-Id", diretoriaId);
    }
  }

  const res = await fetch(`${env.VITE_API_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && retry && path !== "/auth/refresh") {
    const renovou = await refreshSessao();
    if (renovou) {
      return api<T>(path, init, false);
    }
    onSessaoExpirada?.();
  }

  if (!res.ok) {
    throw await lerErro(res);
  }

  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}
