import { useEffect, useState } from 'react';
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
    <section id='planos' className={pagina ? 'py-12 sm:py-16' : 'bg-(--azul-fundo) py-12 sm:py-16'} aria-labelledby='titulo-planos'>
      <Container>
        <Titulo como={pagina ? 'h1' : 'h2'} id='titulo-planos' classe='text-3xl font-extrabold sm:text-4xl'>
          Planos de assinatura
        </Titulo>
        {planos ? (
          planos.length ? (
            <div className='mt-6 grid gap-4 md:grid-cols-2'>
              {planos.map(plano => (
                <article key={plano.id} className='min-w-0 rounded-2xl border border-(--borda-suave) bg-white p-5 sm:p-6'>
                  <DadosPlano plano={plano} />
                  <Link
                    className='mt-4 inline-flex min-h-11 items-center font-bold text-[#9d2c08] underline underline-offset-4 focus-visible:outline-2'
                    to={sessao?.tipo === 1
                      ? rotaPerfilMoradia(sessao.momentoMoradia) + '?visao=assinatura&plano=' + plano.id
                      : '/login?plano=' + plano.id}
                  >
                    {sessao?.tipo === 1 ? 'Escolher ' + plano.nome : 'Entre para assinar'}
                  </Link>
                </article>
              ))}
            </div>
          ) : <p className='mt-3 text-(--texto-apoio)'>Nenhum plano está disponível no momento.</p>
        ) : erro ? (
          <div className='mt-3 grid justify-items-start gap-2'>
            <p role='alert'>Não foi possível consultar os planos.</p>
            <Botao type='button' variante='contorno' onClick={() => {
              setErro('');
              setTentativa(valor => valor + 1);
            }}>Tentar novamente</Botao>
          </div>
        ) : <p className='mt-3' role='status'>Consultando planos…</p>}
      </Container>
    </section>
  );
}

export function PaginaPlanos() {
  return (
    <>
      <main className='fundo-ondas'><PlanosDisponiveis pagina /></main>
      <Rodape variante='apresentacao' />
    </>
  );
}
