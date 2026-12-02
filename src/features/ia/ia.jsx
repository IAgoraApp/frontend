import { contaApi } from '../../app/dados/contaApi';
import { useSessao } from '../../app/dados/sessao';
import { usePerfilPreparacao } from '../../app/dados/perfilNavegacao';
import CartaoCriacao from './cartaoCriacao';
import { normalizarData } from '../../shared/datas';
import { acessoLocal } from '../../app/dados/acessoLocal';
import { useAvisoPerfilA } from '../../app/avisos/avisosPerfilA';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  House,
  Flag,
  ListChecks,
  Lock,
  MessageCircle,
  PanelLeft,
  Plus,
  Sparkles,
  ShoppingBasket,
  SprayCan,
  Wallet,
  X,
  Trash2,
  Truck,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useBancoMvp } from '../../app/dados/bancoMvp';
import BotaoMenuLateral from '../../app/layouts/components/botaoMenuLateral';
import useMenuLateral from '../../app/layouts/components/useMenuLateral';
import { useRotinaBanco } from '../rotina/hooks/useRotinaBanco';
import { Botao, Container, Titulo } from '../../shared/ui';
import { areasCriacao, criarRegistro } from './criarRegistros';
import { areasPreparacao, criarRegistroPreparacao } from './criarPreparacao';
import { salvarReceita } from '../cozinha/receitasDados';
import './ia.css';

function propostaValida(resposta) {
  const { receita, tarefa, lancamento, limpeza, compra } = resposta;
  if (
    typeof limpeza?.nome === 'string' && limpeza.nome.trim() &&
    Number.isInteger(limpeza.comodoId) && limpeza.comodoId > 0 &&
    typeof limpeza.comodo === 'string' && limpeza.comodo.trim() &&
    typeof limpeza.proximaVez === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(limpeza.proximaVez) &&
    normalizarData(limpeza.proximaVez) === limpeza.proximaVez
  ) return { ...limpeza, tipoRegistro: 'limpeza' };
  if (
    typeof compra?.nomeItem === 'string' && compra.nomeItem.trim() &&
    Number.isInteger(compra.quantidade) && compra.quantidade > 0 && compra.quantidade <= 10000 &&
    Number.isInteger(compra.listaId) && compra.listaId > 0 &&
    typeof compra.lista === 'string' && compra.lista.trim()
  ) return { ...compra, nome: compra.nomeItem, tipoRegistro: 'compra' };
  if (
    typeof lancamento?.nome === 'string' &&
    lancamento.nome.trim() &&
    lancamento.nome.length <= 150 &&
    ['receita', 'despesa'].includes(lancamento.tipo) &&
    Number.isFinite(lancamento.valor) &&
    lancamento.valor >= 0.01 &&
    lancamento.valor < 1e13 &&
    typeof lancamento.data === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(lancamento.data) &&
    normalizarData(lancamento.data) === lancamento.data &&
    /^\d+(?:\.\d{1,2})?$/.test(String(lancamento.valor)) &&
    typeof lancamento.pago === 'boolean' &&
    Number.isInteger(lancamento.categoriaId) &&
    lancamento.categoriaId > 0 &&
    typeof lancamento.categoria === 'string' &&
    lancamento.categoria.trim()
  )
    return { ...lancamento, tipoRegistro: 'lancamento' };
  if (
    typeof receita?.nome === 'string' &&
    receita.nome.trim() &&
    receita.nome.length <= 150 &&
    typeof receita.preparo === 'string' &&
    receita.preparo.trim() &&
    Array.isArray(receita.ingredientes) &&
    receita.ingredientes.length > 0 &&
    receita.ingredientes.length <= 30 &&
    receita.ingredientes.every(
      item =>
        typeof item?.nomeItem === 'string' &&
        item.nomeItem.trim() &&
        item.nomeItem.length <= 150 &&
        Number.isFinite(item.quantidade) &&
        item.quantidade >= 0.01 &&
        item.quantidade < 1e8
    )
  )
    return { ...receita, tipoRegistro: 'receita' };

  if (
    typeof tarefa?.nome === 'string' &&
    tarefa.nome.trim() &&
    tarefa.nome.length <= 150 &&
    Number.isInteger(tarefa.categoriaId) &&
    tarefa.categoriaId > 0 &&
    typeof tarefa.categoria === 'string' &&
    tarefa.categoria.trim() &&
    ['unica', 'diaria', 'semanal', 'mensal'].includes(tarefa.frequencia) &&
    typeof tarefa.prazo === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(tarefa.prazo) &&
    normalizarData(tarefa.prazo.slice(0, 10)) === tarefa.prazo.slice(0, 10) &&
    /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(tarefa.prazo.slice(11))
  )
    return { ...tarefa, tipoRegistro: 'tarefa' };

  return null;
}

