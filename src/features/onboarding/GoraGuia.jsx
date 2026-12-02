import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, MousePointer2, X } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ContextoGora, useGora } from './goraContext';
import { etapasPorAssunto, trilhaMorar, aulasDaEtapa } from '../aprendendo/capitulosMorar';
import { rotaImoveis } from '../preparacao/rotasMudanca';
import retratoGora from '../rotina/assets/robot.png';
import './goraGuia.css';

const rotaDinheiro = '/financas-b?visao=dinheiro';
const rotaTarefas = '/rotina?visao=lista';
const rotaCategorias = '/rotina?visao=categorias';
const foraDoTutorial = /^\/(financas-b|minhajornada)(\/|$)/;
const caminhosPorPasso = {
  renda: 'gasto',
  gasto: 'fim',
  categoria: 'tarefa',
  tarefa: 'fim',
};
const assuntos = {
  basico: {
    escolha: 'Quero aprender por onde começar',
    titulo: 'Vamos entender os primeiros passos',
    fala: 'Comece pensando no lugar onde quer morar, no que precisa levar e no que vai fazer na primeira semana. Separei um tutorial sobre como organizar a mudança.',
  },
  essenciais: {
    escolha: 'O que preciso ter em casa?',
    titulo: 'Comece pelo que você vai usar',
    fala: 'Pra primeira noite, pense em dormir, cozinhar, tomar banho e limpar. Roupa de cama, uma panela, itens de higiene e material de limpeza já dão um começo. Vamos montar sua lista?',
  },
  'sem-renda': {
    escolha: 'Ainda não tenho renda',
    titulo: 'Dá pra começar agora',
    fala: 'Você já pode aprender a organizar a casa e se preparar para a mudança. Deixe o orçamento pra quando tiver valores para anotar.',
  },
};
const rotaAulas = '/aprendendo';
const rotaTrilha = rotaAulas + '?etapa=primeiro-passo#trilha-morar-etapa-titulo';
const passos = ['menu', 'conversa', 'ajuda', ...Object.keys(assuntos), ...Object.keys(caminhosPorPasso),
  'fim', 'fim-aula', 'concluido'];

function lerProgresso(chave, legado, preparacao) {
  try {
    const salvo = JSON.parse(localStorage.getItem(chave));
    if (passos.includes(salvo?.passo)) return salvo.passo;
    if (preparacao && JSON.parse(localStorage.getItem(legado))?.passo === 'concluido') return 'concluido';
  } catch {
    // O guia também funciona sem armazenamento.
  }
  return preparacao ? 'conversa' : 'menu';
}

function lerPratica(chave, pathname) {
  if (pathname === rotaAulas) return null;
  try {
    return JSON.parse(sessionStorage.getItem(chave));
  } catch {
    return null;
  }
}

function salvarPratica(chave, pratica) {
  try {
    if (pratica) sessionStorage.setItem(chave, JSON.stringify(pratica));
    else sessionStorage.removeItem(chave);
  } catch {
    // A dica inicial pode ser lida mesmo sem armazenamento.
  }
}

function rotaObrigatoria(passo, preparacao, { pathname, search, state }) {
  if (passo === 'ajuda') return null;
  if (passo === 'concluido' || state?.praticaMorar) return null;
  if (preparacao && foraDoTutorial.test(pathname)) return null;
  const visao = new URLSearchParams(search).get('visao');
  if (passo === 'menu') {
    const inicio = preparacao ? '/home-b' : '/home';
    return pathname === inicio ? null : inicio;
  }
  if (preparacao) {
    if (passo === 'conversa') return null;
    if (assuntos[passo] || passo === 'fim-aula') {
      const etapa = etapasPorAssunto[passo] ?? 'primeiro-passo';
      return pathname === rotaAulas && new URLSearchParams(search).get('etapa') === etapa
        ? null
        : rotaAulas + '?etapa=' + etapa + '#trilha-morar-etapa-titulo';
    }
    return null;
  }
  if (passo === 'categoria') {
    return pathname === '/rotina' && visao === 'categorias' ? null : rotaCategorias;
  }
  // Após criar a categoria, a GORA ensina a voltar para a lista.
  if (passo === 'tarefa' && pathname === '/rotina' && visao === 'categorias') return null;
  return pathname === '/rotina' && visao === 'lista' ? null : rotaTarefas;
}

