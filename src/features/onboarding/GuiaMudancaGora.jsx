import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { contaApi } from '../../app/dados/contaApi';
import { listarApi } from '../../app/dados/contratoApi';
import { trilhaMorar, aulasDaEtapa } from '../aprendendo/capitulosMorar';
import retrato from '../rotina/assets/robot.png';
import { ContextoGora } from './goraContext';
import './goraGuia.css';

const financeiro = [
  { id: 'financas:renda', titulo: 'Informe sua renda', fala: 'Abra Editar renda e salve o valor que entra no mês. Se ainda não recebe, diga isso aqui.' },
  { id: 'financas:gasto', titulo: 'Revise seus gastos atuais', fala: 'Use Adicionar gasto para anotar uma despesa. Se ainda não tem gastos, diga isso aqui.' },
];
const minimo = passos => Math.ceil(passos.length * 0.4);
const categoriasTrilha = {
  'primeiro-passo': 'mudanca',
  dinheiro: 'financas',
  imovel: 'moradia',
  cozinha: 'cozinha',
  limpeza: 'limpeza',
  manutencao: 'manutencao',
};

function tutoriaisDaEtapa(etapa, aulas) {
  const selecionados = aulasDaEtapa(etapa, aulas);
  return selecionados.length || !categoriasTrilha[etapa.id] ? selecionados :
    aulas.filter(aula => aula.categoria === categoriasTrilha[etapa.id]);
}

const rotaTrilha = etapa => '/aprendendo' + (etapa ? '?etapa=' + etapa.id : '') + '#trilha-morar-etapa-titulo';

function lerEntrada(chave) {
  try { return JSON.parse(sessionStorage.getItem(chave) || '{}'); } catch { return {}; }
}

function salvarEntrada(chave, dados) {
  try { sessionStorage.setItem(chave, JSON.stringify({ ...lerEntrada(chave), ...dados })); } catch { /* mantém estado da página */ }
}

function anteriorLocal(chave) {
  try { return JSON.parse(localStorage.getItem(chave) || '[]'); } catch { return []; }
}

