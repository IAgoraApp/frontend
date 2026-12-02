import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { contaApi } from '../../app/dados/contaApi';
import { listarApi } from '../../app/dados/contratoApi';
import { etapasPorAssunto, trilhaMorar, aulasDaEtapa } from '../aprendendo/capitulosMorar';
import retrato from '../rotina/assets/robot.png';
import { BalaoGora, ConversaGora } from './GoraGuia';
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
const alvosAtividade = {
  renda: 'renda',
  gasto: 'gasto',
  'jornada-item': 'jornada-adicionar-item',
  tarefa: 'tarefa',
  categoria: 'categoria',
  imovel: 'imovel',
  despensa: 'despensa',
  compras: 'compras',
  meta: 'meta',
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
  const [estadoEntrada] = useState(() => lerEntrada(chaveEntrada));
  const [entrada, setEntrada] = useState(() => estadoEntrada.entrada ?? []);
  const [etapaInicial, setEtapaInicial] = useState(() => estadoEntrada.etapaInicial ?? trilhaMorar[0]?.id);
  const [guia, setGuia] = useState(() => estadoEntrada.guia ?? local.pathname === '/aprendendo');
  const [pausado, setPausado] = useState(() => Boolean(estadoEntrada.pausado));
  const [oculto, setOculto] = useState(() => Boolean(estadoEntrada.oculto));
  const [atividade, setAtividade] = useState(() => estadoEntrada.atividade ?? null);
  const [pratica, setPratica] = useState(() => estadoEntrada.pratica ?? null);
  const [parabens, setParabens] = useState(() => estadoEntrada.parabens ?? null);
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
        : rota?.startsWith('/minhajornada') ? 'jornada-item'
        : rota === '/despensa' ? 'despensa'
        : rota === '/cozinha?visao=compras' ? 'compras'
        : rota?.includes('?visao=metas') ? 'meta'
        : null,
    })), { id: etapa.id + ':dica:0', titulo: etapa.pergunta, fala: etapa.resposta }];
  }

  const indiceInicial = Math.max(0, trilhaMorar.findIndex(etapa => etapa.id === etapaInicial));
  const roteiro = [...trilhaMorar.slice(indiceInicial), ...trilhaMorar.slice(0, indiceInicial)];
  const etapas = roteiro.map(etapa => ({ ...etapa, passos: passosDaEtapa(etapa) }));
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
    if ('etapaInicial' in dados) setEtapaInicial(dados.etapaInicial);
    if ('guia' in dados) setGuia(dados.guia);
    if ('pausado' in dados) setPausado(dados.pausado);
    if ('oculto' in dados) setOculto(dados.oculto);
    if ('pratica' in dados) setPratica(dados.pratica);
    if ('atividade' in dados) setAtividade(dados.atividade);
    if ('parabens' in dados) setParabens(dados.parabens);
  }

  function escolherInicio(assunto) {
    const inicio = etapasPorAssunto[assunto] ?? 'dinheiro';
    mudarEntrada({
      etapaInicial: inicio,
      entrada: [],
      guia: true,
      pausado: false,
      oculto: false,
      pratica: null,
      atividade: null,
      parabens: null,
    });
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
      mudarEntrada({ pratica: passo, oculto: false });
      navegar(passo.rota);
    }
  }

  const pronto = !sessao || remoto;
  const etapaSolicitada = etapas.find(item => item.id === params.get('etapa'));
  const etapaBloqueada = trilha && etapaSolicitada && atual && etapas.indexOf(etapaSolicitada) > etapas.indexOf(atual);
  if (pronto && etapaBloqueada)
    return <Navigate replace to={rotaTrilha(atual)} />;

  const contexto = {
    ativo, passo: emFinancas ? faltaFinancas.id.split(':')[1] : null,
    etapaAtual: atual?.id,
    ordemEtapas: etapas.map(etapa => etapa.id),
    concluirPasso: evento => {
      if (evento === pratica?.evento) return concluir(pratica.id);
      if (ativo && emFinancas && faltaFinancas.id === 'financas:' + evento) return concluir(faltaFinancas.id);
    },
    concluirAprendizado: id => atividade?.endsWith(':tutorial:' + id) ? concluir(atividade)
      : passo?.id === atual?.id + ':tutorial:' + id ? concluir(passo.id) : null,
    concluirQuiz: id => atividade?.endsWith(':quiz:' + id) ? concluir(atividade)
      : passo?.id === atual?.id + ':quiz:' + id ? concluir(passo.id) : null,
  };
  const inicioGora = pronto && conta && caminho === '/home-b' && !ativo && !pausado && atual;
  const mostrar = pronto && ativo && (emFinancas || atual || parabens);
  const alvo = emFinancas ? alvosAtividade[faltaFinancas.id.split(':')[1]]
    : atividade || naAula ? 'aula-passo'
    : pratica ? alvosAtividade[pratica.evento]
      ?? (pratica.rota?.startsWith('/minhajornada') ? 'jornada-adicionar-item'
        : pratica.rota?.startsWith('/limpeza') ? 'limpeza'
        : pratica.rota?.startsWith('/marketplace') ? 'servico'
        : pratica.rota?.startsWith('/cozinha') ? 'receita' : null)
    : trilha ? 'trilha-morar-etapa-titulo' : null;
  const planoGora = {
    titulo: parabens ? 'Parabéns! Etapa concluída.'
      : emFinancas ? faltaFinancas.titulo
      : pratica?.titulo ?? passo?.titulo ?? 'Vamos seguir pela jornada',
    fala: parabens ? parabens.titulo
      : emFinancas ? faltaFinancas.fala
      : pratica?.fala ?? passo?.fala ?? 'Abra o próximo passo para continuar aprendendo comigo.',
    alvo,
  };
  const acaoPrimaria = parabens ? {
    rotulo: atual ? 'Próxima etapa' : 'Abrir Minha Jornada',
    aoClicar: () => {
      mudarEntrada({ parabens: null });
      navegar(atual ? rotaTrilha(atual) : '/minhajornada');
    },
  } : pratica ? {
    rotulo: pratica.evento ? 'Aguardando sua ação' : 'Concluir e voltar à trilha',
    aoClicar: () => pratica.evento ? mudarEntrada({ oculto: true }) : concluir(pratica.id),
    ocultarComAlvo: Boolean(pratica.evento),
  } : !emFinancas && !naAula ? {
    rotulo: passo?.rota ? 'Abrir próximo passo' : 'Entendi',
    aoClicar: abrirPasso,
  } : null;
  return <ContextoGora.Provider value={contexto}>
    {children()}
    {inicioGora && <ConversaGora escolher={escolherInicio} preparacao />}
    {erro && <aside className='gora-pratica' role='alert'>{erro}{!pronto && (
      <button type='button' onClick={() => { setErro(''); setTentativa(n => n + 1); }}>Tentar novamente</button>
    )}</aside>}
    {pausado && trilha && <button className='gora-voltar-conversa' type='button' onClick={() => {
      mudarEntrada({ entrada: [], pausado: false, guia: true });
    }}>Retomar com a Gora</button>}
    {mostrar && oculto ? (
      <button type='button' className='gora-execucao' aria-label='Gora acompanha a atividade'
        onClick={() => mudarEntrada({ oculto: false })} style={{ pointerEvents: 'auto' }}><img src={retrato} alt='' width='44' height='44' /></button>
    ) : mostrar && (
      <BalaoGora plano={planoGora} acaoPrimaria={acaoPrimaria}
        semRenda={emFinancas && faltaFinancas.id.endsWith('renda') ? () => concluir(faltaFinancas.id) : null}
        semGastos={emFinancas && faltaFinancas.id.endsWith('gasto') ? () => concluir(faltaFinancas.id) : null}
        alternativa={pratica?.evento === 'imovel' ? {
          rotulo: 'Ainda não tenho um imóvel em vista',
          aoClicar: () => concluir(pratica.id),
        } : null}
        pular={liberadoPular ? () => mudarEntrada({ pausado: true, pratica: null, atividade: null, oculto: false }) : null} />
    )}
    {pronto && !inicioGora && !ativo && !pausado && !trilha && atual && <Link className='gora-voltar-conversa' to={rotaTrilha(atual)}
      onClick={() => mudarEntrada({ guia: true, entrada: [] })}>Continuar com a Gora</Link>}
  </ContextoGora.Provider>;
}
