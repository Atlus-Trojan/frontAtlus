import { useId, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { redefinirSenha } from "../api/auth";
import { ApiError } from "../api/client";
import { mensagemErroApi } from "../api/erros";

export function RedefinirSenhaPage() {
  const [params] = useSearchParams();
  const token = params.get("token")?.trim() ?? "";

  const novaSenhaId = useId();
  const confirmarId = useId();

  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [tokenInvalido, setTokenInvalido] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setTokenInvalido(false);

    if (novaSenha.length < 8) {
      setErro("A nova senha deve ter no mínimo 8 caracteres.");
      return;
    }
    if (novaSenha !== confirmacao) {
      setErro("As senhas não conferem.");
      return;
    }

    setEnviando(true);
    try {
      await redefinirSenha({ token, novaSenha });
      setConcluido(true);
    } catch (err) {
      if (err instanceof ApiError && err.code === "TOKEN_INVALIDO") {
        setTokenInvalido(true);
      }
      setErro(mensagemErroApi(err));
    } finally {
      setEnviando(false);
    }
  }

  if (!token) {
    return (
      <section className="mx-auto w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Link inválido</h1>
        <p className="text-sm text-slate-600">
          O token de redefinição não foi informado ou está incompleto.
        </p>
        <Link
          to="/esqueci-senha"
          className="inline-flex rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Solicitar novo link
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Redefinir senha</h1>
      <p className="mt-1 text-sm text-slate-600">
        Escolha uma nova senha. Todas as sessões anteriores serão encerradas.
      </p>

      {concluido ? (
        <div className="mt-6 space-y-4">
          <output className="block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
            Senha redefinida com sucesso! Você já pode entrar com a nova senha.
          </output>
          <Link
            to="/login"
            className="inline-flex w-full justify-center rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Ir para o login
          </Link>
        </div>
      ) : (
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <div>
            <label htmlFor={novaSenhaId} className="block text-sm font-medium text-slate-800">
              Nova senha
            </label>
            <input
              id={novaSenhaId}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={confirmarId} className="block text-sm font-medium text-slate-800">
              Confirmar nova senha
            </label>
            <input
              id={confirmarId}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
            />
          </div>

          {erro && (
            <div
              role="alert"
              className="space-y-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              <p>{erro}</p>
              {tokenInvalido && (
                <Link
                  to="/esqueci-senha"
                  className="inline-block font-semibold text-indigo-700 underline"
                >
                  Pedir novo link de recuperação
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
          >
            {enviando ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      )}
    </section>
  );
}