export default function GuiaMudancaGora({ conta, perfil, banco, sessao, children }) {
  const local = useLocation();
  const navegar = useNavigate();
  const chave = 'iagora:guia-mudanca:' + conta;
  const perfilId = perfil?.id;
  const [remoto, setRemoto] = useState(null);
  const [locais, setLocais] = useState(() => anteriorLocal(chave));
  const chaveEntrada = chave + ':entrada';
  const [entrada, setEntrada] = useState(() => lerEntrada(chaveEntrada).entrada ?? []);
  const [guia, setGuia] = useState(() => lerEntrada(chaveEntrada).guia ?? local.pathname === '/aprendendo');
  const [pausado, setPausado] = useState(() => Boolean(lerEntrada(chaveEntrada).pausado));
  const [oculto, setOculto] = useState(() => Boolean(lerEntrada(chaveEntrada).oculto));
  const [atividade, setAtividade] = useState(() => lerEntrada(chaveEntrada).atividade ?? null);
  const [pratica, setPratica] = useState(() => lerEntrada(chaveEntrada).pratica ?? null);
  const [parabens, setParabens] = useState(() => lerEntrada(chaveEntrada).parabens ?? null);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const gravando = useRef(false);
  const caminho = local.pathname.toLowerCase().replace(/\/$/, '') || '/';
  const trilha = caminho === '/aprendendo';
  const params = new URLSearchParams(local.search);
  const salvos = sessao ? remoto?.passos ?? [] : locais;
  const prontos = new Set(salvos);
  const plano = banco.dinheiro_preparacao?.find(item => item.user_id === conta);
  if (plano?.renda != null) prontos.add('financas:renda');
  if (plano?.gastos?.length) prontos.add('financas:gasto');
  const faltaFinancas = financeiro.find(item => !prontos.has(item.id));
  const acessoJornada = financeiro.filter(item => prontos.has(item.id)).length >= minimo(financeiro);
  const aulas = remoto?.aulas ?? banco.aula;
  const temCasa = remoto?.temCasa ?? Boolean(banco.casa?.some(item => item.user_id === conta && item.nome));

  useEffect(() => {
    if (!sessao || !perfilId) return;
    const controle = new AbortController();
    const opcoes = { signal: controle.signal };
    async function carregar() {
      const [passos, conteudo, progresso, dinheiro, gastos, casas] = await Promise.all([
        contaApi('/perfis/' + perfilId + '/guia-gora', opcoes),
        listarApi('/aulas', opcoes),
        listarApi('/progresso-aulas', opcoes),
        contaApi('/meu-dinheiro', opcoes),
        listarApi('/meu-dinheiro/gastos', opcoes),
        listarApi('/casas/user/' + sessao.id, opcoes),
      ]);
      const ids = [...new Set(trilhaMorar.flatMap(etapa => tutoriaisDaEtapa(etapa, conteudo).map(aula => aula.id)))];
      const quizzes = (await Promise.all(ids.map(id => listarApi('/aulas/' + id + '/quizzes', opcoes)))).flat();
      const feitos = await Promise.all(quizzes.map(async quiz => {
        const tentativas = await listarApi('/quizzes/' + quiz.id + '/tentativas', opcoes);
        return tentativas.some(item => item.pontuacao != null) ? quiz.id : null;
      }));
      if (!controle.signal.aborted) setRemoto(anterior => ({
        passos: [...new Set([...passos, ...(anterior?.passos ?? []),
          ...(dinheiro.renda != null ? ['financas:renda'] : []),
          ...(gastos.length ? ['financas:gasto'] : [])])],
        aulas: conteudo, quizzes, temCasa: casas.some(casa => Boolean(casa.nome)), feitos: feitos.filter(Boolean),
        tutoriais: progresso.filter(item => item.concluida ?? item.concluido ?? item.concluido_em).map(item => item.aula_id),
      }));
    }
    carregar().catch(falha => { if (!controle.signal.aborted) setErro(falha.message); });
    return () => controle.abort();
  }, [perfilId, sessao, tentativa]);

  function passosDaEtapa(etapa) {
    const atividades = !temCasa && etapa.semResidencia ? etapa.semResidencia : etapa.pratica;
    const tutoriais = tutoriaisDaEtapa(etapa, aulas).flatMap(aula => [
      { id: etapa.id + ':tutorial:' + aula.id, titulo: aula.titulo, rota: '/aprendendo?etapa=' + etapa.id + '&aula=' + aula.id,
        feito: remoto?.tutoriais.includes(aula.id) || banco.progresso_aula?.some(x => x.aula_id === aula.id && x.user_id === conta && x.concluida) },
      ...(remoto?.quizzes ?? banco.quiz ?? []).filter(quiz => quiz.aula_id === aula.id).map(quiz => ({
        id: etapa.id + ':quiz:' + quiz.id, titulo: quiz.titulo,
        rota: '/aprendendo?etapa=' + etapa.id + '&aula=' + aula.id + '&modo=quiz&quiz=' + quiz.id,
        feito: remoto?.feitos.includes(quiz.id) || banco.tentativa_quiz?.some(x => x.quiz_id === quiz.id && x.user_id === conta && x.pontuacao != null),
      })),
    ]);
    return [...tutoriais, ...atividades.map(([fala, rota], i) => ({
      id: etapa.id + ':pratica:' + i, titulo: 'Vamos praticar?', fala, rota,
      evento: rota?.startsWith('/rotina') ? 'tarefa'
        : rota === '/minhajornada/imoveis' && etapa.id === 'imovel' ? 'imovel'
        : rota === '/despensa' ? 'despensa'
        : rota === '/cozinha?visao=compras' ? 'compras'
        : rota?.includes('?visao=metas') ? 'meta'
        : null,
    })), { id: etapa.id + ':dica:0', titulo: etapa.pergunta, fala: etapa.resposta }];
  }

  const etapas = trilhaMorar.map(etapa => ({ ...etapa, passos: passosDaEtapa(etapa) }));
  const feita = passo => passo.feito || prontos.has(passo.id);
  const atual = etapas.find(etapa => etapa.passos.some(passo => !feita(passo)));
  const passo = atual?.passos.find(item => !feita(item));
  const naAula = trilha && Boolean(params.get('aula'));
  const ativo = Boolean(conta && !pausado && (guia || trilha || pratica || (!acessoJornada && caminho === '/financas-b')));
  const emFinancas = caminho === '/financas-b' && !pratica && Boolean(faltaFinancas);
  const liberadoPular = atual && entrada.filter(id => atual.passos.some(item => item.id === id)).length >= minimo(atual.passos);

  function mudarEntrada(dados) {
    salvarEntrada(chaveEntrada, dados);
    if ('entrada' in dados) setEntrada(dados.entrada);
    if ('guia' in dados) setGuia(dados.guia);
    if ('pausado' in dados) setPausado(dados.pausado);
    if ('oculto' in dados) setOculto(dados.oculto);
    if ('pratica' in dados) setPratica(dados.pratica);
    if ('atividade' in dados) setAtividade(dados.atividade);
    if ('parabens' in dados) setParabens(dados.parabens);
  }

  async function concluir(id) {
    if (gravando.current || !id || pausado || (sessao && (!perfilId || !remoto))) return;
    gravando.current = true;
    setErro('');
    try {
      if (!prontos.has(id)) {
        if (sessao && perfilId) {
          const passos = await contaApi('/perfis/' + perfilId + '/guia-gora', { metodo: 'PATCH', dados: { passo: id } });
          setRemoto(anterior => anterior && ({ ...anterior, passos: [...new Set([...anterior.passos, ...passos])] }));
        } else {
          const passos = [...new Set([...locais, id])];
          setLocais(passos);
          try { localStorage.setItem(chave, JSON.stringify(passos)); } catch { /* estado permanece na aba */ }
        }
        mudarEntrada({ entrada: [...new Set([...entrada, id])] });
      }
      const etapa = etapas.find(item => item.passos.some(p => p.id === id));
      mudarEntrada({ oculto: false, pratica: null, atividade: null });
      if (etapa) {
        const terminou = etapa.passos.every(item => item.id === id || feita(item));
        if (terminou) mudarEntrada({ parabens: { titulo: etapa.titulo } });
        navegar(rotaTrilha(etapa), { replace: true });
      } else if (id.startsWith('financas:')) {
        mudarEntrada({ guia: true });
        navegar(rotaTrilha(atual));
      }
    } catch (falha) {
      setErro(falha.message);
      setOculto(false);
    } finally {
      gravando.current = false;
    }
  }

  function abrirPasso() {
    mudarEntrada({ guia: true });
    if (!passo?.rota) { void concluir(passo?.id); return; }
    if (/:(tutorial|quiz):/.test(passo.id)) {
      mudarEntrada({ atividade: passo.id });
      navegar(passo.rota);
    } else {
      mudarEntrada({ pratica: passo, oculto: Boolean(passo.evento) });
      navegar(passo.rota);
    }
  }

  const pronto = !sessao || remoto;
  if (trilha && pronto && !acessoJornada)
    return <Navigate replace to='/financas-b?visao=dinheiro' />;
  const etapaSolicitada = etapas.find(item => item.id === params.get('etapa'));
  const etapaBloqueada = trilha && etapaSolicitada && atual && etapas.indexOf(etapaSolicitada) > etapas.indexOf(atual);
  if (pronto && etapaBloqueada)
    return <Navigate replace to={rotaTrilha(atual)} />;

  const contexto = {
    ativo, passo: emFinancas ? faltaFinancas.id.split(':')[1] : null,
    etapaAtual: atual?.id,
    concluirPasso: evento => {
      if (evento === pratica?.evento) return concluir(pratica.id);
      if (ativo && emFinancas && faltaFinancas.id === 'financas:' + evento) return concluir(faltaFinancas.id);
    },
    concluirAprendizado: id => atividade?.endsWith(':tutorial:' + id) ? concluir(atividade)
      : passo?.id === atual?.id + ':tutorial:' + id ? concluir(passo.id) : null,
    concluirQuiz: id => atividade?.endsWith(':quiz:' + id) ? concluir(atividade)
      : passo?.id === atual?.id + ':quiz:' + id ? concluir(passo.id) : null,
  };
  const boasVindas = pronto && conta && caminho === '/home-b' && !ativo && !pausado && atual;
  const mostrar = pronto && ativo && (emFinancas || atual || parabens);
  return <ContextoGora.Provider value={contexto}>
    {children()}
    {boasVindas && createPortal(
      <div className='gora-camada gora-conversa'>
        <section className='gora-balao gora-conversa-painel' aria-labelledby='gora-mudanca-boas-vindas'>
          <div className='gora-balao-topo'>
            <img className='gora-retrato' src={retrato} alt='' width='46' height='46' />
            <span>Gora</span>
          </div>
          <h2 id='gora-mudanca-boas-vindas'>Vamos preparar sua mudança?</h2>
          <p>{acessoJornada
            ? 'Vou te acompanhar pela trilha para você aprender o que fazer antes de mudar.'
            : 'Vamos começar pela renda e pelos gastos. Se ainda não tiver nenhum dos dois, eu te mostro como seguir.'}</p>
          <div className='gora-acoes'>
            <Link className='gora-primario' to={acessoJornada ? rotaTrilha(atual) : '/financas-b?visao=dinheiro'}
              onClick={() => mudarEntrada({ guia: true, entrada: [] })}>
              Começar com a Gora
            </Link>
          </div>
        </section>
      </div>,
      document.body,
    )}
    {erro && <aside className='gora-pratica' role='alert'>{erro}{!pronto && (
      <button type='button' onClick={() => { setErro(''); setTentativa(n => n + 1); }}>Tentar novamente</button>
    )}</aside>}
    {pausado && trilha && <button className='gora-voltar-conversa' type='button' onClick={() => {
      mudarEntrada({ entrada: [], pausado: false, guia: true });
    }}>Retomar com a Gora</button>}
    {mostrar && (oculto || naAula) ? (
      <button type='button' className='gora-execucao' aria-label='Gora acompanha a atividade'
        onClick={() => mudarEntrada({ oculto: false })} style={{ pointerEvents: 'auto' }}><img src={retrato} alt='' width='44' height='44' /></button>
    ) : mostrar && (
      <aside className='gora-pratica' aria-label='Orientação da Gora'>
        <div className='gora-pratica-dica'>
          <img src={retrato} alt='' width='44' height='44' />
          <div>
            <h2>{parabens ? 'Parabéns! Etapa concluída.' : emFinancas ? faltaFinancas.titulo : passo?.titulo}</h2>
            <p>{parabens ? parabens.titulo : emFinancas ? faltaFinancas.fala : pratica?.fala ?? passo?.fala ?? 'Abra o tutorial ou quiz indicado para continuar.'}</p>
          </div>
        </div>
        <div className='gora-acoes'>
          {parabens ? <button className='gora-primario' type='button' onClick={() => {
            mudarEntrada({ parabens: null }); navegar(atual ? rotaTrilha(atual) : '/minhajornada');
          }}>{atual ? 'Próxima etapa' : 'Abrir Minha Jornada'}</button>
          : emFinancas ? <button className='gora-opcao' type='button' onClick={() => concluir(faltaFinancas.id)}>
              {faltaFinancas.id.endsWith('renda') ? 'Ainda não tenho renda' : 'Ainda não tenho gastos'}
            </button>
          : pratica ? <button className='gora-primario' type='button' onClick={() => pratica.evento
              ? mudarEntrada({ oculto: true }) : concluir(pratica.id)}>
              {pratica.evento ? 'Continuar atividade' : 'Concluir e voltar à trilha'}
            </button>
          : <button className='gora-primario' type='button' onClick={abrirPasso}>{passo?.rota ? 'Abrir próximo passo' : 'Entendi'}</button>}
          {pratica?.evento === 'imovel' && <button className='gora-opcao' type='button' onClick={() => concluir(pratica.id)}>
            Ainda não tenho um imóvel em vista
          </button>}
          {liberadoPular && <button className='gora-opcao' type='button' onClick={() => {
            mudarEntrada({ pausado: true, pratica: null, atividade: null, oculto: false });
          }}>Pular tutorial</button>}
        </div>
      </aside>
    )}
    {pronto && !boasVindas && !ativo && !pausado && !trilha && atual && <Link className='gora-voltar-conversa' to={rotaTrilha(atual)}
      onClick={() => mudarEntrada({ guia: true, entrada: [] })}>Continuar com a Gora</Link>}
  </ContextoGora.Provider>;
}
