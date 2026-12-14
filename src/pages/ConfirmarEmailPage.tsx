import { useId, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { confirmarEmail, reenviarCodigo } from "../api/auth";
import { ApiError } from "../api/client";
import { mensagemErroApi } from "../api/erros";
import { useAuth } from "../auth/auth-context";
import { safeFrom } from "../lib/safe-from";

interface LocationState {
  email?: string;
  from?: string;
}

export function ConfirmarEmailPage() {
  const emailId = useId();
  const codigoId = useId();
  const navigate = useNavigate();
  const location = useLocation();
  const { entrar } = useAuth();

  const state = (location.state as LocationState | null) ?? {};
  const from = safeFrom(state.from);

  const [email, setEmail] = useState(state.email ?? "");
  const [codigo, setCodigo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setAviso(null);

    if (!email.trim() || codigo.length !== 6) {
      setErro("Informe o e-mail e os 6 dígitos do código enviado.");
      return;
    }

    setEnviando(true);
    try {
      const res = await confirmarEmail({ email: email.trim(), codigo });
      await entrar(res.accessToken, res.usuario);
      void navigate(from, { replace: true });
    } catch (err) {
      setErro(mensagemErroApi(err));
    } finally {
      setEnviando(false);
    }
  }

  async function handleReenviar() {
    setErro(null);
    setAviso(null);

    if (!email.trim()) {
      setErro("Informe seu e-mail para reenviar o código.");
      return;
    }

    setReenviando(true);
    try {
      await reenviarCodigo(email.trim());
      setAviso("Se a conta estiver pendente, enviamos um novo código para seu e-mail.");
    } catch (err) {
      if (err instanceof ApiError && err.code === "RATE_LIMIT") {
        setErro(
          "Limite de reenvios atingido (máximo de 3 por hora). Aguarde antes de tentar novamente.",
        );
      } else {
        setErro(mensagemErroApi(err));
      }
    } finally {
      setReenviando(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Confirmar e-mail</h1>
      <p className="mt-1 text-sm text-slate-600">
        Digite o código de 6 dígitos enviado para o seu e-mail. O código expira em 10 minutos.
      </p>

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
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={codigoId} className="block text-sm font-medium text-slate-800">
            Código de 6 dígitos
          </label>
          <input
            id={codigoId}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            placeholder="000000"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-center font-mono text-lg tracking-widest text-slate-900 focus:border-indigo-700 focus:outline-none"
          />
        </div>

        {aviso && (
          <output className="block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {aviso}
          </output>
        )}

        {erro && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
        >
          {enviando ? "Confirmando..." : "Confirmar e entrar"}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <button
          type="button"
          onClick={() => void handleReenviar()}
          disabled={reenviando}
          className="font-medium text-indigo-700 hover:underline disabled:opacity-50"
        >
          {reenviando ? "Reenviando..." : "Reenviar código"}
        </button>
        <Link to="/login" state={{ from }} className="text-slate-600 hover:underline">
          Voltar ao login
        </Link>
      </div>
    </section>
  );
}
