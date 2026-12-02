import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CircleCheck,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Play,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { alterarBancoPreparacao, useBancoMvp } from '../../app/dados/bancoMvp';
import { useDadosServidor } from '../../app/dados/contextoServidor';
import { concluirAula } from './aprendizadoApi';
import { Botao, EstadoVazio } from '../../shared/ui';
import LayoutPreparacao from '../preparacao/LayoutPreparacao';
import { proximoId } from '../preparacao/modelo';
import QuizAula from './QuizAula';
import { praticasDaAula } from './praticasAulas';
import TrilhaMorar from './TrilhaMorar';
import { aulasDaEtapa, etapasPorAssunto, trilhaMorar } from './capitulosMorar';
import { useGora } from '../onboarding/goraContext';
import fotoHero from '../landing-page/assets/momento-mudanca.jpg';
import fotoFinancas from '../onboarding/assets/onboarding-quero-morar-sozinho.jpg';
import fotoLimpeza from '../limpeza/assets/comodo-lavanderia.jpg';
import fotoCozinha from '../casa/assets/cozinha-comida-boa.jpg';
import fotoMoradia from '../encontrar-casa/assets/apartamento-vila-mariana.jpg';
import fotoManutencao from '../casa/assets/residencia-ambiente.png';
import '../../shared/ui/seloConcluido.css';
import './aprendendo.css';

const categorias = {
  financas: { nome: 'Finanças', foto: fotoFinancas, ordem: 1 },
  moradia: { nome: 'Moradia', foto: fotoMoradia, ordem: 2 },
  limpeza: { nome: 'Limpeza', foto: fotoLimpeza, ordem: 3 },
  culinaria: { nome: 'Culinária', foto: fotoCozinha, ordem: 4 },
  manutencao: {
    nome: 'Segurança e manutenção',
    foto: fotoManutencao,
    ordem: 5,
  },
};

function imagemAula(aula) {
  const foto = categorias[aula.categoria]?.foto ?? fotoHero;
  return (
    <img
      src={
        aula.imagem && !aula.imagem.startsWith('/mock/') ? aula.imagem : foto
      }
      onError={evento => {
        if (evento.currentTarget.getAttribute('src') !== foto)
          evento.currentTarget.src = foto;
      }}
      alt=''
    />
  );
}

const nomeCategoria = aula =>
  categorias[aula.categoria]?.nome ?? aula.categoria;

const titulosEtapas = {
  financas: [
    'Comece pela renda',
    'Separe os gastos',
    'Reserve para imprevistos',
  ],
  moradia: [
    'Compare o custo mensal',
    'Liste os gastos da entrada',
    'Use a visita para conferir',
  ],
  limpeza: [
    'Prepare os materiais',
    'Escolha por onde começar',
    'Separe os panos',
  ],
  culinaria: [
    'Monte um cardápio simples',
    'Prepare a bancada',
    'Planeje o reaproveitamento',
  ],
  manutencao: [
    'Conheça o imóvel',
    'Registre as pendências',
    'Organize os contatos',
  ],
};

const larguraTrilha = '(max-width: 680px)';
function observarLargura(notificar) {
  const consulta = window.matchMedia(larguraTrilha);
  consulta.addEventListener('change', notificar);
  return () => consulta.removeEventListener('change', notificar);
}
function tamanhoTrilha() {
  return window.matchMedia(larguraTrilha).matches ? 2 : 3;
}

function lerEtapa(chave) {
  try {
    return trilhaMorar.find(item => item.id === localStorage.getItem(chave));
  } catch {
    return undefined;
  }
}

