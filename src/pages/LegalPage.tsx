import { Link } from "react-router";

interface LegalPageProps {
  tipo: "termos" | "privacidade";
}

export function LegalPage({ tipo }: LegalPageProps) {
  const isTermos = tipo === "termos";

  return (
    <article className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <header className="space-y-1 border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-bold text-slate-900">
          {isTermos ? "Termos de Uso" : "Política de Privacidade (LGPD)"}
        </h1>
        <p className="text-xs text-slate-500">Versão 1.0 · Atlus</p>
      </header>

      {isTermos ? (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            O Atlus conecta estudantes, membros e público geral às festas, eventos e produtos das
            atléticas universitárias de Cuiabá.
          </p>
          <p>
            Cada conta é pessoal e intransferível, vinculada a um endereço de e-mail confirmado por
            código de verificação (OTP). O RGA é opcional no cadastro e o vínculo automático só
            ocorre para cursos verificados com e-mail institucional confirmado.
          </p>
          <p>
            Ingressos são nominais e limitados por conta conforme as regras de cada evento. Pedidos
            não pagos dentro do prazo de reserva são expirados automaticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-4 text-sm leading-relaxed text-slate-700">
          <p>
            Coletamos apenas os dados necessários para autenticação, emissão de ingressos e
            prevenção de duplicidade ou fraudes.
          </p>
          <p>
            Seu CPF é solicitado uma única vez antes da primeira compra ou ingresso gratuito,
            mediante consentimento explícito. Ele é armazenado criptografado (AES-256-GCM) e nunca
            aparece em logs ou respostas comuns da API.
          </p>
          <p>
            Em{" "}
            <Link to="/perfil" className="font-medium text-indigo-700 underline">
              Minha conta
            </Link>
            , você pode exportar todos os seus dados em JSON ou solicitar a exclusão da conta a
            qualquer momento (com anonimização dos dados pessoais caso exista histórico financeiro).
          </p>
        </div>
      )}

      <div className="pt-2">
        <Link to="/" className="text-sm font-medium text-indigo-700 hover:underline">
          Voltar ao início
        </Link>
      </div>
    </article>
  );
}