function planoDoGuia(passo, preparacao, categorias, aulas, { pathname, search }) {
  const params = new URLSearchParams(search);
  const visao = params.get('visao');
  const noDinheiro = pathname === '/financas-b' && visao === 'dinheiro';
  const naRotina = pathname === '/rotina';
  if (assuntos[passo]) {
    const assunto = assuntos[passo];
    const etapa = trilhaMorar.find(item => item.id === etapasPorAssunto[passo]);
    const aulaIndicada = passo === 'basico' ? aulasDaEtapa(etapa, aulas)[0] : null;
    const naAula = Boolean(aulaIndicada && aulaIndicada.id === Number(params.get('aula')));
    const noQuiz = naAula && params.get('modo') === 'quiz';
    const rotaEtapa = rotaAulas + '?etapa=' + etapasPorAssunto[passo] + '#trilha-morar-etapa-titulo';
    const rotaAula = aulaIndicada
      ? rotaAulas + '?etapa=' + etapasPorAssunto[passo] + '&aula=' + aulaIndicada.id
      : rotaEtapa;
    return {
      titulo: naAula ? 'Vamos aprender na prática' : assunto.titulo,
      fala: noQuiz ? 'Volte ao texto para ver a primeira orientação. O quiz fica disponível para depois.'
        : naAula ? 'Leia cada parte e use o botão abaixo do texto. No final, toque em Concluir tutorial para seguir comigo.' : assunto.fala,
      alvo: noQuiz ? null : naAula ? 'aula-passo' : 'aula-inicio',
      rota: noQuiz ? rotaAula : aulaIndicada ? rotaAula : rotaEtapa,
      acao: noQuiz ? 'Voltar ao texto' : aulaIndicada ? 'Abrir tutorial' : 'Ver passo a passo',
      encerrarAoAbrir: !aulaIndicada,
    };
  }
  if (passo === 'fim-aula') return {
    titulo: 'Você já deu o primeiro passo!',
    fala: 'Agora vamos ligar o que você aprendeu às ferramentas da casa. Eu te acompanho etapa por etapa, no seu ritmo.',
    proximaRota: rotaTrilha,
    proximaAcao: 'Continuar na trilha',
  };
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
    fala: 'Você já paga alguma conta, como internet? Use Adicionar gasto para anotar quanto paga por mês.',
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
      ? 'Veja quanto sobra em Saldo hoje. Se tiver um imóvel em vista, abra Minha jornada para estimar aluguel, luz e outras contas da casa.'
      : 'Abra a lista sempre que quiser ver o que falta fazer. Você também encontra suas tarefas na agenda.',
    proximaRota: preparacao ? rotaImoveis : undefined,
    proximaAcao: preparacao ? 'Abrir imóveis na Minha jornada' : undefined,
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
      if (nome !== 'aula-passo' && caixa?.height && alvo !== alvoRevelado) {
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
  return ativo && medida?.nome === nome && medida?.key === key ? medida : null;
}

export function BalaoGora({ plano, encerrar, conversar, semRenda, semGastos, areaInicial, acaoPrimaria, alternativa, pular }) {
  const medida = useAlvoVisivel(plano.alvo, true);
  if (medida?.formulario) return createPortal(
    <span className='gora-execucao' role='status' aria-label='Gora aguarda a conclusão da atividade'>
      <RetratoGora />
    </span>,
    document.body,
  );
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
          {acaoPrimaria && (!acaoPrimaria.ocultarComAlvo || !retangulo)
            ? <button type='button' className='gora-primario' onClick={acaoPrimaria.aoClicar}>
                {acaoPrimaria.rotulo} <ArrowRight size={18} aria-hidden='true' />
              </button>
            : areaInicial
            ? <Link className='gora-primario' to={areaInicial.rota} onClick={areaInicial.aoAbrir}>
                Começar pela Rotina <ArrowRight size={18} aria-hidden='true' />
              </Link>
            : plano.proximaRota
            ? <Link className='gora-primario' to={plano.proximaRota} onClick={encerrar}>
                {plano.proximaAcao} <ArrowRight size={18} aria-hidden='true' />
              </Link>
            : !plano.rota
            ? <button type='button' className='gora-primario' onClick={encerrar}>
                <Check size={18} aria-hidden='true' /> Concluir tutorial
              </button>
            : !retangulo && plano.rota && !plano.alvo
              ? <Link className='gora-primario' to={plano.rota} onClick={plano.encerrarAoAbrir ? encerrar : undefined}>
                  {plano.acao} <ArrowRight size={18} aria-hidden='true' />
                </Link>
              : null}
          {semRenda && <button className='gora-opcao' type='button' onClick={semRenda}>Ainda não tenho renda</button>}
          {semGastos && <button className='gora-opcao' type='button' onClick={semGastos}>Ainda não tenho gastos</button>}
          {alternativa && <button className='gora-opcao' type='button' onClick={alternativa.aoClicar}>{alternativa.rotulo}</button>}
          {pular && <button className='gora-opcao' type='button' onClick={pular}>Pular tutorial</button>}
          {conversar && <button className='gora-opcao' type='button' onClick={conversar}>Mudar de assunto</button>}
        </div>
      </aside>
    </div>,
    document.body,
  );
}

