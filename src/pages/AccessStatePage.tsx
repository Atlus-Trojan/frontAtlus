import { Link } from "react-router";

interface AccessStatePageProps {
  tipo: "403" | "404";
}

export function AccessStatePage({ tipo }: AccessStatePageProps) {
  const is403 = tipo === "403";

  return (
    <section className="mx-auto max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
      <p className="text-sm font-semibold text-indigo-700">{is403 ? "Erro 403" : "Erro 404"}</p>
      <h1 className="text-2xl font-bold text-slate-900">
        {is403 ? "Acesso negado" : "Página não encontrada"}
      </h1>
      <p className="text-sm text-slate-600">
        {is403
          ? "Você não tem permissão para acessar esta área."
          : "O endereço que você tentou acessar não existe ou foi movido."}
      </p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
        >
          Voltar para o hub
        </Link>
      </div>
    </section>
  );
}
