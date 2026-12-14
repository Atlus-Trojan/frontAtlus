import { Link } from "react-router";
import { useAuth } from "../auth/auth-context";
import { env } from "../env";

/** Página inicial provisória do hub até a entrega da vitrine (M3). */
export function HomePage() {
  const { usuario } = useAuth();

  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Atlus</h1>
        <p className="text-base text-slate-600">
          Festas, eventos e produtos das atléticas de Cuiabá.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {usuario ? (
          <Link
            to="/perfil"
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Ir para Minha conta
          </Link>
        ) : (
          <>
            <Link
              to="/login"
              className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              Entrar
            </Link>
            <Link
              to="/cadastro"
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              Criar conta
            </Link>
          </>
        )}
      </div>

      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <dt>Ambiente</dt>
        <dd data-testid="ambiente">{env.VITE_APP_ENV}</dd>
        <dt>API</dt>
        <dd className="break-all">{env.VITE_API_URL}</dd>
      </dl>
    </section>
  );
}
