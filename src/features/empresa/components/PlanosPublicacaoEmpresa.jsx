import { Link } from 'react-router-dom';
import { Megaphone, Sparkles } from 'lucide-react';
import { moeda } from '../../../app/dados/bancoMvp';
import { Botao } from '../../../shared/ui';
import { PaginaMvp, VazioMvp } from '../../../shared/ui/mvp';

export default function PlanosPublicacaoEmpresa({
  holofote,
  assinatura,
  servicos,
}) {
  const rotaAssinatura = '/empresa/perfil?visao=assinatura';
  const holofoteAtivo =
    holofote?.id === assinatura?.plano_id &&
    assinatura?.status === 'ativa' &&
    Boolean(assinatura.proxima_cobranca);

  return (
    <PaginaMvp
      titulo='Planos da empresa'
      descricao='Escolha como divulgar seus serviços no marketplace do I Agora.'
    >
      <div className='grid gap-4 sm:grid-cols-2'>
        <article className='rounded-xl border border-(--borda-suave) bg-(--azul-fundo) p-5 sm:p-6'>
          <h2 className='flex items-center gap-2 font-titulo text-xl font-extrabold'>
            <Megaphone size={20} aria-hidden='true' /> Vitrine
          </h2>
          <p className='mt-3 font-bold'>Publicação gratuita</p>
          <p className='mt-2 text-(--texto-apoio)'>
            Publique serviços aprovados sem custo. No MVP, a comissão de 15% é calculada ao confirmar uma contratação simulada.
          </p>
          <Botao
            como='a'
            href='#escolher-servico-plano'
            variante='contorno'
            classe='mt-4'
          >
            Escolher serviço
          </Botao>
        </article>
        {holofote ? (
          <article className='rounded-xl border border-(--laranja-principal) bg-white p-5 sm:p-6'>
            <h2 className='flex items-center gap-2 font-titulo text-xl font-extrabold'>
              <Sparkles
                size={20}
                aria-hidden='true'
                className='text-(--laranja-principal)'
              />{' '}
              Holofote
            </h2>
            <p className='mt-3'>
              <strong>{moeda(holofote.preco)}</strong> por mês
            </p>
            <p className='mt-2 text-(--texto-apoio)'>
              Divulgação paga dentro do catálogo. No MVP, o pagamento é simulado e a comissão cai para 12% nas contratações confirmadas.
            </p>
            <Botao
              como={Link}
              to={
                assinatura?.plano_id === holofote.id
                  ? rotaAssinatura
                  : `${rotaAssinatura}&plano=${holofote.id}`
              }
              cor='laranja'
              classe='mt-4'
            >
              {holofoteAtivo
                ? 'Gerenciar Holofote'
                : assinatura?.plano_id === holofote.id
                  ? 'Ver assinatura'
                  : 'Escolher Holofote'}
            </Botao>
          </article>
        ) : (
          <VazioMvp>Holofote indisponível no momento.</VazioMvp>
        )}
      </div>
      <section className='mt-6' aria-labelledby='escolher-servico-plano'>
        <h2
          id='escolher-servico-plano'
          className='font-titulo text-lg font-extrabold'
        >
          Escolha um serviço
        </h2>
        {servicos.length ? (
          <ul className='mvp-lista-simples'>
            {servicos.map(servico => (
              <li key={servico.id}>
                <Link
                  className='mvp-link inline-flex min-h-11 items-center'
                  to={`/empresa/anuncios/${servico.id}#publicacoes-anuncio`}
                >
                  {servico.titulo}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Botao como={Link} to='/empresa/anunciar' cor='laranja' classe='mt-3'>
            Cadastrar serviço
          </Botao>
        )}
      </section>
    </PaginaMvp>
  );
}
