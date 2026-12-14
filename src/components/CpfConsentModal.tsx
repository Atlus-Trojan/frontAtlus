import { ShieldCheck, X } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { mensagemErroApi } from "../api/erros";
import { informarCpf } from "../api/me";
import { formatarCpf, limparCpf, validarCpf } from "../lib/cpf";

interface CpfConsentModalProps {
  aberto: boolean;
  onFechar: () => void;
  onSucesso: (cpfMascarado: string) => void | Promise<void>;
}

export function CpfConsentModal({ aberto, onFechar, onSucesso }: CpfConsentModalProps) {
  const tituloId = useId();
  const inputId = useId();
  const consentId = useId();

  const [cpf, setCpf] = useState("");
  const [consentimento, setConsentimento] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !enviando) onFechar();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [aberto, enviando, onFechar]);

  if (!aberto) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);

    if (!validarCpf(cpf)) {
      setErro("CPF inválido. Confira os 11 dígitos informados.");
      return;
    }
    if (!consentimento) {
      setErro("Marque o consentimento para registrar seu CPF.");
      return;
    }

    setEnviando(true);
    try {
      const res = await informarCpf(limparCpf(cpf), true);
      setCpf("");
      setConsentimento(false);
      await onSucesso(res.cpfMascarado);
    } catch (err) {
      setErro(mensagemErroApi(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <dialog
        open
        aria-labelledby={tituloId}
        className="static m-0 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-indigo-700">
            <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
            <h2 id={tituloId} className="text-lg font-bold text-slate-900">
              Informe seu CPF
            </h2>
          </div>
          <button
            type="button"
            onClick={onFechar}
            disabled={enviando}
            aria-label="Fechar modal"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Pedimos seu CPF uma única vez antes da sua primeira compra ou ingresso, para emissão e
          prevenção de duplicidade. Ele é armazenado criptografado e nunca aparece em claro.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label htmlFor={inputId} className="block text-sm font-medium text-slate-800">
              CPF
            </label>
            <input
              id={inputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="000.000.000-00"
              maxLength={14}
              value={cpf}
              onChange={(e) => setCpf(formatarCpf(e.target.value))}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
            />
          </div>

          <label
            htmlFor={consentId}
            className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700"
          >
            <input
              id={consentId}
              type="checkbox"
              checked={consentimento}
              onChange={(e) => setConsentimento(e.target.checked)}
              className="mt-0.5 size-4 rounded border-slate-300 text-indigo-700"
            />
            <span>
              Concordo com o tratamento do meu CPF para controle de compras e ingressos, conforme a
              Política de Privacidade (LGPD).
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

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onFechar}
              disabled={enviando}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              {enviando ? "Salvando..." : "Confirmar CPF"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