function GuiaDaPratica({ etapa, fala, voltarRota, voltarAcao, pular }) {
  const [recolhido, setRecolhido] = useState(false);
  const { pathname, search } = useLocation();
  const noChecklist = pathname === '/minhajornada';
  const noDestino = voltarRota === pathname + search;
  const conteudoDica = <div className='gora-pratica-dica' id='gora-pratica-fala' hidden={recolhido}>
    <RetratoGora />
    <div>
      <h2>Vamos praticar?</h2>
      <p>{noChecklist ? 'Use o checklist para acompanhar a etapa. Se quiser, use Adicionar item para anotar algo que faltou.' : fala}</p>
    </div>
  </div>;
  const acoes = <div className='gora-acoes'>
    <Link className='gora-primario' to={rotaAulas + '?etapa=' + etapa + '#trilha-morar-etapa-titulo'}>
      Voltar à trilha
    </Link>
    {voltarRota && !noDestino && !noChecklist && <Link className='gora-opcao' to={voltarRota}>
      Continuar em {voltarAcao || 'Minha jornada'}
    </Link>}
    <button type='button' className='gora-opcao' aria-controls='gora-pratica-fala'
      aria-expanded={!recolhido} onClick={() => setRecolhido(!recolhido)}>
      {recolhido ? 'Mostrar dica da GORA' : 'Recolher dica'}
    </button>
    <button type='button' className='gora-opcao' onClick={pular}>Pular tutorial</button>
  </div>;
  return (
    <aside className='gora-pratica' aria-label='Prática com a GORA'>
      {conteudoDica}{acoes}
    </aside>
  );
}

