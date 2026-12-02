import { useEffect, useRef } from 'react';
import { ArrowRight, BookOpen, Check } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import retratoGora from '../rotina/assets/robot.png';
import { useGora } from '../onboarding/goraContext';
import { aulasDaEtapa, trilhaMorar } from './capitulosMorar';
import './trilhaMorar.css';

const idTituloEtapa = 'trilha-morar-etapa-titulo';
const linkEtapa = etapa => '?etapa=' + etapa.id + '#' + idTituloEtapa;

export default function TrilhaMorar({
  aulas,
  progresso,
  etapa,
  temResidencia,
}) {
  const { hash, key } = useLocation();
  const guia = useGora();
  const titulo = useRef(null);
  const roteiroGuiado = guia?.ordemEtapas?.map(id => trilhaMorar.find(item => item.id === id)).filter(Boolean);
  const etapasVisiveis = roteiroGuiado?.length === trilhaMorar.length ? roteiroGuiado : trilhaMorar;
  const indice = etapasVisiveis.indexOf(etapa);
  const anterior = etapasVisiveis[indice - 1];
  const proxima = etapasVisiveis[indice + 1];
  const aulasSelecionadas = aulasDaEtapa(etapa, aulas);
  const pratica =
    !temResidencia && etapa.semResidencia ? etapa.semResidencia : etapa.pratica;

  useEffect(() => {
    if (hash !== '#' + idTituloEtapa) return;
    titulo.current?.scrollIntoView({ block: 'start' });
    titulo.current?.focus({ preventScroll: true });
  }, [hash, key]);

  return (
    <section className='trilha-morar' aria-labelledby='trilha-morar-titulo'>
      <header>
        <h2 id='trilha-morar-titulo'>Aprenda a morar sozinho com a GORA</h2>
        <p>
          Entenda o que fazer, experimente as ferramentas e volte à trilha
          sempre que precisar.
        </p>
      </header>
      <div className='trilha-morar-conteudo'>
        <ol
          className='trilha-morar-etapas'
          aria-label='Etapas para morar sozinho'
        >
          {etapasVisiveis.map((item, posicao) => (
            <li key={item.id}>
              <Link
                to={linkEtapa(item)}
                aria-current={item === etapa ? 'step' : undefined}
              >
                <span aria-hidden='true'>{posicao + 1}</span> {item.titulo}
              </Link>
            </li>
          ))}
        </ol>
        <section
          className='trilha-morar-etapa'
          aria-labelledby='trilha-morar-etapa-titulo'
          key={etapa.id}
        >
          <h3 id={idTituloEtapa} ref={titulo} tabIndex={-1} data-gora-alvo='trilha-morar-etapa-titulo'>
            {etapa.titulo}
          </h3>
          <div className='trilha-morar-gora'>
            <img src={retratoGora} alt='' width='44' height='44' />
            <p>
              <strong>GORA</strong> {etapa.fala}
            </p>
          </div>
          {Boolean(etapa.aulas.length || aulasSelecionadas.length) && (
            <div>
              <h4>Aprenda</h4>
              {aulasSelecionadas.length ? (
                <ul className='trilha-morar-links'>
                  {aulasSelecionadas.map(aula => (
                    <li key={aula.id}>
                      <Link to={'?etapa=' + etapa.id + '&aula=' + aula.id}>
                        {progresso.has(aula.id) ? (
                          <Check size={17} aria-hidden='true' />
                        ) : (
                          <BookOpen size={17} aria-hidden='true' />
                        )}
                        {aula.titulo}
                        {progresso.has(aula.id) && (
                          <span className='sr-only'>, concluída</span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  Ainda não há um tutorial cadastrado para esta etapa. A GORA
                  separou o passo a passo abaixo para você começar na prática.
                </p>
              )}
            </div>
          )}
          <div>
            <h4>Agora é com você</h4>
            <ol className='trilha-morar-pratica'>
              {pratica.map(([texto, rota, acao]) => (
                <li key={texto}>
                  {texto}{' '}
                  {rota && (
                    <Link
                      to={rota}
                      state={{ praticaMorar: {
                        etapa: etapa.id,
                        fala: texto,
                        voltarRota: rota,
                        voltarAcao: acao?.replace(/^(Abrir|Ver)\s+/, ''),
                      } }}
                      onClick={() => guia?.concluirPratica()}
                    >
                      {acao} <ArrowRight size={16} aria-hidden='true' />
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </div>
          <details>
            <summary>{etapa.pergunta}</summary>
            <p>{etapa.resposta}</p>
          </details>
          <nav
            className='trilha-morar-navegacao'
            aria-label='Continuar na trilha'
          >
            {anterior && <Link to={linkEtapa(anterior)}>Etapa anterior</Link>}
            {proxima && (
              <Link className='trilha-morar-proxima' to={linkEtapa(proxima)}>
                Próxima etapa <ArrowRight size={16} aria-hidden='true' />
              </Link>
            )}
            {!proxima && (
              <div className='trilha-morar-conclusao'>
                <img src={retratoGora} alt='' width='40' height='40' />
                <div>
                  <h4>Você já sabe por onde seguir</h4>
                  <p>
                    Volte a qualquer etapa quando precisar. Para organizar o que
                    ainda falta, use sua lista em Minha jornada.
                  </p>
                  <Link to='/minhajornada'>Abrir Minha jornada</Link>
                </div>
              </div>
            )}
          </nav>
        </section>
      </div>
    </section>
  );
}