function Estudo({
  aula,
  quizzes: quizzesOriginais,
  banco,
  executar,
  usuario,
  concluirEstudo,
  salvandoConclusao,
  erroConclusao,
  quizAtivo,
  quizInicial,
  alternarModo,
}) {
  const [passo, setPasso] = useState(0);
  const praticas = praticasDaAula(aula);
  const quizzes = [...quizzesOriginais, ...praticas];
  const [indiceQuiz, setIndiceQuiz] = useState(() =>
    Math.max(0, quizzes.findIndex(item => item.id === quizInicial))
  );
  const [registrosPratica, setRegistrosPratica] = useState({
    tentativa_quiz: [],
    resposta_quiz: [],
  });
  const quizAtual = quizzes[indiceQuiz] ?? quizzes[0];
  const praticaAtual = praticas.find(item => item.id === quizAtual.id);
  const bancoPratica = praticaAtual && {
    ...registrosPratica,
    questao: [praticaAtual.questao],
    alternativa: praticaAtual.alternativas,
  };

  function executarPratica(alterar) {
    const proximosRegistros = structuredClone(registrosPratica);
    alterar(proximosRegistros);
    setRegistrosPratica(proximosRegistros);
    return true;
  }

  const blocosOriginais = (aula.conteudo?.split(/\n\s*\n/) ?? [])
    .map(trecho => trecho.trim())
    .filter(Boolean)
    .map((texto, indice) => ({
      titulo: texto.startsWith('Para praticar,')
        ? 'Coloque em prática'
        : titulosEtapas[aula.categoria]?.[indice] ?? 'Neste tutorial',
      texto: texto.replace(/^\d+\.\s*/, '').replace(/[ \t]+/g, ' '),
    }));
  const blocos = [...blocosOriginais, ...praticas];
  const bloco = blocos[passo];

  return (
    <div className='aprendendo-estudo'>
      <header className='aprendendo-aula-capa'>
        {imagemAula(aula)}
        <div>
          <p>{nomeCategoria(aula)}</p>
          <h1>{aula.titulo}</h1>
        </div>
      </header>
      {quizzes.length > 0 && (
        <div
          className='aprendendo-modos'
          role='group'
          aria-label='Atividade do tutorial'
        >
          <button
            type='button'
            aria-pressed={!quizAtivo}
            onClick={() => alternarModo(false)}
          >
            <BookOpen size={16} aria-hidden='true' /> Tutorial
          </button>
          <button
            type='button'
            aria-pressed={quizAtivo}
            onClick={() => alternarModo(true)}
          >
            <ListChecks size={16} aria-hidden='true' /> Quiz
          </button>
        </div>
      )}
      {quizAtivo && quizzes.length > 0 ? (
        <div className='aprendendo-pratica'>
          {quizzes.length > 1 && (
            <label className='aprendendo-escolher-quiz'>
              <span className='sr-only'>Escolher quiz</span>
              <select
                value={indiceQuiz}
                onChange={evento => setIndiceQuiz(Number(evento.target.value))}
              >
                {quizzes.map((quiz, indice) => (
                  <option key={quiz.id} value={indice}>
                    {quiz.titulo}
                    {registrosPratica.tentativa_quiz.some(item =>
                      item.quiz_id === quiz.id && item.pontuacao != null
                    ) ? ' (respondido)' : ''}
                  </option>
                ))}
              </select>
            </label>
          )}
          <QuizAula
            key={quizAtual.id}
            quiz={quizAtual}
            banco={bancoPratica ?? banco}
            executar={praticaAtual ? executarPratica : executar}
            usuario={usuario}
            praticaLocal={Boolean(praticaAtual)}
            onConcluir={() => concluirEstudo(praticaAtual ? null : quizAtual.id)}
            aoProximoQuiz={indiceQuiz + 1 < quizzes.length
              ? () => setIndiceQuiz(indiceQuiz + 1)
              : undefined}
            salvandoConclusao={salvandoConclusao}
          />
        </div>
      ) : (
        <article className='aprendendo-aula' data-gora-alvo='aula-passo'>
          <div className='aprendendo-aula-corpo' aria-live='polite'>
            {bloco ? (
              <>
                <p className='aprendendo-passo'>
                  Passo {passo + 1} de {blocos.length}
                </p>
                <h3>{bloco.titulo}</h3>
                <p className='aprendendo-texto-aula'>
                  {bloco.texto}
                </p>
              </>
            ) : (
              <p>{aula.descricao?.trim()}</p>
            )}
            {aula.video_url && (
              <a href={aula.video_url} className='aprendendo-voltar'>
                <Play size={17} aria-hidden='true' /> Assistir ao tutorial
              </a>
            )}
          </div>
          <footer className='aprendendo-aula-acoes'>
            {passo > 0 && (
              <button
                type='button'
                className='aprendendo-seta'
                aria-label='Passo anterior'
                onClick={() => setPasso(passo - 1)}
              >
                <ChevronLeft size={20} aria-hidden='true' />
              </button>
            )}
            {passo + 1 < blocos.length ? (
              <Botao type='button' onClick={() => setPasso(passo + 1)}>
                Próximo passo
              </Botao>
            ) : (
              <>
                <Botao
                  type='button'
                  variante='contorno'
                  onClick={() => concluirEstudo(null)}
                  disabled={salvandoConclusao}
                >
                  <CircleCheck size={17} aria-hidden='true' />{' '}
                  {salvandoConclusao ? 'Concluindo…' : 'Concluir aula'}
                </Botao>
                {quizzes.length > 0 ? (
                  <Botao type='button' onClick={() => alternarModo(true)}>
                    Ir para o quiz
                  </Botao>
                ) : null}
              </>
            )}
          </footer>
        </article>
      )}
      {erroConclusao && <p role='alert' className='aprendendo-erro'>{erroConclusao}</p>}
    </div>
  );
}