export function ConversaGora({ escolher, fechar, pular, preparacao, categorias, podeFechar = false }) {
  const primeiraResposta = useRef(null);
  useEffect(() => primeiraResposta.current?.focus(), []);
  return createPortal(
    <div className='gora-camada gora-conversa'>
      <section className='gora-balao gora-conversa-painel' aria-labelledby='gora-conversa-titulo'>
        <div className='gora-balao-topo'>
          <RetratoGora /><span>GORA</span>
          {podeFechar && <button type='button' className='gora-conversa-fechar'
            aria-label='Fechar ajuda da GORA' onClick={fechar}><X size={19} aria-hidden='true' /></button>}
        </div>
        <h2 id='gora-conversa-titulo'>{preparacao ? 'Quer morar sozinho? I Agora?' : 'O que você quer resolver em casa?'}</h2>
        <p>{preparacao
          ? 'Oi, eu sou a GORA! Eu te mostro por onde começar. O que você quer resolver hoje?'
          : 'Oi, eu sou a GORA. Escolha uma área e eu te levo até ela. Se quiser, também posso guiar sua primeira tarefa.'}</p>
        <div className='gora-respostas'>
          {preparacao ? <>
            {Object.entries(assuntos).map(([id, item]) => (
              <Link key={id} ref={id === 'basico' ? primeiraResposta : null}
                to={rotaAulas + '?etapa=' + etapasPorAssunto[id] + '#trilha-morar-etapa-titulo'}
                className='gora-opcao' onClick={() => escolher(id)}>
                {item.escolha}<ArrowRight size={16} aria-hidden='true' />
              </Link>
            ))}
            <Link to={rotaDinheiro} className='gora-opcao' onClick={() => escolher('renda')}>
              Quero planejar meus gastos<ArrowRight size={16} aria-hidden='true' />
            </Link>
          </> : <>
            <Link ref={primeiraResposta} to={categorias ? rotaTarefas : rotaCategorias} className='gora-opcao'
              onClick={() => escolher(categorias ? 'tarefa' : 'categoria')}>
              Organizar uma tarefa passo a passo<ArrowRight size={16} aria-hidden='true' />
            </Link>
            <Link to='/limpeza' className='gora-opcao' onClick={() => escolher('concluido')}>
              Cuidar da limpeza<ArrowRight size={16} aria-hidden='true' />
            </Link>
            <Link to='/cozinha' className='gora-opcao' onClick={() => escolher('concluido')}>
              Preparar uma receita<ArrowRight size={16} aria-hidden='true' />
            </Link>
            <Link to='/marketplace' className='gora-opcao' onClick={() => escolher('concluido')}>
              Encontrar um serviço<ArrowRight size={16} aria-hidden='true' />
            </Link>
          </>}
        </div>
        {pular && <button type='button' className='gora-opcao gora-pular-tutorial' onClick={pular}>
          Pular tutorial
        </button>}
      </section>
    </div>,
    document.body,
  );
}

