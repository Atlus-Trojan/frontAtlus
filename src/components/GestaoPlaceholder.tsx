import { Link } from "react-router";

/**
 * Shell da área de gestão (`/app/*`), carregado sob demanda via `React.lazy`.
 * As telas de gestão serão encaixadas aqui a partir da M2.
 */
export default function GestaoPlaceholder() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-4 px-4 py-12 text-slate-900">
      <h1 className="text-2xl font-bold">Gestão da atlética</h1>
      <p className="text-sm text-slate-600">
        Esta área será liberada com as telas da M2 (instituições, atléticas, vínculos e sócios).
      </p>
      <div>
        <Link
          to="/"
          className="inline-flex rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Voltar ao hub
        </Link>
      </div>
    </main>
  );
}
