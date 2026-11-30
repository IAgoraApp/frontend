import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, MousePointer2 } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ContextoGora, useGora } from './goraContext';
import retratoGora from '../rotina/assets/robot.png';
import './goraGuia.css';

const rotaDinheiro = '/financas-b?visao=dinheiro';
const rotaTarefas = '/rotina?visao=lista';
const rotaCategorias = '/rotina?visao=categorias';
const caminhosPorPasso = {
  renda: 'gasto',
  gasto: 'fim',
  categoria: 'tarefa',
  tarefa: 'fim',
};
const passos = ['menu', ...Object.keys(caminhosPorPasso), 'fim', 'concluido'];

function lerProgresso(chave) {
  try {
    const salvo = JSON.parse(localStorage.getItem(chave));
    if (passos.includes(salvo?.passo)) return salvo.passo;
  } catch {
    // O guia também funciona sem armazenamento.
  }
  return 'menu';
}

function rotaObrigatoria(passo, preparacao, { pathname, search }) {
  const visao = new URLSearchParams(search).get('visao');
  if (passo === 'menu') {
    const inicio = preparacao ? '/home-b' : '/home';
    return pathname === inicio ? null : inicio;
  }
  if (preparacao) {
    return pathname === '/financas-b' && visao === 'dinheiro' ? null : rotaDinheiro;
  }
  if (passo === 'categoria') {
    return pathname === '/rotina' && visao === 'categorias' ? null : rotaCategorias;
  }
  // Após criar a categoria, a GORA ensina a voltar para a lista.
  if (passo === 'tarefa' && pathname === '/rotina' && visao === 'categorias') return null;
  return pathname === '/rotina' && visao === 'lista' ? null : rotaTarefas;
}

function planoDoGuia(passo, preparacao, categorias, { pathname, search }) {
  const visao = new URLSearchParams(search).get('visao');
  const noDinheiro = pathname === '/financas-b' && visao === 'dinheiro';
  const naRotina = pathname === '/rotina';
  if (passo === 'menu') {
    const rota = preparacao ? '/home-b' : '/home';
    const secao = preparacao ? 'Finanças' : 'Rotina';
    return {
      titulo: 'Abra ' + secao,
      fala: preparacao ? 'Clique em Finanças para começar a planejar as contas da mudança.' : 'Clique em Rotina para organizar o que você precisa fazer.',
      falaMenu: 'Oi, eu sou a GORA! Toque no ícone de três linhas para eu te mostrar por onde começar.',
      alvo: pathname === rota ? 'area-inicial' : null,
      rota,
      acao: 'Voltar ao início',
    };
  }
  if (passo === 'renda') return {
    numero: 1,
    titulo: 'Quanto entra no seu mês?',
    fala: 'Toque em Editar renda e informe quanto você recebe por mês.',
    alvo: noDinheiro ? 'renda' : null,
    rota: rotaDinheiro,
    acao: 'Abrir Meu dinheiro',
  };
  if (passo === 'gasto') return {
    numero: 2,
    titulo: 'Anote sua primeira despesa',
    fala: 'Use Adicionar gasto. Pode ser uma conta que você já paga, como a internet.',
    alvo: noDinheiro ? 'gasto' : null,
    rota: rotaDinheiro,
    acao: 'Abrir Meu dinheiro',
  };
  if (passo === 'categoria' || (passo === 'tarefa' && !categorias)) return {
    titulo: 'Crie onde guardar suas tarefas',
    fala: 'Uma categoria reúne tarefas parecidas. Crie uma chamada Casa, por exemplo.',
    alvo: naRotina && visao === 'categorias' ? 'categoria' : null,
    rota: rotaCategorias,
    acao: 'Abrir Categorias',
  };
  if (passo === 'tarefa') return {
    titulo: 'O que você precisa fazer?',
    fala: naRotina && visao === 'lista'
      ? 'Toque em Nova tarefa. Pode ser algo simples, como lavar a roupa.'
      : 'Abra a lista de tarefas para anotar o que você precisa fazer.',
    alvo: naRotina && visao === 'lista' ? 'tarefa' : null,
    rota: rotaTarefas,
    acao: 'Abrir lista de tarefas',
  };
  return {
    titulo: preparacao ? 'Seu primeiro balanço está pronto!' : 'Sua primeira tarefa está na lista!',
    fala: preparacao
      ? 'Veja quanto sobra em Saldo hoje. Quando encontrar um imóvel, use Meu plano para comparar os custos.'
      : 'Abra a lista sempre que quiser ver o que falta fazer. Você também encontra suas tarefas na agenda.',
  };
}

function RetratoGora() {
  return <span className='gora-retrato' aria-hidden='true'>
    <img src={retratoGora} alt='' width='46' height='46' />
  </span>;
}