function contextoDaDemo(dados) {
  const usuario = dados.perfil?.user_id;
  const casa = dados.casa;
  const tarefas = dados.tarefas ?? [];
  return {
    rotina: {
      temTarefas: tarefas.length > 0,
      tarefas: tarefas.slice(0, 30).map(item => ({ nome: item.nome ?? item.title, prazo: item.prazo ?? item.date ?? '' })),
      horariosSemTarefaRegistrada: [],
      categorias: (dados.categorias ?? []).map(item => ({ id: item.id, nome: item.nome })),
    },
    financas: {
      categorias: (dados.b.categoria_financas ?? [])
        .filter(item => item.user_id === usuario)
        .map(item => ({ id: item.id, nome: item.nome })),
    },
    limpeza: {
      comodos: (dados.comodos ?? []).map(item => ({ id: item.id, nome: item.nome })),
      atividades: (dados.limpezas ?? []).map(item => ({ nome: item.nome, proximaVez: item.proxima_vez ?? '' })),
    },
    compras: {
      listas: (dados.b.compras ?? [])
        .filter(item => item.casa_id === casa?.id)
        .map(item => ({ id: item.id, nome: item.nome })),
    },
    receitas: (dados.b.receitas ?? [])
      .filter(item => item.user_id === usuario)
      .slice(0, 30)
      .map(item => ({ nome: item.nome, tipo: item.tipo ?? '' })),
  };
}

function salvarPropostaDemo(proposta, dados, despachar) {
  if (!acessoLocal || !dados.perfil?.user_id)
    throw new Error('A demonstração local não está disponível.');
  if (proposta.tipoRegistro === 'receita') {
    const id = salvarReceita(
      { nome: proposta.nome, descricao: proposta.descricao ?? '', preparo: proposta.preparo, tipo: '', status: 'rascunho' },
      proposta.ingredientes.map(item => ({ nome_item: item.nomeItem, quantidade: item.quantidade })),
      dados.perfil.user_id
    );
    return '/cozinha?visao=minhas&receita=' + id;
  }
  let area;
  let pedido;
  if (proposta.tipoRegistro === 'limpeza') {
    area = 'limpeza';
    pedido = `Atividade: ${proposta.nome}; cômodo: ${proposta.comodo}; data: ${proposta.proximaVez}`;
  } else if (proposta.tipoRegistro === 'compra') {
    area = 'compras';
    pedido = `Adicione ${proposta.quantidade} ${proposta.nomeItem} na lista ${proposta.lista}`;
  } else if (proposta.tipoRegistro === 'tarefa') {
    area = 'rotina';
    const repeticao = { diaria: 'diária', semanal: 'semanal', mensal: 'mensal' }[proposta.frequencia] ?? '';
    pedido = `Tarefa: ${proposta.nome}; data: ${proposta.prazo.slice(0, 10)}; horário: ${proposta.prazo.slice(11, 16)}; categoria: ${proposta.categoria}; ${repeticao}`;
  } else if (proposta.tipoRegistro === 'lancamento') {
    area = 'financas';
    const verbo = proposta.pago ? (proposta.tipo === 'receita' ? 'Recebi' : 'Gastei') : '';
    pedido = `${verbo} ${proposta.tipo}: R$ ${proposta.valor} em ${proposta.nome}; descrição: ${proposta.nome}; categoria: ${proposta.categoria}; data: ${proposta.data}`;
  }
  if (!area) throw new Error('Este tipo de registro não está disponível na demonstração.');
  const resultado = criarRegistro(area, pedido, dados, despachar);
  if (resultado.pendente) throw new Error(resultado.texto);
  return resultado.rota;
}

