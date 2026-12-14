import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  api,
  getAccessToken,
  setAccessToken,
  setDiretoriaAtivaGetter,
  setOnSessaoExpirada,
} from "./client";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("api/client", () => {
  beforeEach(() => {
    setAccessToken(null);
    setDiretoriaAtivaGetter(null);
    setOnSessaoExpirada(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("envia Authorization em memória, credentials include e X-Diretoria-Id apenas em /gestao/*", async () => {
    setAccessToken("tok-1");
    setDiretoriaAtivaGetter(() => "dir-123");

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(() => Promise.resolve(jsonResponse({ ok: true })));
    vi.stubGlobal("fetch", fetchMock);

    await api("/me");
    const initMe = fetchMock.mock.calls[0]?.[1];
    const headersMe = new Headers(initMe?.headers);
    expect(initMe?.credentials).toBe("include");
    expect(headersMe.get("Authorization")).toBe("Bearer tok-1");
    expect(headersMe.get("X-Diretoria-Id")).toBeNull();

    await api("/gestao/eventos");
    const initGestao = fetchMock.mock.calls[1]?.[1];
    const headersGestao = new Headers(initGestao?.headers);
    expect(headersGestao.get("X-Diretoria-Id")).toBe("dir-123");
  });

  it("deduplica POST /auth/refresh quando várias requisições retornam 401 ao mesmo tempo", async () => {
    setAccessToken("expirado");

    let resolucaoRefresh!: (r: Response) => void;
    const refreshPromise = new Promise<Response>((resolve) => {
      resolucaoRefresh = resolve;
    });

    let chamadasRefresh = 0;
    const fetchMock = vi.fn<typeof fetch>().mockImplementation((input) => {
      const url = String(input);
      if (url.endsWith("/auth/refresh")) {
        chamadasRefresh++;
        return refreshPromise;
      }
      if (getAccessToken() === "novo-token") {
        return Promise.resolve(jsonResponse({ dado: url }));
      }
      return Promise.resolve(
        jsonResponse(
          { statusCode: 401, code: "NAO_AUTENTICADO", message: "x", traceId: "t1" },
          401,
        ),
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const p1 = api<{ dado: string }>("/me");
    const p2 = api<{ dado: string }>("/me/dados");
    const p3 = api<{ dado: string }>("/gestao/socios");

    // Libera o único refresh em voo
    resolucaoRefresh(jsonResponse({ accessToken: "novo-token" }));

    const [r1, r2, r3] = await Promise.all([p1, p2, p3]);
    expect(chamadasRefresh).toBe(1);
    expect(getAccessToken()).toBe("novo-token");
    expect(r1.dado).toContain("/me");
    expect(r2.dado).toContain("/me/dados");
    expect(r3.dado).toContain("/gestao/socios");
  });

  it("limpa sessão, notifica callback e lança ApiError tipado quando o refresh falha", async () => {
    setAccessToken("expirado");
    const onExpirada = vi.fn<() => void>();
    setOnSessaoExpirada(onExpirada);

    const fetchMock = vi.fn<typeof fetch>().mockImplementation((input) => {
      if (String(input).endsWith("/auth/refresh")) {
        return Promise.resolve(
          jsonResponse(
            { statusCode: 401, code: "SESSAO_REVOGADA", message: "Revogada", traceId: "t2" },
            401,
          ),
        );
      }
      return Promise.resolve(
        jsonResponse(
          { statusCode: 401, code: "NAO_AUTENTICADO", message: "Faça login", traceId: "t1" },
          401,
        ),
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(api("/me")).rejects.toBeInstanceOf(ApiError);
    expect(getAccessToken()).toBeNull();
    expect(onExpirada).toHaveBeenCalledTimes(1);
  });

  it("retorna undefined em 204 e lança ApiError com statusCode e code em erros", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(
        jsonResponse(
          {
            statusCode: 409,
            code: "CPF_EM_USO",
            message: "Este CPF já está em outra conta.",
            traceId: "abc123",
            details: { campo: "cpf" },
          },
          409,
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    await expect(api("/me", { method: "DELETE" })).resolves.toBeUndefined();

    const err = await api("/me/cpf", { method: "PUT", body: "{}" }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    const apiErr = err as ApiError;
    expect(apiErr.statusCode).toBe(409);
    expect(apiErr.status).toBe(409);
    expect(apiErr.code).toBe("CPF_EM_USO");
    expect(apiErr.traceId).toBe("abc123");
    expect(apiErr.details).toEqual({ campo: "cpf" });
  });
});