export default function GoraGuia({ conta, preparacao, categorias, aulas = [], children }) {
  const localizacao = useLocation();
  const legado = 'iagora:guia-gora:v1:' + conta + ':' + (preparacao ? 'mudanca' : 'casa');
  const chave = preparacao ? legado.replace(':v1:', ':v2:') : legado;
  const [passo, setPasso] = useState(() => lerProgresso(chave, legado, preparacao));
  const naHome = localizacao.pathname === (preparacao ? '/home-b' : '/home');
  const { pathname } = localizacao;
  const chavePratica = 'iagora:trilha-pratica:' + conta;
  const novaPratica = localizacao.state?.praticaMorar;
  const praticaSalva = lerPratica(chavePratica, pathname);
  const podeRetomarPratica = Boolean(praticaSalva);
  const pratica = novaPratica ?? praticaSalva;
  const mostraPratica = preparacao && typeof pratica?.fala === 'string' &&
    trilhaMorar.some(etapa => etapa.id === pratica.etapa);
  const emPratica = mostraPratica && pathname !== rotaAulas;
  useEffect(() => {
    if (localizacao.state?.guiaSecao && passo !== 'concluido') {
      setPasso('concluido');
      try { localStorage.setItem(chave, JSON.stringify({ passo: 'concluido' })); } catch { /* mantém a navegação atual */ }
    }
  }, [chave, localizacao.state?.guiaSecao, passo]);
  useEffect(() => {
    if (preparacao && novaPratica && pathname !== rotaAulas)
      salvarPratica(chavePratica, novaPratica);
    else if (!preparacao || pathname === rotaAulas || (!podeRetomarPratica && !novaPratica))
      salvarPratica(chavePratica, null);
  }, [chavePratica, novaPratica, pathname, preparacao, podeRetomarPratica]);
  function atualizar(proximo) {
    setPasso(proximo);
    try {
      localStorage.setItem(chave, JSON.stringify({ passo: proximo }));
    } catch {
      // Se o navegador bloquear o armazenamento, o progresso vale para a sessão aberta.
    }
  }
  const inicialDoPerfil = preparacao ? 'renda' : categorias ? 'tarefa' : 'categoria';
  const ativo = passo !== 'concluido' && !localizacao.state?.guiaSecao;
  const passoFinanceiro = preparacao && ['renda', 'gasto', 'fim'].includes(passo);
  const noDinheiro = pathname === '/financas-b' &&
    new URLSearchParams(localizacao.search).get('visao') === 'dinheiro';
  const encerrar = () => atualizar('concluido');
  const areaInicial = ativo && passo === 'menu' && naHome ? {
    item: preparacao ? '/financas-b' : '/rotina',
    rota: preparacao ? '/financas-b' : categorias ? rotaTarefas : rotaCategorias,
    aoAbrir: () => atualizar(inicialDoPerfil),
  } : null;
  const contexto = {
    ativo,
    passo,
    areaInicial,
    assuntoAula: assuntos[passo] ? passo : null,
    concluirAprendizado: () => {
      if (passo === 'basico') {
        const etapa = trilhaMorar.find(item => item.id === etapasPorAssunto.basico);
        atualizar(aulasDaEtapa(etapa, aulas).length ? 'fim-aula' : 'concluido');
      }
      else if (passo === 'essenciais' || passo === 'sem-renda') atualizar('concluido');
    },
    concluirPratica: () => {
      if (preparacao && (assuntos[passo] || passo === 'fim-aula')) atualizar('concluido');
    },
    concluirPasso: concluido => {
      const proximo = caminhosPorPasso[concluido];
      if (passo === concluido && proximo) atualizar(proximo);
    },
  };
  if (!conta) return children();
  const destino = ativo && !emPratica && rotaObrigatoria(passo, preparacao, localizacao);
  if (destino) return <Navigate to={destino} replace />;
  const orientacao = mostraPratica && (
    <GuiaDaPratica key={pratica.etapa + ':' + pathname} etapa={pratica.etapa}
      fala={pratica.fala} voltarRota={pratica.voltarRota} voltarAcao={pratica.voltarAcao} pular={encerrar} />
  );
  return (
    <ContextoGora.Provider value={contexto}>
      {children(orientacao)}
      {passo === 'conversa' && !naHome
        ? <Link className='gora-voltar-conversa' to='/home-b'>Continuar com a GORA</Link> :
        passo === 'conversa' || passo === 'ajuda'
        ? <ConversaGora escolher={atualizar} fechar={encerrar}
            pular={passo === 'conversa' ? encerrar : null} preparacao={preparacao}
            categorias={categorias} podeFechar={passo === 'ajuda'} /> :
        emPratica ? null : preparacao && (assuntos[passo] || passo === 'fim-aula' || passo === 'menu') && foraDoTutorial.test(pathname)
          ? <Link className='gora-voltar-conversa' to={planoDoGuia(passo, preparacao, categorias, aulas, localizacao).rota}>Continuar com a GORA</Link> :
        passoFinanceiro && !noDinheiro
          ? <Link className='gora-voltar-conversa' to={rotaDinheiro}>Continuar com a GORA</Link> :
        ativo ? <BalaoGora plano={planoDoGuia(passo, preparacao, categorias, aulas, localizacao)}
          encerrar={encerrar} pular={encerrar}
          areaInicial={!preparacao ? areaInicial : null}
          conversar={preparacao ? () => atualizar('conversa') : null}
          semRenda={preparacao && passo === 'renda' ? () => atualizar('sem-renda') : null}
          semGastos={preparacao && passo === 'gasto' ? () => atualizar('fim') : null} /> :
        <button type='button' className='gora-voltar-conversa'
          aria-label='Abrir ajuda da GORA' onClick={() => atualizar('ajuda')}>
          Conversar com a GORA
        </button>}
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