const sugestoes = [
  {
    Icone: Truck,
    titulo: 'Minha primeira mudança',
    texto: 'Por onde começar a planejar minha mudança?',
  },
  {
    Icone: House,
    titulo: 'Cuidar do meu canto',
    texto: 'Como organizar os cuidados com a casa?',
  },
  {
    Icone: ListChecks,
    titulo: 'Uma rotina mais leve',
    texto: 'Como montar uma rotina para a semana?',
  },
  {
    Icone: MessageCircle,
    titulo: 'Resolver um conflito',
    texto: 'Como conversar sobre a divisão das tarefas de casa?',
  },
];

const iconesCriacao = {
  rotina: ListChecks,
  limpeza: SprayCan,
  financas: Wallet,
  compras: ShoppingBasket,
  jornada: ListChecks,
  imoveis: House,
  dinheiro: Wallet,
  metas: Flag,
};

const conversasDaSessao = { itens: [], ativa: null };
const conversasPreparacao = { itens: [], ativa: null };

export default function InteligenciaArtificial() {
  const { key, pathname, state } = useLocation();
  const sessao = useSessao();
  return <AcessoIA key={key + ':' + (sessao?.token ?? '')} pathname={pathname} state={state} sessao={sessao} />;
}

function AcessoIA({ pathname, state, sessao }) {
  const token = sessao?.token;
  const [resultado, setResultado] = useState(token ? 'carregando' : 'demo');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (!token) return;
    const controle = new AbortController();
    contaApi('/assistente/acesso', { token, signal: controle.signal })
      .then(dados => {
        if (!controle.signal.aborted)
          setResultado(dados.permitido ? 'liberado' : 'demo');
      })
      .catch(() => {
        if (!controle.signal.aborted) setResultado('erro');
      });
    return () => controle.abort();
  }, [token, tentativa]);

  if (resultado === 'liberado') {
    return <ConversaIA pathname={pathname} state={state} autenticacao={sessao} />;
  }
  if (resultado === 'demo') {
    return <ConversaIA pathname={pathname} state={state} autenticacao={null} />;
  }

  return (
    <Container como='main' classe='py-8 sm:py-14'>
      <section className='mx-auto max-w-xl rounded-2xl border border-(--borda-suave) bg-(--azul-fundo) p-5 sm:p-8'>
        <Titulo como='h1' classe='text-2xl font-extrabold sm:text-3xl'>GORA, seu assistente com IA</Titulo>
        {resultado === 'carregando' && <p className='mt-3' role='status'>Conferindo seu acesso…</p>}
        {resultado === 'erro' && (
          <>
            <p className='mt-3' role='alert'>Não foi possível conferir seu acesso agora.</p>
            <Botao type='button' classe='mt-4' onClick={() => {
              setResultado('carregando');
              setTentativa(valor => valor + 1);
            }}>Tentar novamente</Botao>
          </>
        )}
        {resultado === 'bloqueado' && (
          <>
            <p className='mt-3 flex items-center gap-2 font-bold text-(--azul-titulo)'>
              <Lock size={18} aria-hidden='true' className='shrink-0' /> Escolha um plano para continuar com a Gora
            </p>
            <p className='mt-2 text-(--texto-apoio)'>
              Use o assistente para planejar sua mudança, organizar tarefas e acompanhar os gastos da casa.
            </p>
            <Botao como={Link} to='/meus-planos' cor='laranja' classe='mt-5 min-h-11'>
              Ver planos
            </Botao>
          </>
        )}
      </section>
    </Container>
  );
}

