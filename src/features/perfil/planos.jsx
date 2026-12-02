import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contaApi } from '../../app/dados/contaApi';
import { rotaPerfilMoradia } from '../../app/dados/perfilNavegacao';
import { useSessao } from '../../app/dados/sessao';
import { Botao, Container, Titulo } from '../../shared/ui';
import DadosPlano from './components/DadosPlano';

function apresentarPlano(plano) {
  if (plano.codigoComercial === 'INDEPENDENCIA') {
    return {
      ...plano,
      nome: 'Independência • Pro',
      descricao: 'Todos os recursos do Plus, com a ajuda da Gora também nas finanças e no planejamento de moradia.',
    };
  }
  if (plano.codigoComercial === 'CASA_EM_ORDEM') {
    return {
      ...plano,
      nome: 'Casa em Ordem • Plus',
      descricao: 'Ferramentas para organizar a casa e planejar a mudança, com a ajuda da Gora nas tarefas, nos cuidados da casa e nas receitas.',
    };
  }
  return plano;
}

export function PlanosDisponiveis({ pagina = false }) {
  const sessao = useSessao();
  const [planos, setPlanos] = useState(null);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const planosDisponiveis = planos?.filter(plano => plano.ativo !== false);
  const destinoEmpresa = sessao?.tipo === 2 ? '/empresa/planos' : '/cadastro-empresa';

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
        <>
        {planosDisponiveis ? (
          <div className='mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3' data-guia-secao-alvo='planos-lista'>
            {planosDisponiveis.filter(plano => plano.codigoComercial !== 'PRIMEIRO_PASSO').map(plano => {
              const planoExibido = apresentarPlano(plano);
              return (
              <article
                key={plano.id}
                className='min-w-0 rounded-2xl border border-(--laranja-principal) bg-white p-5 sm:p-6'
              >
                <DadosPlano plano={planoExibido} />
                {plano.limiteMensalGora != null && (
                  <p className='mt-3 flex items-center gap-2 text-sm font-bold text-(--azul-titulo)'>
                    <Sparkles size={17} aria-hidden='true' className='shrink-0 text-(--laranja-principal)' />
                    Até {plano.limiteMensalGora} solicitações por mês à IA
                  </p>
                )}
                {Number(plano.preco) > 0 && <Botao
                  como={Link}
                  cor='laranja'
                  classe='mt-4 min-h-11'
                  data-guia-secao-alvo='planos-escolher'
                  to={sessao?.tipo === 1
                    ? rotaPerfilMoradia(sessao.momentoMoradia) + '?visao=assinatura&plano=' + plano.id
                    : '/login?plano=' + plano.id}
                >{sessao?.tipo === 1 ? 'Escolher ' + planoExibido.nome : 'Entre para assinar'}</Botao>}
              </article>
            );})}
            <article className='min-w-0 rounded-2xl border border-(--borda-suave) bg-white p-5 sm:p-6'>
              <DadosPlano plano={{ nome: 'Primeiro Passo • Grátis', preco: 0, descricao: 'Ferramentas básicas para organizar suas finanças e sua rotina. Sem acesso à inteligência artificial Gora.' }} />
            </article>
            {!planosDisponiveis.length && (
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
        <section className='mt-12' aria-labelledby='titulo-planos-empresa'>
          <Titulo como='h2' id='titulo-planos-empresa' classe='text-2xl font-extrabold sm:text-3xl'>Planos para empresa</Titulo>
          <p className='mt-2 max-w-2xl text-(--texto-apoio)'>Opções para divulgar seus serviços e pagar comissão quando fechar uma contratação pelo I Agora.</p>
          <div className='mt-5 grid gap-4 sm:grid-cols-2'>
            <article className='rounded-2xl border border-(--borda-suave) bg-white p-5 sm:p-6'>
              <h3 className='font-titulo text-xl font-extrabold text-(--azul-titulo)'>Holofote</h3>
              <p className='mt-3 text-(--azul-titulo)'><strong>R$ 49,90/mês + 12% de comissão por serviço</strong></p>
              <p className='mt-2 text-sm text-(--texto-apoio)'>Sua empresa em destaque na plataforma, com mais visibilidade e uma comissão menor sobre os serviços fechados e pagos pelo I Agora.</p>
              <Botao como={Link} to={destinoEmpresa} cor='laranja' classe='mt-4 min-h-11'>Conhecer planos da empresa</Botao>
            </article>
            <article className='rounded-2xl border border-(--borda-suave) bg-white p-5 sm:p-6'>
              <h3 className='font-titulo text-xl font-extrabold text-(--azul-titulo)'>Vitrine</h3>
              <p className='mt-3 text-(--azul-titulo)'><strong>Cadastro gratuito + 15% de comissão por serviço</strong></p>
              <p className='mt-2 text-sm text-(--texto-apoio)'>Cadastre sua empresa e ofereça seus serviços na plataforma. Sem mensalidade: a comissão é cobrada quando um serviço é fechado e pago pelo I Agora.</p>
              <Botao como={Link} to={destinoEmpresa} variante='contorno' classe='mt-4 min-h-11'>Cadastrar empresa</Botao>
            </article>
          </div>
        </section>
        </>
      </Container>
    </section>
  );
}

export function PaginaPlanos({ dentroDaConta = false }) {
  return (
    <main className='fundo-ondas'>
      <PlanosDisponiveis pagina />
    </main>
  );
}
