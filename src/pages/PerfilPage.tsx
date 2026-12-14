import { Download, ShieldAlert, Trash2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { mensagemErroApi } from "../api/erros";
import { alterarSenha, atualizarNome, excluirConta, exportarDados } from "../api/me";
import { useAuth } from "../auth/auth-context";
import { CpfConsentModal } from "../components/CpfConsentModal";

export function PerfilPage() {
  const { usuario, atualizarSessao, sair } = useAuth();
  const navigate = useNavigate();

  const nomeId = useId();
  const senhaAtualId = useId();
  const novaSenhaId = useId();
  const senhaExcluirId = useId();

  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [salvandoNome, setSalvandoNome] = useState(false);
  const [feedbackNome, setFeedbackNome] = useState<string | null>(null);
  const [erroNome, setErroNome] = useState<string | null>(null);

  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [feedbackSenha, setFeedbackSenha] = useState<string | null>(null);
  const [erroSenha, setErroSenha] = useState<string | null>(null);

  const [modalCpfAberto, setModalCpfAberto] = useState(false);

  const [exportando, setExportando] = useState(false);
  const [erroLgpd, setErroLgpd] = useState<string | null>(null);

  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [senhaExclusao, setSenhaExclusao] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  if (!usuario) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
        Carregando dados da conta...
      </div>
    );
  }

  async function handleSalvarNome(e: FormEvent) {
    e.preventDefault();
    setErroNome(null);
    setFeedbackNome(null);

    if (!nome.trim()) {
      setErroNome("O nome não pode ficar em branco.");
      return;
    }

    setSalvandoNome(true);
    try {
      await atualizarNome(nome.trim());
      await atualizarSessao();
      setFeedbackNome("Nome atualizado com sucesso.");
    } catch (err) {
      setErroNome(mensagemErroApi(err));
    } finally {
      setSalvandoNome(false);
    }
  }

  async function handleAlterarSenha(e: FormEvent) {
    e.preventDefault();
    setErroSenha(null);
    setFeedbackSenha(null);

    if (novaSenha.length < 8) {
      setErroSenha("A nova senha deve ter no mínimo 8 caracteres.");
      return;
    }

    setSalvandoSenha(true);
    try {
      await alterarSenha(senhaAtual, novaSenha);
      setSenhaAtual("");
      setNovaSenha("");
      setFeedbackSenha("Senha alterada. As demais sessões foram encerradas.");
    } catch (err) {
      setErroSenha(mensagemErroApi(err));
    } finally {
      setSalvandoSenha(false);
    }
  }

  async function handleExportarDados() {
    setErroLgpd(null);
    setExportando(true);
    try {
      const dados = await exportarDados();
      const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "atlus-meus-dados.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErroLgpd(mensagemErroApi(err));
    } finally {
      setExportando(false);
    }
  }

  async function handleExcluirConta(e: FormEvent) {
    e.preventDefault();
    setErroLgpd(null);

    if (!senhaExclusao) {
      setErroLgpd("Informe sua senha atual para confirmar a exclusão.");
      return;
    }

    setExcluindo(true);
    try {
      await excluirConta(senhaExclusao);
      await sair();
      void navigate("/", { replace: true });
    } catch (err) {
      setErroLgpd(mensagemErroApi(err));
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Minha conta</h1>
        <p className="text-sm text-slate-600">
          Gerencie seus dados pessoais, senha, vínculos e privacidade.
        </p>
      </header>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Dados pessoais</h2>

        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">E-mail</dt>
            <dd className="font-medium text-slate-900 break-all">{usuario.email ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-slate-500">RGA</dt>
            <dd className="font-medium text-slate-900">{usuario.rga ?? "Não informado"}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-slate-500">CPF</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-3 font-medium text-slate-900">
              {usuario.cpfMascarado ? (
                <span>{usuario.cpfMascarado}</span>
              ) : (
                <>
                  <span className="text-slate-600 font-normal">Não informado</span>
                  <button
                    type="button"
                    onClick={() => setModalCpfAberto(true)}
                    className="rounded-lg border border-indigo-700 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    Informar CPF
                  </button>
                </>
              )}
            </dd>
          </div>
        </dl>

        <form
          onSubmit={(e) => void handleSalvarNome(e)}
          className="space-y-3 border-t border-slate-100 pt-4"
        >
          <div>
            <label htmlFor={nomeId} className="block text-sm font-medium text-slate-800">
              Nome
            </label>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row">
              <input
                id={nomeId}
                type="text"
                maxLength={150}
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="block w-full flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
              />
              <button
                type="submit"
                disabled={salvandoNome}
                className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
              >
                {salvandoNome ? "Salvando..." : "Salvar nome"}
              </button>
            </div>
          </div>

          {feedbackNome && (
            <output className="block text-sm text-emerald-700">{feedbackNome}</output>
          )}
          {erroNome && (
            <p role="alert" className="text-sm text-red-700">
              {erroNome}
            </p>
          )}
        </form>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Minhas atléticas</h2>
        {usuario.vinculos.length === 0 ? (
          <p className="text-sm text-slate-600">
            Você ainda não possui vínculo ativo com nenhuma atlética.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {usuario.vinculos.map((v) => (
              <li key={v.diretoriaId} className="flex items-center justify-between py-2">
                <span className="font-medium text-slate-900">{v.atleticaNome}</span>
                <span className="text-xs text-slate-600">{v.papel}</span>
              </li>
            ))}
          </ul>
        )}

        <h3 className="pt-2 text-sm font-semibold text-slate-900">Pedidos de entrada</h3>
        {usuario.pedidosEntrada.length === 0 ? (
          <p className="text-sm text-slate-600">Nenhum pedido de entrada registrado.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {usuario.pedidosEntrada.map((p) => (
              <li key={p.diretoriaId} className="flex items-center justify-between py-2">
                <span className="font-medium text-slate-900">{p.atleticaNome}</span>
                <span className="text-xs text-slate-600">{p.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Alterar senha</h2>

        <form onSubmit={(e) => void handleAlterarSenha(e)} className="space-y-3">
          <div>
            <label htmlFor={senhaAtualId} className="block text-sm font-medium text-slate-800">
              Senha atual
            </label>
            <input
              id={senhaAtualId}
              type="password"
              autoComplete="current-password"
              required
              maxLength={72}
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={novaSenhaId} className="block text-sm font-medium text-slate-800">
              Nova senha
            </label>
            <input
              id={novaSenhaId}
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
            />
          </div>

          {feedbackSenha && (
            <output className="block text-sm text-emerald-700">{feedbackSenha}</output>
          )}
          {erroSenha && (
            <p role="alert" className="text-sm text-red-700">
              {erroSenha}
            </p>
          )}

          <button
            type="submit"
            disabled={salvandoSenha}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {salvandoSenha ? "Atualizando..." : "Atualizar senha"}
          </button>
        </form>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Privacidade e direitos (LGPD)</h2>
        <p className="text-sm text-slate-600">
          Baixe uma cópia completa dos seus dados em JSON (incluindo seu CPF decifrado) ou exclua
          sua conta. Caso possua pedidos ou ingressos, seus dados pessoais serão anonimizados.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void handleExportarDados()}
            disabled={exportando}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:opacity-50"
          >
            <Download className="size-4" aria-hidden="true" />
            {exportando ? "Exportando..." : "Exportar meus dados"}
          </button>

          {!confirmandoExclusao && (
            <button
              type="button"
              onClick={() => setConfirmandoExclusao(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Excluir conta
            </button>
          )}
        </div>

        {confirmandoExclusao && (
          <form
            onSubmit={(e) => void handleExcluirConta(e)}
            className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-red-900">
              <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
              <span>Confirmar exclusão definitiva da conta</span>
            </div>

            <div>
              <label htmlFor={senhaExcluirId} className="block text-sm font-medium text-red-900">
                Digite sua senha atual para confirmar
              </label>
              <input
                id={senhaExcluirId}
                type="password"
                required
                maxLength={72}
                value={senhaExclusao}
                onChange={(e) => setSenhaExclusao(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-red-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-red-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={excluindo}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
              >
                {excluindo ? "Excluindo..." : "Confirmar exclusão"}
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={() => {
                  setConfirmandoExclusao(false);
                  setSenhaExclusao("");
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {erroLgpd && (
          <p role="alert" className="text-sm text-red-700">
            {erroLgpd}
          </p>
        )}
      </section>

      <CpfConsentModal
        aberto={modalCpfAberto}
        onFechar={() => setModalCpfAberto(false)}
        onSucesso={async () => {
          setModalCpfAberto(false);
          await atualizarSessao();
        }}
      />
    </div>
  );
}
