import { useEffect, useState } from 'react';
import { Check, Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contaApi } from '../../app/dados/contaApi';
import { rotaPerfilMoradia } from '../../app/dados/perfilNavegacao';
import { useSessao } from '../../app/dados/sessao';
import { Rodape } from '../../shared';
import { Botao, Container, Titulo } from '../../shared/ui';
import DadosPlano from './components/DadosPlano';

export function PlanosDisponiveis({ pagina = false }) {
  const sessao = useSessao();
  const [planos, setPlanos] = useState(null);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const planosPagos = planos?.filter(plano => Number(plano.preco) > 0);

  useEffect(() => {
    const controle = new AbortController();
    contaApi('/planos-assinatura', { signal: controle.signal })
      .then(lista => setPlanos(lista))
      .catch(falha => {
        if (!controle.signal.aborted) setErro(falha.message);
      });
    return () => controle.abort();
  }, [tentativa]);

  return (
    <section
      id='planos'
      className={pagina ? 'py-12 sm:py-16' : 'bg-(--azul-fundo) py-12 sm:py-16'}
      aria-labelledby='titulo-planos'
    >
      <Container>
        <Titulo
          como={pagina ? 'h1' : 'h2'}
          id='titulo-planos'
          classe='text-3xl font-extrabold sm:text-4xl'
        >
          Planos de assinatura
        </Titulo>
        <p className='mt-2 max-w-xl text-(--texto-apoio)'>
          Escolha como organizar a rotina, as finanças e a próxima mudança.
        </p>
        {planosPagos ? (
          <div className='mt-6 grid gap-4 lg:grid-cols-3'>
            <article className='min-w-0 rounded-2xl border border-(--borda-suave) bg-white p-5 sm:p-6'>
              <div className='flex flex-wrap items-baseline justify-between gap-2'>
                <h3 className='font-titulo text-lg font-extrabold text-(--azul-titulo)'>
                  Primeiro Passo
                </h3>
                <strong className='text-(--azul-titulo)'>Gratuito</strong>
              </div>
              <ul className='mt-3 grid gap-2 text-sm text-(--texto-apoio)'>
                <li className='flex items-start gap-2'>
                  <Check size={16} aria-hidden='true' className='shrink-0' />{' '}
                  Ferramentas básicas para organizar suas finanças e rotinas
                </li>
                <li className='flex items-start gap-2'>
                  <Lock size={16} aria-hidden='true' className='shrink-0' /> Sem
                  acesso ao GORA
                </li>
              </ul>
              {!sessao && (
                <Link
                  className='mt-4 inline-flex min-h-11 items-center font-bold text-[#9d2c08] underline underline-offset-4'
                  to='/login'
                >
                  Começar grátis
                </Link>
              )}
            </article>
            {planosPagos.map(plano => (
              <article
                key={plano.id}
                className='min-w-0 rounded-2xl border border-(--laranja-principal) bg-white p-5 sm:p-6'
              >
                <DadosPlano plano={plano} />
                <p className='mt-3 flex items-center gap-2 text-sm font-bold text-(--azul-titulo)'>
                  <Sparkles
                    size={17}
                    aria-hidden='true'
                    className='shrink-0 text-(--laranja-principal)'
                  />
                  {plano.limiteMensalGora} solicitações do GORA por mês
                </p>
                <Botao
                  como={Link}
                  cor='laranja'
                  classe='mt-4 min-h-11'
                  to={
                    sessao?.tipo === 1
                      ? rotaPerfilMoradia(sessao.momentoMoradia) +
                        '?visao=assinatura&plano=' +
                        plano.id
                      : '/login?plano=' + plano.id
                  }
                >
                  {sessao?.tipo === 1
                    ? 'Escolher ' + plano.nome
                    : 'Entre para assinar'}
                </Botao>
              </article>
            ))}
            {!planosPagos.length && (
              <p className='self-center text-(--texto-apoio)'>
                Nenhum plano pago disponível no momento.
              </p>
            )}
          </div>
        ) : erro ? (
          <div className='mt-3 grid justify-items-start gap-2'>
            <p role='alert'>Não foi possível consultar os planos.</p>
            <Botao
              type='button'
              variante='contorno'
              onClick={() => {
                setErro('');
                setTentativa(valor => valor + 1);
              }}
            >
              Tentar novamente
            </Botao>
          </div>
        ) : (
          <p className='mt-3' role='status'>
            Consultando planos…
          </p>
        )}
      </Container>
    </section>
  );
}

export function PaginaPlanos({ dentroDaConta = false }) {
  return (
    <>
      <main className='fundo-ondas'>
        <PlanosDisponiveis pagina />
      </main>
      <Rodape variante={dentroDaConta ? undefined : 'apresentacao'} />
    </>
  );
}
