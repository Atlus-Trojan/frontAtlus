import { useId, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { cadastrar } from "../api/auth";
import { mensagemErroApi } from "../api/erros";
import { safeFrom } from "../lib/safe-from";

interface LocationState {
  from?: string;
}

export function CadastroPage() {
  const nomeId = useId();
  const emailId = useId();
  const rgaId = useId();
  const senhaId = useId();
  const termosId = useId();

  const navigate = useNavigate();
  const location = useLocation();
  const from = safeFrom((location.state as LocationState | null)?.from);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [rga, setRga] = useState("");
  const [senha, setSenha] = useState("");
  const [aceitouTermos, setAceitouTermos] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (nome.trim().length < 2) {
      setErro("Informe seu nome completo.");
      return;
    }
    if (senha.length < 8) {
      setErro("A senha deve ter no mínimo 8 caracteres.");
      return;
    }
    if (!aceitouTermos) {
      setErro("Você precisa aceitar os Termos de Uso para criar sua conta.");
      return;
    }

    setEnviando(true);
    try {
      await cadastrar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        rga: rga.trim() || undefined,
        termoVersao: "1.0",
      });
      void navigate("/confirmar-email", {
        state: { email: email.trim(), from },
      });
    } catch (err) {
      setErro(mensagemErroApi(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Criar conta</h1>
      <p className="mt-1 text-sm text-slate-600">
        Cadastre-se para comprar produtos e garantir ingressos.
      </p>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
        <div>
          <label htmlFor={nomeId} className="block text-sm font-medium text-slate-800">
            Nome completo
          </label>
          <input
            id={nomeId}
            type="text"
            autoComplete="name"
            required
            maxLength={150}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
          />
        </div>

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
          <label htmlFor={rgaId} className="block text-sm font-medium text-slate-800">
            RGA <span className="font-normal text-slate-500">(opcional)</span>
          </label>
          <input
            id={rgaId}
            type="text"
            maxLength={20}
            value={rga}
            onChange={(e) => setRga(e.target.value)}
            placeholder="Somente para vínculo automático da UFMT"
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor={senhaId} className="block text-sm font-medium text-slate-800">
            Senha
          </label>
          <input
            id={senhaId}
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={72}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
          />
        </div>

        <label
          htmlFor={termosId}
          className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700"
        >
          <input
            id={termosId}
            type="checkbox"
            checked={aceitouTermos}
            onChange={(e) => setAceitouTermos(e.target.checked)}
            className="mt-0.5 size-4 rounded border-slate-300 text-indigo-700"
          />
          <span>
            Li e aceito os{" "}
            <Link to="/termos" className="font-medium text-indigo-700 underline">
              Termos de Uso
            </Link>{" "}
            e a{" "}
            <Link to="/privacidade" className="font-medium text-indigo-700 underline">
              Política de Privacidade
            </Link>
            .
          </span>
        </label>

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
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem conta?{" "}
        <Link
          to="/login"
          state={{ from }}
          className="font-semibold text-indigo-700 hover:underline"
        >
          Entrar
        </Link>
      </p>
    </section>
  );
}