function useAlvoVisivel(nome, ativo) {
  const { key } = useLocation();
  const [medida, medir] = useState(null);
  useEffect(() => {
    if (!ativo) return;
    let frame = 0;
    let alvoRevelado = null;
    let anterior = '';
    function atualizar() {
      const formulario = Boolean(document.querySelector('dialog[open], [data-gora-dica]'));
      const seletores = nome === 'area-inicial'
        ? ['[data-gora-alvo="area-inicial"]', '[data-gora-alvo="menu-principal"]']
        : nome ? ['[data-gora-alvo="' + nome + '"]'] : [];
      const alvo = seletores.flatMap(seletor => [...document.querySelectorAll(seletor)])
        .find(elemento => elemento.getClientRects().length && !elemento.closest('[inert]'));
      const identificador = alvo?.dataset.goraAlvo;
      const { innerWidth: largura, innerHeight: altura } = window;
      const caixa = !formulario && alvo?.getBoundingClientRect?.();
      if (caixa?.height && alvo !== alvoRevelado) {
        alvoRevelado = alvo;
        if (caixa.top < 0 || caixa.bottom > altura)
          alvo.scrollIntoView({ block: 'center', inline: 'nearest' });
        alvo.focus({ preventScroll: true });
      }
      const retangulo = caixa?.height && caixa.bottom > 0 && caixa.top < altura
        ? [Math.max(4, caixa.left - 6), Math.max(4, caixa.top - 6),
          Math.min(largura - 4, caixa.right + 6), Math.min(altura - 4, caixa.bottom + 6)]
        : null;
      const assinatura = JSON.stringify([formulario, retangulo, altura, identificador]);
      if (assinatura !== anterior) {
        anterior = assinatura;
        medir({ nome, formulario, retangulo, altura, key, identificador });
      }
    }
    function agendar() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(atualizar);
    }
    const observador = new MutationObserver(agendar);
    observador.observe(document.body, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['open', 'hidden', 'data-gora-alvo'],
    });
    window.addEventListener('scroll', agendar, true);
    window.addEventListener('resize', agendar);
    agendar();
    return () => {
      cancelAnimationFrame(frame);
      observador.disconnect();
      window.removeEventListener('scroll', agendar, true);
      window.removeEventListener('resize', agendar);
    };
  }, [nome, ativo, key]);
  return ativo && medida?.nome === nome && medida.key === key ? medida : null;
}

function BalaoGora({ plano, encerrar }) {
  const medida = useAlvoVisivel(plano.alvo, true);
  if (medida?.formulario) return null;
  const retangulo = medida?.retangulo;
  const [esquerda, topo, direita, fundo] = retangulo ?? [];
  const noMenu = medida?.identificador === 'menu-principal';
  const titulo = noMenu ? 'Abra o menu' : plano.titulo;
  return createPortal(
    <div className='gora-camada'>
      {retangulo && <div className='gora-spotlight' aria-hidden='true'
        style={{ left: esquerda, top: topo, width: direita - esquerda, height: fundo - topo }}
      >
        <span className='gora-seta' key={medida.identificador}><MousePointer2 size={20} fill='currentColor' /></span>
      </div>}
      <aside className='gora-balao' data-no-topo={retangulo && fundo > medida.altura * 0.57 ? 'sim' : undefined}
        aria-label='Tutorial da GORA'>
        <div className='gora-balao-topo'>
          <RetratoGora key={titulo} />
          <span>{plano.numero ? 'GORA · Passo ' + plano.numero + ' de 2' : 'GORA'}</span>
        </div>
        <div aria-live='polite' aria-atomic='true'>
          <h2>{titulo}</h2>
          <p>{noMenu ? plano.falaMenu : plano.fala}</p>
        </div>
        <div className='gora-acoes'>
          {!plano.rota
            ? <button type='button' className='gora-primario' onClick={encerrar}>
                <Check size={18} aria-hidden='true' /> Concluir tutorial
              </button>
            : !retangulo && plano.rota && !plano.alvo
              ? <Link className='gora-primario' to={plano.rota}>
                  {plano.acao} <ArrowRight size={18} aria-hidden='true' />
                </Link>
              : null}
        </div>
      </aside>
    </div>,
    document.body,
  );
}

export default function GoraGuia({ conta, preparacao, categorias, children }) {
  const localizacao = useLocation();
  const chave = 'iagora:guia-gora:v1:' + conta + ':' + (preparacao ? 'mudanca' : 'casa');
  const [passo, setPasso] = useState(() => lerProgresso(chave));
  const naHome = localizacao.pathname === (preparacao ? '/home-b' : '/home');
  function atualizar(proximo) {
    setPasso(proximo);
    try {
      localStorage.setItem(chave, JSON.stringify({ passo: proximo }));
    } catch {
      // Se o navegador bloquear o armazenamento, o progresso vale para a sessão aberta.
    }
  }
  const inicialDoPerfil = preparacao ? 'renda' : categorias ? 'tarefa' : 'categoria';
  const ativo = passo !== 'concluido';
  const encerrar = () => atualizar('concluido');
  const areaInicial = ativo && passo === 'menu' && naHome ? {
    item: preparacao ? '/financas-b' : '/rotina',
    rota: preparacao ? rotaDinheiro : categorias ? rotaTarefas : rotaCategorias,
    aoAbrir: () => atualizar(inicialDoPerfil),
  } : null;
  const contexto = {
    ativo,
    passo,
    areaInicial,
    concluirPasso: concluido => {
      const proximo = caminhosPorPasso[concluido];
      if (passo === concluido && proximo) atualizar(proximo);
    },
  };
  if (!conta) return children;
  const destino = ativo && rotaObrigatoria(passo, preparacao, localizacao);
  if (destino) return <Navigate to={destino} replace />;
  return (
    <ContextoGora.Provider value={contexto}>
      {children}
      {ativo && <BalaoGora plano={planoDoGuia(passo, preparacao, categorias, localizacao)}
        encerrar={encerrar} />}
    </ContextoGora.Provider>
  );
}

export function GoraDica({ passo, children }) {
  const guia = useGora();
  if (!guia?.ativo || passo !== guia.passo) return null;
  return (
    <div className='gora-dica' data-gora-dica='true'>
      <RetratoGora />
      <p><strong>GORA</strong> {children}</p>
    </div>
  );
}
