import { useId, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { esqueciSenha } from "../api/auth";
import { mensagemErroApi } from "../api/erros";

export function EsqueciSenhaPage() {
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!email.trim()) {
      setErro("Informe seu e-mail.");
      return;
    }

    setEnviando(true);
    try {
      await esqueciSenha(email.trim());
      setEnviado(true);
    } catch (err) {
      setErro(mensagemErroApi(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Recuperar senha</h1>
      <p className="mt-1 text-sm text-slate-600">
        Enviaremos um link de uso único válido por 30 minutos para redefinir sua senha.
      </p>

      {enviado ? (
        <div className="mt-6 space-y-4">
          <output className="block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3 text-sm text-emerald-800">
            Se o e-mail estiver cadastrado, enviamos as instruções para redefinir sua senha.
          </output>
          <Link
            to="/login"
            className="inline-flex w-full justify-center rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Voltar ao login
          </Link>
        </div>
      ) : (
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
            {enviando ? "Enviando..." : "Enviar link de recuperação"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-slate-600">
        <Link to="/login" className="font-medium text-indigo-700 hover:underline">
          Voltar para o login
        </Link>
      </p>
    </section>
  );
}
