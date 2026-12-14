import { LogOut, User } from "lucide-react";
import { Link, Outlet, useNavigate } from "react-router";
import { useAuth } from "../auth/auth-context";

export function PublicLayout() {
  const { usuario, carregando, sair } = useAuth();
  const navigate = useNavigate();

  async function handleSair() {
    await sair();
    void navigate("/");
  }

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-slate-900 hover:text-indigo-700"
          >
            Atlus
          </Link>

          <nav
            aria-label="Navegação principal"
            className="flex flex-wrap items-center gap-2 sm:gap-4"
          >
            <Link
              to="/termos"
              className="rounded-md px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              Termos
            </Link>
            <Link
              to="/privacidade"
              className="rounded-md px-2 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              Privacidade
            </Link>

            {carregando ? (
              <span className="text-sm text-slate-500">Verificando...</span>
            ) : usuario ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/perfil"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  <User className="size-4" aria-hidden="true" />
                  <span className="max-w-28 truncate">{usuario.nome}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleSair()}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  aria-label="Sair da conta"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Entrar
                </Link>
                <Link
                  to="/cadastro"
                  className="rounded-lg bg-indigo-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-800"
                >
                  Criar conta
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-600">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-4 px-4">
          <span>Atlus · Cuiabá</span>
          <Link to="/termos" className="underline hover:text-slate-900">
            Termos de uso
          </Link>
          <Link to="/privacidade" className="underline hover:text-slate-900">
            Privacidade
          </Link>
        </div>
      </footer>
    </div>
  );
}