export default function Aprendendo() {
  const guia = useGora();
  const { b, casa, perfil } = useBancoMvp();
  const servidor = useDadosServidor();
  const usuario = perfil?.user_id;
  const [params, setParams] = useSearchParams();
  const etapaSolicitada = trilhaMorar.find(item => item.id === params.get('etapa'));
  const chaveTrilha = usuario ? 'iagora:trilha-morar:' + usuario : null;
  const etapaSalva = chaveTrilha ? lerEtapa(chaveTrilha) : undefined;
  const etapa = etapaSolicitada ?? etapaSalva ?? trilhaMorar[0];
  useEffect(() => {
    if (!chaveTrilha || !etapaSolicitada) return;
    try {
      localStorage.setItem(chaveTrilha, etapaSolicitada.id);
    } catch {
      // A etapa selecionada continua disponível na URL.
    }
  }, [chaveTrilha, etapaSolicitada]);
  const [inicio, setInicio] = useState(0);
  const quantidade = useSyncExternalStore(
    observarLargura,
    tamanhoTrilha,
    () => 3
  );
  const [erro, setErro] = useState(null);
  const [salvandoConclusao, setSalvandoConclusao] = useState(false);
  const [filtro, setFiltro] = useState('todas');
  const aulas = b.aula.toSorted(
    (a, outra) =>
      (categorias[a.categoria]?.ordem ?? Infinity) -
        (categorias[outra.categoria]?.ordem ?? Infinity) || a.id - outra.id
  );
  const aula = aulas.find(item => item.id === Number(params.get('aula')));
  const progresso = new Set(
    b.progresso_aula
      .filter(item => item.user_id === usuario && item.concluida)
      .map(item => item.aula_id)
  );
  const concluidas = aulas.filter(item => progresso.has(item.id)).length;
  const assunto = guia?.assuntoAula;
  const etapaSugerida = trilhaMorar.find(item =>
    item.id === (etapasPorAssunto[assunto] ?? 'primeiro-passo')
  );
  const [sugerida] = aulasDaEtapa(etapaSugerida, aulas);
  const continuar = assunto === 'basico'
    ? sugerida
    : assunto ? null : aulas.find(item => !progresso.has(item.id)) ?? aulas[0];
  const quizzes = b.quiz.filter(item => item.aula_id === aula?.id);
  const aulasDoCapitulo = etapaSolicitada ? aulasDaEtapa(etapaSolicitada, aulas) : aulas;
  const indiceAula = aulasDoCapitulo.indexOf(aula);
  const proxima = indiceAula >= 0 ? aulasDoCapitulo[indiceAula + 1] : undefined;
  const consultaEtapa = 'etapa=' + etapa.id;
  const linkTrilha = '/aprendendo?etapa=' + etapa.id + '#trilha-morar-etapa-titulo';
  const visiveis = aulas.filter(
    item =>
      filtro === 'todas' || progresso.has(item.id) === (filtro === 'concluidas')
  );
  const ultimoInicio = Math.max(0, visiveis.length - quantidade);
  const primeiro = Math.min(inicio, ultimoInicio);

  function alternarModo(quizAtivo) {
    const proximos = new URLSearchParams(params);
    if (quizAtivo) proximos.set('modo', 'quiz');
    else proximos.delete('modo');
    setParams(proximos);
  }

  function executar(operacao) {
    try {
      alterarBancoPreparacao(operacao);
      setErro(null);
      return true;
    } catch (falha) {
      setErro({ aulaId: aula?.id, mensagem: falha.message });
      return false;
    }
  }

  async function salvarConclusao(concluida) {
    if (servidor) {
      try {
        await concluirAula(aula.id, concluida);
        await servidor.atualizar();
        setErro(null);
        return true;
      } catch (falha) {
        setErro({ aulaId: aula.id, mensagem: falha.message });
        return false;
      }
    }
    return executar(db => {
      const atual = db.progresso_aula.find(
        item => item.user_id === usuario && item.aula_id === aula.id
      );
      if (atual) atual.concluida = concluida;
      else
        db.progresso_aula.push({
          id: proximoId(db.progresso_aula),
          user_id: usuario,
          aula_id: aula.id,
          concluida,
        });
    });
  }

  async function concluirEstudo(quizId) {
    if (salvandoConclusao) return;
    setSalvandoConclusao(true);
    setErro(null);
    try {
      if (!progresso.has(aula.id) && !await salvarConclusao(true)) return;
      if (quizId != null && guia?.etapaAtual) await guia.concluirQuiz(quizId);
      else await guia?.concluirAprendizado(aula.id);
      setParams(consultaEtapa, { replace: true });
    } catch (falha) {
      setErro({ aulaId: aula.id, mensagem: falha.message });
    } finally {
      setSalvandoConclusao(false);
    }
  }

  return (
    <LayoutPreparacao
      titulo={aula ? undefined : 'Aprendendo a morar'}
      chaveSecao={aula?.id ?? 'catalogo'}
    >
      <div className='aprendendo-tela'>
        {erro && !aula && (
          <p role='alert' className='aprendendo-erro'>
            {erro.mensagem}
          </p>
        )}
        {aula ? (
          <>
            <nav
              className='aprendendo-navegacao-aula'
              aria-label='Navegação do tutorial'
            >
              <Link className='aprendendo-voltar' to={linkTrilha}>
                <ArrowLeft size={17} aria-hidden='true' /> Voltar para a trilha
              </Link>
              {proxima && (
                <Link className='aprendendo-voltar' to={'?aula=' + proxima.id + (consultaEtapa ? '&' + consultaEtapa : '')}>
                  Próximo tutorial
                </Link>
              )}
            </nav>
            <Estudo
              key={aula.id + ':' + (params.get('quiz') ?? '')}
              aula={aula}
              quizzes={quizzes}
              banco={b}
              executar={executar}
              usuario={usuario}
              concluirEstudo={concluirEstudo}
              salvandoConclusao={salvandoConclusao}
              erroConclusao={erro?.aulaId === aula.id ? erro.mensagem : undefined}
              quizAtivo={params.get('modo') === 'quiz'}
              quizInicial={Number(params.get('quiz'))}
              alternarModo={alternarModo}
            />
          </>
        ) : (
          <>
            <section
              className='aprendendo-capa'
              aria-labelledby='aprendendo-capa-titulo'
            >
              <div className='aprendendo-capa-texto'>
                <h2 id='aprendendo-capa-titulo'>
                  Prepare-se para morar sozinho
                </h2>
                <p>
                  Tutoriais práticos para organizar seu dinheiro, escolher seu canto
                  e cuidar da casa.
                </p>
                {assunto && continuar ? (
                  <Link className='aprendendo-cta' data-gora-alvo='aula-inicio'
                    to={'?etapa=' + etapaSugerida.id + '&aula=' + continuar.id}>
                    <BookOpen size={18} aria-hidden='true' />
                    <span>Abrir tutorial: {continuar.titulo}</span>
                  </Link>
                ) : assunto ? (
                  <Link className='aprendendo-cta' data-gora-alvo='aula-inicio'
                    to={'?etapa=' + etapaSugerida.id + '#trilha-morar-etapa-titulo'}
                    onClick={() => guia?.concluirAprendizado()}>
                    <BookOpen size={18} aria-hidden='true' />
                    <span>Ver passo a passo: {etapaSugerida.titulo}</span>
                  </Link>
                ) : (
                  <Link className='aprendendo-cta' to={linkTrilha}>
                    <BookOpen size={18} aria-hidden='true' />
                    <span>{etapaSalva ? 'Retomar a trilha' : 'Começar a trilha'}</span>
                  </Link>
                )}
                {aulas.length > 0 && (
                  <div className='aprendendo-progresso'>
                    <p>
                      {concluidas} de {aulas.length} tutoriais concluídos
                    </p>
                    <progress
                      max={aulas.length}
                      value={concluidas}
                      aria-label='Progresso dos tutoriais'
                    />
                  </div>
                )}
              </div>
              <img src={fotoHero} alt='' />
            </section>
            <TrilhaMorar aulas={aulas} progresso={progresso} etapa={etapa} temResidencia={Boolean(casa)} />
            <section aria-labelledby='aprendendo-trilha-titulo'>
              <div className='aprendendo-cabecalho-trilha'>
                <h2 id='aprendendo-trilha-titulo'>Biblioteca de tutoriais</h2>
                <label>
                  <span className='sr-only'>Filtrar tutoriais por progresso</span>
                  <select
                    value={filtro}
                    onChange={evento => {
                      setFiltro(evento.target.value);
                      setInicio(0);
                    }}
                  >
                    <option value='todas'>Todos os tutoriais</option>
                    <option value='pendentes'>Tutoriais pendentes</option>
                    <option value='concluidas'>Tutoriais concluídos</option>
                  </select>
                </label>
                <div className='aprendendo-setas-trilha'>
                  <button
                    type='button'
                    className='aprendendo-seta'
                    aria-label='Ver tutoriais anteriores'
                    disabled={primeiro === 0}
                    onClick={() => setInicio(primeiro - 1)}
                  >
                    <ChevronLeft size={19} aria-hidden='true' />
                  </button>
                  <button
                    type='button'
                    className='aprendendo-seta'
                    aria-label='Ver mais tutoriais'
                    disabled={primeiro === ultimoInicio}
                    onClick={() => setInicio(primeiro + 1)}
                  >
                    <ChevronRight size={19} aria-hidden='true' />
                  </button>
                </div>
              </div>
              {visiveis.length ? (
                <ol className='aprendendo-cartoes' aria-live='polite'>
                  {visiveis.slice(primeiro, primeiro + quantidade).map(item => (
                    <li key={item.id}>
                      <Link
                        to={'?aula=' + item.id}
                        className='aprendendo-cartao'
                      >
                        <div className='aprendendo-cartao-foto'>
                          {imagemAula(item)}
                          {progresso.has(item.id) && (
                            <span className='selo-concluido'>Concluído</span>
                          )}
                        </div>
                        <div className='aprendendo-cartao-texto'>
                          <p className='aprendendo-categoria'>
                            {nomeCategoria(item)}
                          </p>
                          <h3>{item.titulo}</h3>

                          <span className='aprendendo-cartao-rodape'>
                            {b.quiz.some(quiz => quiz.aula_id === item.id) ? (
                              <>
                                <ListChecks size={15} aria-hidden='true' /> Tutorial
                                e quiz
                              </>
                            ) : (
                              'Tutorial'
                            )}

                          </span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <EstadoVazio
                  titulo={
                    aulas.length
                      ? 'Nenhum tutorial neste filtro'
                      : 'Nenhum tutorial disponível'
                  }
                />
              )}
            </section>
          </>
        )}
      </div>
    </LayoutPreparacao>
  );
}