function ConversaIA({ pathname, state, autenticacao }) {
  const rascunho = state?.rascunho;
  const preparacao = usePerfilPreparacao();
  const aceitaCriacao =
    !autenticacao && acessoLocal && (pathname === '/ia' || preparacao);
  const areasDisponiveis = preparacao ? areasPreparacao : areasCriacao;
  const sessao = preparacao ? conversasPreparacao : conversasDaSessao;
  const dados = useBancoMvp();
  const { despachar } = useRotinaBanco();
  const notificar = useAvisoPerfilA();
  const textoInicial =
    typeof rascunho === 'string' ? rascunho.slice(0, 2000) : '';
  const [conversas, setConversas] = useState(() =>
    autenticacao ? [] : sessao.itens
  );
  const conversasAtuais = useRef(conversas);
  const filaHistorico = useRef(Promise.resolve());
  const falhasHistorico = useRef(new Map());
  const [errosHistorico, setErrosHistorico] = useState([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(
    Boolean(autenticacao)
  );
  const [erroCarga, setErroCarga] = useState('');
  const [tentativaCarga, setTentativaCarga] = useState(0);
  const [ativa, setAtiva] = useState(() =>
    textoInicial || autenticacao ? null : sessao.ativa
  );
  const [texto, setTexto] = useState(textoInicial);
  const [area, setArea] = useState(() =>
    aceitaCriacao && Object.hasOwn(areasDisponiveis, state?.area)
      ? state.area
      : null
  );
  const [pedidoPendente, setPedidoPendente] = useState('');
  const seletor = useRef(null);
  const areaAtiva = area && areasDisponiveis[area];
  const IconeArea = area && iconesCriacao[area];
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const {
    automatico,
    recolhido: menuRecolhido,
    setRecolhidoManual,
    interacoes,
  } = useMenuLateral();
  const [copiada, setCopiada] = useState(null);
  const [erro, setErro] = useState('');
  const [mensagemPendente, setMensagemPendente] = useState('');
  const enviando = Boolean(mensagemPendente);
  const requisicao = useRef(null);
  const campo = useRef(null);
  const fim = useRef(null);
  const conversa = conversas.find(item => item.id === ativa);
  const mensagens = conversa?.mensagens ?? [];

  useEffect(() => {
    if (autenticacao) return;
    sessao.itens = conversas;
    sessao.ativa = ativa;
  }, [conversas, ativa, sessao, autenticacao]);

  useEffect(() => {
    fim.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [conversas, ativa, mensagemPendente]);

  useEffect(() => () => requisicao.current?.abort(), []);

  useEffect(() => {
    if (!autenticacao) return;
    const controle = new AbortController();
    contaApi('/assistente/historico', {
      token: autenticacao.token,
      signal: controle.signal,
    })
      .then(itens => {
        if (controle.signal.aborted) return;
        conversasAtuais.current = itens;
        setConversas(itens);
        if (!textoInicial) setAtiva(itens[0]?.id ?? null);
        setCarregandoHistorico(false);
      })
      .catch(falha => {
        if (!controle.signal.aborted) setErroCarga(falha.message);
      });
    return () => controle.abort();
  }, [autenticacao, tentativaCarga, textoInicial]);

  function persistirHistorico(id, conversa) {
    if (!autenticacao) return;
    const operacao = async () => {
      try {
        await contaApi('/assistente/historico/' + id, {
          token: autenticacao.token,
          metodo: conversa ? 'PUT' : 'DELETE',
          dados: conversa && {
            titulo: conversa.titulo,
            mensagens: conversa.mensagens.map(m =>
              m.registro?.estado === 'salvando'
                ? { ...m, registro: { estado: 'incerto' } }
                : m
            ),
          },
        });
        if (falhasHistorico.current.delete(id)) {
          setErrosHistorico([...falhasHistorico.current]);
        }
      } catch (falha) {
        falhasHistorico.current.set(id, falha.message);
        setErrosHistorico([...falhasHistorico.current]);
      }
    };
    filaHistorico.current = filaHistorico.current.then(operacao);
  }

  function alterarConversa(id, alterar, salvar = true) {
    const atual = conversasAtuais.current.find(item => item.id === id);
    const proxima = alterar(atual);
    const outras = conversasAtuais.current.filter(item => item.id !== id);
    const itens = proxima ? [proxima, ...outras] : outras;
    conversasAtuais.current = itens;
    setConversas(itens);
    if (salvar) persistirHistorico(id, proxima);
  }

  function escolherArea(proxima) {
    if (proxima !== area) setPedidoPendente('');
    setArea(proxima);
    if (seletor.current) seletor.current.open = false;
    campo.current?.focus();
  }

  function novaConversa() {
    setAtiva(null);
    setTexto('');
    escolherArea(null);
    setErro('');
    setHistoricoAberto(false);
    campo.current?.focus();
  }

  async function enviar(pergunta = texto, contexto = area) {
    const conteudo = pergunta.trim();
    if (!conteudo || requisicao.current || carregandoHistorico) return;
    if (seletor.current) seletor.current.open = false;
    const id = ativa ?? crypto.randomUUID();
    let resposta;
    if (autenticacao) {
      const controle = new AbortController();
      requisicao.current = controle;
      setMensagemPendente(conteudo);
      setTexto(conteudo);
      setErro('');
      try {
        const resultado = await contaApi('/assistente/conversas', {
          metodo: 'POST',
          token: autenticacao.token,
          signal: controle.signal,
          timeout: 35000,
          dados: {
            preparacao,
            mensagens: [
              ...mensagens.slice(-8).map(({ papel, texto }) => ({
                papel,
                texto: texto.slice(0, 4000),
              })),
              { papel: 'usuario', texto: conteudo },
            ],
          },
        });
        const proposta = propostaValida(resultado);
        resposta = {
          texto:
            !proposta &&
            (resultado.receita || resultado.tarefa || resultado.lancamento || resultado.limpeza || resultado.compra)
              ? resultado.texto +
                '\n\nA proposta veio incompleta. Peça uma nova versão para poder salvar.'
              : resultado.texto,
          links: resultado.links,
          proposta,
          receitaSugerida: propostaValida({ receita: resultado.receitaSugerida }),
        };
      } catch (falha) {
        if (!controle.signal.aborted) {
          setErro(!falha.status || falha.status >= 500
            ? 'O assistente está indisponível agora. Sua mensagem foi mantida.'
            : falha.message);
        }
        return;
      } finally {
        requisicao.current = null;
        if (!controle.signal.aborted) setMensagemPendente('');
      }
    } else if (aceitaCriacao && Object.hasOwn(areasDisponiveis, contexto)) {
      const pedido = pedidoPendente
        ? pedidoPendente + '\n' + conteudo
        : conteudo;
      try {
        resposta = preparacao
          ? criarRegistroPreparacao(contexto, pedido, dados)
          : criarRegistro(contexto, pedido, dados, despachar);
        if (resposta.pendente) setPedidoPendente(pedido.slice(0, 4000));
        else escolherArea(null);
      } catch (falha) {
        resposta = {
          texto:
            falha.message ||
            'Não foi possível criar o registro. Tente novamente.',
        };
      }
    } else {
      setMensagemPendente(conteudo);
      setErro('');
      try {
        const resultado = await contaApi('/assistente/demo/conversas', {
          metodo: 'POST',
          timeout: 35000,
          dados: {
            preparacao,
            contextoDemo: acessoLocal ? contextoDaDemo(dados) : undefined,
            mensagens: [
              ...mensagens.slice(-8).map(({ papel, texto }) => ({
                papel,
                texto: texto.slice(0, 4000),
              })),
              { papel: 'usuario', texto: conteudo },
            ],
          },
        });
        const proposta = propostaValida(resultado);
        resposta = {
          texto:
            !proposta &&
            (resultado.receita || resultado.tarefa || resultado.lancamento || resultado.limpeza || resultado.compra)
              ? resultado.texto +
                '\n\nA proposta veio incompleta. Peça uma nova versão para poder salvar.'
              : resultado.texto,
          links: resultado.links,
          proposta,
          receitaSugerida: propostaValida({ receita: resultado.receitaSugerida }),
        };
      } catch (falha) {
        setMensagemPendente('');
        setTexto(conteudo);
        setErro(!falha.status || falha.status >= 500
          ? 'A IA da demonstração está indisponível. Confira se o backend está iniciado e tente novamente.'
          : falha.message);
        return;
      }
      setMensagemPendente('');
    }
    const novasMensagens = [
      {
        id: crypto.randomUUID(),
        papel: 'usuario',
        texto: conteudo,
        area: contexto,
      },
      { id: crypto.randomUUID(), papel: 'assistente', ...resposta },
    ];
    alterarConversa(id, anterior => ({
      id,
      titulo: anterior?.titulo ?? conteudo.slice(0, 70),
      mensagens: [...(anterior?.mensagens ?? []), ...novasMensagens],
    }));
    setAtiva(id);
    setTexto(atual =>
      !autenticacao || atual.trim() === conteudo ? '' : atual
    );
    setErro('');
    campo.current?.focus();
  }

  async function copiar(mensagem) {
    try {
      await navigator.clipboard.writeText(mensagem.texto);
      if (pathname === '/ia') notificar('Resposta copiada.');
      else setCopiada(mensagem.id);
      setErro('');
    } catch {
      setErro(
        'Não foi possível copiar. Selecione o texto da resposta e copie manualmente.'
      );
    }
  }

  return (
    <main
      className={aceitaCriacao ? 'ia-pagina layout-menu-lateral' : 'ia-pagina'}
      data-menu-recolhido={aceitaCriacao ? menuRecolhido : undefined}
    >
      <div className='ia-barra-mobile'>
        <button
          type='button'
          onClick={() => {
            setHistoricoAberto(!historicoAberto);
            setRecolhidoManual(false);
          }}
          aria-expanded={historicoAberto}
          aria-controls='ia-historico'
        >
          <PanelLeft size={18} /> Conversas
        </button>
        <button
          type='button'
          onClick={novaConversa}
          disabled={enviando || carregandoHistorico}
        >
          <Plus size={18} /> Nova conversa
        </button>
      </div>
      <aside
        id='ia-historico'
        className={`ia-historico ${historicoAberto ? 'ia-historico-aberto' : ''}`}
        aria-label='Histórico de conversas'
        {...(aceitaCriacao ? interacoes : {})}
      >
        <div className='ia-menu-topo'>
          <div className='ia-marca menu-lateral-rotulo'>
            <span className='ia-simbolo'>
              <Sparkles size={22} />
            </span>
            <div>
              <h1>I Agora IA</h1>
              <p>Um passo de cada vez.</p>
            </div>
          </div>
          {aceitaCriacao && !automatico && (
            <BotaoMenuLateral
              expandido={!menuRecolhido}
              aoAlternar={() => setRecolhidoManual(valor => !valor)}
              controla='ia-conversas'
            />
          )}
        </div>
        <button
          className='ia-nova'
          type='button'
          onClick={novaConversa}
          disabled={enviando || carregandoHistorico}
          aria-label='Nova conversa'
          title={menuRecolhido ? 'Nova conversa' : undefined}
        >
          <Plus size={18} aria-hidden='true' />
          <span className='menu-lateral-rotulo'>Nova conversa</span>
        </button>
        <div
          className='ia-conversas menu-lateral-detalhe'
          id='ia-conversas'
          inert={aceitaCriacao && menuRecolhido}
        >
          <h2>Suas conversas</h2>
          <div className='ia-lista'>
            {carregandoHistorico &&
              (erroCarga ? (
                <p role='alert' className='ia-sem-historico'>
                  {erroCarga}{' '}
                  <button
                    type='button'
                    className='ia-ver-registro'
                    onClick={() => {
                      setErroCarga('');
                      setTentativaCarga(valor => valor + 1);
                    }}
                  >
                    Recarregar histórico
                  </button>
                </p>
              ) : (
                <p role='status' className='ia-sem-historico'>
                  Carregando conversas…
                </p>
              ))}
            {!carregandoHistorico && !conversas.length && (
              <p className='ia-sem-historico'>
                Sua primeira conversa começa ao lado. Vamos pensar juntos?
              </p>
            )}
            {conversas.map(item => (
              <div
                className={`ia-conversa-item ${ativa === item.id ? 'ia-conversa-ativa' : ''}`}
                key={item.id}
              >
                <button
                  type='button'
                  disabled={enviando || carregandoHistorico}
                  aria-current={ativa === item.id ? 'true' : undefined}
                  onClick={() => {
                    setAtiva(item.id);
                    setTexto('');
                    escolherArea(null);
                    setErro('');
                    setHistoricoAberto(false);
                  }}
                >
                  <MessageCircle size={16} />
                  <span>{item.titulo}</span>
                </button>
                <button
                  type='button'
                  className='ia-excluir'
                  disabled={
                    enviando ||
                    carregandoHistorico ||
                    item.mensagens.some(m => m.registro?.estado === 'salvando')
                  }
                  aria-label={`Excluir conversa: ${item.titulo}`}
                  onClick={() => {
                    alterarConversa(item.id, () => null);
                    if (ativa === item.id) novaConversa();
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          {errosHistorico.length > 0 && (
            <p className='ia-nota-historico' role='alert'>
              A alteração no histórico ainda não foi salva.{' '}
              {errosHistorico[0][1]}{' '}
              <button
                type='button'
                className='ia-ver-registro'
                onClick={() => {
                  for (const [id] of errosHistorico) {
                    persistirHistorico(
                      id,
                      conversasAtuais.current.find(item => item.id === id) ??
                        null
                    );
                  }
                }}
              >
                Tentar novamente
              </button>
            </p>
          )}
          {!autenticacao && (
            <p className='ia-nota-historico'>
              Conversas de demonstração ficam nesta sessão.
            </p>
          )}
        </div>
      </aside>
      <section className='ia-espaco' aria-label='Chat com I Agora IA'>
        <header className='ia-topo'>
          <span>
            <Sparkles size={17} /> Seu assistente do dia a dia
          </span>
          {!autenticacao && <span className='ia-demo'>Demonstração</span>}
        </header>
        <div className='ia-conteudo'>
          {!mensagens.length && !enviando ? (
            <div className='ia-boas-vindas'>
              <div className='ia-emblema' aria-hidden='true'>
                <Sparkles size={34} strokeWidth={1.6} />
              </div>
              <h2>Uma mão para o seu próximo passo.</h2>
              <p>
                Da primeira mudança à rotina do seu canto. O que vamos organizar
                hoje?
              </p>
              <div className='ia-sugestoes'>
                {sugestoes.map(({ Icone, titulo, texto: sugestao }) => (
                  <button
                    type='button'
                    key={titulo}
                    disabled={enviando || carregandoHistorico}
                    onClick={() => enviar(sugestao, null)}
                  >
                    <Icone size={21} strokeWidth={1.7} />
                    <strong>{titulo}</strong>
                    <span>{sugestao}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div
              className='ia-mensagens'
              role='log'
              aria-label='Mensagens da conversa'
              aria-live='polite'
              aria-relevant='additions'
            >
              {mensagens.map(mensagem => (
                <article
                  key={mensagem.id}
                  className={`ia-mensagem ia-mensagem-${mensagem.papel}`}
                >
                  <div className='ia-autor'>
                    {mensagem.papel === 'assistente' && <Sparkles size={16} />}
                    <strong>
                      {mensagem.papel === 'usuario' ? 'Você' : 'I Agora IA'}
                    </strong>
                  </div>
                  {mensagem.area && (
                    <span className='ia-mensagem-area'>
                      Criar ·{' '}
                      {
                        (
                          areasDisponiveis[mensagem.area] ??
                          areasCriacao[mensagem.area] ??
                          areasPreparacao[mensagem.area]
                        )?.nome
                      }
                    </span>
                  )}
                  <p>{mensagem.texto}</p>
                  {(mensagem.proposta || mensagem.receitaSugerida) && (
                    <CartaoCriacao
                      proposta={mensagem.proposta ?? mensagem.receitaSugerida}
                      compacto={!mensagem.proposta}
                      registro={mensagem.registro}
                      sessao={autenticacao}
                      preparacao={preparacao}
                      salvarDemo={acessoLocal ? proposta => salvarPropostaDemo(proposta, dados, despachar) : undefined}
                      aoAtualizar={registro =>
                        alterarConversa(
                          conversa.id,
                          item => ({
                            ...item,
                            mensagens: item.mensagens.map(m =>
                              m.id === mensagem.id ? { ...m, registro } : m
                            ),
                          }),
                          registro.estado !== 'salvando'
                        )
                      }
                    />
                  )}
                  {mensagem.links?.length > 0 && (
                    <nav className='ia-links' aria-label='Páginas sugeridas'>
                      {mensagem.links.map(link => (
                        <Link
                          key={link.rota}
                          className='ia-ver-registro'
                          to={link.rota}
                        >
                          {link.titulo}
                        </Link>
                      ))}
                    </nav>
                  )}
                  {mensagem.rota && (
                    <Link className='ia-ver-registro' to={mensagem.rota}>
                      Ver registro
                    </Link>
                  )}
                  {mensagem.papel === 'assistente' && (
                    <button
                      className='ia-copiar'
                      type='button'
                      onClick={() => copiar(mensagem)}
                    >
                      {copiada === mensagem.id ? (
                        <Check size={14} />
                      ) : (
                        <Copy size={14} />
                      )}
                      {copiada === mensagem.id
                        ? 'Resposta copiada'
                        : 'Copiar resposta'}
                    </button>
                  )}
                </article>
              ))}
              {enviando && (
                <>
                  <article className='ia-mensagem ia-mensagem-usuario'>
                    <div className='ia-autor'>
                      <strong>Você</strong>
                    </div>
                    <p>{mensagemPendente}</p>
                  </article>
                  <article className='ia-mensagem ia-mensagem-assistente ia-aguardando'>
                    <div className='ia-autor'>
                      <Sparkles size={16} />
                      <strong>I Agora IA</strong>
                    </div>
                    <div className='ia-indicador' role='status'>
                      <span className='ia-sr-only'>Preparando resposta</span>
                      <i aria-hidden='true' />
                      <i aria-hidden='true' />
                      <i aria-hidden='true' />
                    </div>
                  </article>
                </>
              )}
              <div ref={fim} />
            </div>
          )}
        </div>
        <div className='ia-compositor'>
          {erro && (
            <div className='ia-erro'>
              <p role='alert'>{erro}</p>
              {autenticacao && texto.trim() && (
                <button type='button' className='ia-ver-registro' onClick={() => enviar()} disabled={enviando}>
                  Tentar novamente
                </button>
              )}
            </div>
          )}
          <form
            onSubmit={evento => {
              evento.preventDefault();
              enviar();
            }}
          >
            {areaAtiva && (
              <div className='ia-anexo'>
                <IconeArea size={16} aria-hidden='true' />
                <span>{areaAtiva.nome}</span>
                <button
                  type='button'
                  aria-label={'Remover anexo ' + areaAtiva.nome}
                  onClick={() => escolherArea(null)}
                >
                  <X size={15} aria-hidden='true' />
                </button>
              </div>
            )}
            <label className='ia-sr-only' htmlFor='ia-mensagem'>
              Sua mensagem para a I Agora IA
            </label>
            <textarea
              id='ia-mensagem'
              data-guia-secao-alvo='gora-pergunta'
              ref={campo}
              rows={2}
              maxLength={2000}
              value={texto}
              readOnly={enviando}
              placeholder={
                pedidoPendente
                  ? 'Complete os dados do registro…'
                  : (areaAtiva?.exemplo ?? 'Conte o que você precisa resolver…')
              }
              onFocus={() => {
                if (seletor.current) seletor.current.open = false;
              }}
              onChange={evento => setTexto(evento.target.value)}
              onKeyDown={evento => {
                if (
                  evento.key === 'Enter' &&
                  !evento.shiftKey &&
                  !evento.nativeEvent.isComposing &&
                  evento.keyCode !== 229
                ) {
                  evento.preventDefault();
                  evento.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <div className='ia-compositor-acoes'>
              {aceitaCriacao ? (
                <details
                  ref={seletor}
                  className='ia-criar'
                  onKeyDown={evento => {
                    if (evento.key === 'Escape' && evento.currentTarget.open) {
                      evento.preventDefault();
                      evento.currentTarget.open = false;
                      evento.currentTarget.querySelector('summary').focus();
                    }
                  }}
                >
                  <summary>
                    <Plus size={17} aria-hidden='true' /> Criar{' '}
                    <ChevronDown size={14} aria-hidden='true' />
                  </summary>
                  <ul aria-label='Áreas para criar registros'>
                    {Object.entries(areasDisponiveis).map(([id, item]) => {
                      const Icone = iconesCriacao[id];
                      return (
                        <li key={id}>
                          <button
                            type='button'
                            aria-pressed={area === id}
                            onClick={() => escolherArea(id)}
                          >
                            <Icone size={17} aria-hidden='true' /> {item.nome}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ) : (
                <span>Enter para enviar · Shift+Enter para nova linha</span>
              )}
              <button
                type='submit'
                className='ia-enviar'
                data-guia-secao-alvo='gora-enviar'
                disabled={!texto.trim() || enviando || carregandoHistorico}
                aria-label='Enviar mensagem'
              >
                <ArrowUp size={21} />
              </button>
            </div>
          </form>
          {preparacao && (
            <nav
              aria-label='Ferramentas de planejamento'
              className='flex flex-wrap justify-center gap-3 py-1 text-sm font-semibold'
            >
              <Link className='underline' to='/minhajornada'>
                Minha jornada
              </Link>
              <Link className='underline' to='/financas-b'>
                Finanças
              </Link>
            </nav>
          )}
          <p className='ia-aviso'>
            {autenticacao
              ? 'O Gemini recebe as mensagens recentes e uma seleção de dados da sua conta para responder. Na camada gratuita, o Google pode usar esse conteúdo para melhorar seus produtos. Evite incluir dados sensíveis.'
              : aceitaCriacao
                ? 'Demonstração local. O modo Criar interpreta pedidos por regras e salva no banco de teste.'
                : 'Demonstração com respostas prontas, sem conexão com uma IA.'}
          </p>
        </div>
      </section>
    </main>
  );
}
