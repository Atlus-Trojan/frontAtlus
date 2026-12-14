import { useId, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { login } from "../api/auth";
import { ApiError } from "../api/client";
import { mensagemErroApi } from "../api/erros";
import { useAuth } from "../auth/auth-context";
import { safeFrom } from "../lib/safe-from";

interface LocationState {
  from?: string;
}

export function LoginPage() {
  const emailId = useId();
  const senhaId = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const { entrar } = useAuth();

  const from = safeFrom((location.state as LocationState | null)?.from);

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [naoConfirmado, setNaoConfirmado] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setNaoConfirmado(false);

    if (!email.trim() || !senha) {
      setErro("Preencha seu e-mail e senha.");
      return;
    }

    setEnviando(true);
    try {
      const res = await login({ email: email.trim(), senha });
      await entrar(res.accessToken, res.usuario);
      void navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.code === "EMAIL_NAO_CONFIRMADO") {
        setNaoConfirmado(true);
      }
      setErro(mensagemErroApi(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Entrar</h1>
      <p className="mt-1 text-sm text-slate-600">Acesse sua conta com e-mail e senha.</p>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
        <div>
          <label htmlFor={emailId} className="block text-sm font-medium text-slate-800">
            E-mail
          </label>
          <input
            id={emailId}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={senhaId} className="block text-sm font-medium text-slate-800">
              Senha
            </label>
            <Link
              to="/esqueci-senha"
              className="text-xs font-medium text-indigo-700 hover:underline"
            >
              Esqueci minha senha
            </Link>
          </div>
          <input
            id={senhaId}
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
          />
        </div>

        {erro && (
          <div
            role="alert"
            className="space-y-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            <p>{erro}</p>
            {naoConfirmado && (
              <Link
                to="/confirmar-email"
                state={{ email: email.trim(), from }}
                className="inline-block font-semibold text-indigo-700 underline"
              >
                Confirmar meu e-mail agora
              </Link>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
        >
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Ainda não tem conta?{" "}
        <Link
          to="/cadastro"
          state={{ from }}
          className="font-semibold text-indigo-700 hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </section>
  );
}
