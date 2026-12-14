import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import { useAuth } from "./auth/auth-context";
import { PublicLayout } from "./components/PublicLayout";
import { AccessStatePage } from "./pages/AccessStatePage";
import { CadastroPage } from "./pages/CadastroPage";
import { ConfirmarEmailPage } from "./pages/ConfirmarEmailPage";
import { EsqueciSenhaPage } from "./pages/EsqueciSenhaPage";
import { HomePage } from "./pages/HomePage";
import { LegalPage } from "./pages/LegalPage";
import { LoginPage } from "./pages/LoginPage";
import { PerfilPage } from "./pages/PerfilPage";
import { RedefinirSenhaPage } from "./pages/RedefinirSenhaPage";

const GestaoPlaceholder = lazy(() => import("./components/GestaoPlaceholder"));

function SessaoCarregando() {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
      Carregando sessão...
    </div>
  );
}

function RequireAuth() {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) return <SessaoCarregando />;
  if (!usuario) {
    return (
      <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
    );
  }
  return <Outlet />;
}

function RequireGestao() {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) return <SessaoCarregando />;
  if (!usuario) {
    return (
      <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />
    );
  }

  const temGestao =
    usuario.isPlatformAdmin || usuario.vinculos.some((v) => v.papel === "DIRETORIA");
  if (!temGestao) {
    return <Navigate to="/403" replace />;
  }
  return <Outlet />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/termos" element={<LegalPage tipo="termos" />} />
        <Route path="/privacidade" element={<LegalPage tipo="privacidade" />} />
        <Route path="/403" element={<AccessStatePage tipo="403" />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/confirmar-email" element={<ConfirmarEmailPage />} />
        <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
        <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />

        <Route element={<RequireAuth />}>
          <Route path="/perfil" element={<PerfilPage />} />
        </Route>

        <Route path="*" element={<AccessStatePage tipo="404" />} />
      </Route>

      <Route element={<RequireGestao />}>
        <Route
          path="/app/*"
          element={
            <Suspense fallback={<SessaoCarregando />}>
              <GestaoPlaceholder />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}
