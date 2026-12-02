import { useDadosServidor } from '../../app/dados/contextoServidor';
import { favoritarServico } from './marketplaceApi';
import ImagemMarketplace from './ImagemMarketplace';
import { usePerfilPreparacao } from '../../app/dados/perfilNavegacao';
import { useState } from 'react';
import {
  Building2,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  nomeCategoria,
  normalizarBusca,
  precoServico,
} from './marketplaceDados';
import { PaginaMvp, VazioMvp } from '../../shared/ui/mvp';
import fotoLimpeza from '../casa/assets/servicos-joao-limpeza.jpg';
import { fotosMercado } from './content';
import { PerfilEmpresaMarketplace } from './empresaMarketplace';
import NavegacaoMarketplace from './navegacaoMarketplace';
import VoltarMarketplace from './voltarMarketplace';

const chaveFavoritos = 'iagora:marketplace-a:favoritos:v1';
const buscasRelacionadas = [
  {
    entrada: ['vazamento', 'vazando', 'cano', 'encanador', 'torneira'],
    termos: ['reparo de torneira', 'manutencao', 'hidraulico', 'encanamento'],
    sugestoes: ['reparo de torneira', 'manutenção hidráulica'],
  },
  {
    entrada: ['faxina', 'diarista'],
    termos: ['limpeza residencial', 'limpeza'],
    sugestoes: ['limpeza residencial'],
  },
];

function correspondenciasBusca(consulta) {
  const normalizada = normalizarBusca(consulta);
  const grupos = buscasRelacionadas.filter(grupo =>
    grupo.entrada.some(termo => normalizada.includes(termo))
  );
  return {
    termos: [...new Set(grupos.flatMap(grupo => grupo.termos))],
    sugestoes: [...new Set(grupos.flatMap(grupo => grupo.sugestoes))],
  };
}

export function FotoServico({ servico, destaque = false }) {
  const primeiro = Array.isArray(servico.fotos) ? servico.fotos[0] : undefined;
  const [falhou, setFalhou] = useState(false);
  const fotoReal =
    !falhou &&
    typeof primeiro === 'string' &&
    primeiro &&
    !primeiro.startsWith('/mock/');
  const fonte = fotoReal
    ? primeiro
    : servico.categoria === 'limpeza'
      ? fotoLimpeza
      : fotosMercado.equipeServicos;
  return (
    <>
      <ImagemMarketplace
        className='mercado-a-foto'
        src={fonte}
        alt=''
        loading={destaque ? 'eager' : 'lazy'}
        onError={() => setFalhou(true)}
      />
      {!fotoReal && (
        <span className='mercado-a-foto-legenda'>Imagem ilustrativa</span>
      )}
    </>
  );
}

function lerFavoritos(usuario) {
  try {
    const dados = JSON.parse(
      localStorage.getItem(`${chaveFavoritos}:${usuario}`)
    );
    return new Set(Array.isArray(dados) ? dados.filter(Number.isInteger) : []);
  } catch {
    return new Set();
  }
}

export function NotaServico({ nota }) {
  if (nota == null)
    return <span className='mercado-a-nota'>Sem avaliações</span>;
  return (
    <span className='mercado-a-nota'>
      <Star size={15} aria-hidden='true' />{' '}
      {Number(nota).toLocaleString('pt-BR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      })}
    </span>
  );
}

export default function CatalogoMarketplaceA({
  servicos,
  empresas,
  empresa,
  usuario,
  slug,
  pathname,
  dentroDaEmpresa,
  erroChat,
}) {
  const localizacao = useLocation();
  const preparacao = usePerfilPreparacao();
  const [params, setParams] = useSearchParams();
  const servidor = useDadosServidor();
  const [alterando, setAlterando] = useState(false);
  const [favoritosLocais, setFavoritos] = useState(() => servidor ? new Set() : lerFavoritos(usuario));
  const favoritos = servidor
    ? new Set(servidor.dados.servico_favorito?.map(servico => servico.id))
    : favoritosLocais;
  const [erro, setErro] = useState('');
  const prefixo = dentroDaEmpresa ? '/empresa/marketplace' : '';
  const ehEmpresa = pathname.startsWith('/empresas/');
  const ehFavoritos = pathname === '/favoritos';
  const rotaCatalogo = dentroDaEmpresa
    ? '/empresa/marketplace'
    : ehFavoritos
      ? '/favoritos'
      : '/marketplace';
  const categoria = params.get('categoria') ?? slug ?? '';
  const busca = params.get('busca') || '';
  const relacionados = correspondenciasBusca(busca);
  const termosBusca = [normalizarBusca(busca), ...relacionados.termos].filter(Boolean);
  const regiao = params.get('regiao') || '';
  const vitrineMvp = pathname === '/marketplace' && !busca && !categoria && !regiao && !params.has('todos');
  const porEmpresa = new Map(empresas.map(e => [e.id, e]));
  const base = servicos.filter(
    s =>
      (!ehEmpresa || s.empresa_id === empresa?.id) &&
      (!ehFavoritos || favoritos.has(s.id))
  );
  const locais = [
    ...new Set(
      base.flatMap(s => porEmpresa.get(s.empresa_id)?.local_atendimento || [])
    ),
  ].sort();
  const categorias = [
    ...new Set(base.map(s => s.categoria).filter(Boolean)),
  ].sort();
  const resultados = base.filter(s => {
    const perfil = porEmpresa.get(s.empresa_id);
    return (
      (!categoria || s.categoria === categoria) &&
      (!regiao ||
        perfil?.local_atendimento?.some(local =>
          normalizarBusca(local).includes(normalizarBusca(regiao))
        )) &&
      (!termosBusca.length || termosBusca.some(termo => normalizarBusca(
        [s.titulo, s.descricao, perfil?.nome, nomeCategoria(s.categoria)].join(
          ' '
        )
      ).includes(termo)))
    );
  });

  const exibidos = vitrineMvp ? resultados.slice(0, 3) : resultados;

  async function alternarFavorito(id) {
    if (alterando) return;
    if (servidor) {
      setAlterando(true);
      setErro('');
      try {
        await favoritarServico(id, !favoritos.has(id));
        await servidor.atualizar();
      } catch (falha) {
        setErro(falha.message);
      } finally {
        setAlterando(false);
      }
      return;
    }
    const proximos = lerFavoritos(usuario);
    if (proximos.has(id)) proximos.delete(id);
    else proximos.add(id);
    try {
      localStorage.setItem(
        `${chaveFavoritos}:${usuario}`,
        JSON.stringify([...proximos])
      );
      setFavoritos(proximos);
      setErro('');
    } catch {
      setErro('Não foi possível atualizar seus favoritos no navegador.');
    }
  }

  if (ehEmpresa && !empresa)
    return (
      <PaginaMvp titulo='Empresa indisponível'>
        <Link className='mvp-link' to={rotaCatalogo}>
          Voltar ao catálogo
        </Link>
      </PaginaMvp>
    );

  return (
    <PaginaMvp cabecalho={false}>
      <div className='mercado-a'>
        {empresa ? (
          <>
            <VoltarMarketplace destino={rotaCatalogo} />
            <PerfilEmpresaMarketplace key={empresa.id} empresa={empresa} />
          </>
        ) : (
          <header className='mercado-a-cabecalho'>
            <h1>
              {ehFavoritos ? 'Serviços favoritos' : 'Empresas e serviços'}
            </h1>
            {dentroDaEmpresa ? (
              <Link to='/empresa/anunciar' className='mvp-primario'>
                Anunciar serviço
              </Link>
            ) : (
              <NavegacaoMarketplace
                ativa={ehFavoritos ? 'favoritos' : 'catalogo'}
              />
            )}
          </header>
        )}
        <div
          className={
            ehEmpresa ? 'mercado-a-ofertas-empresa' : 'mercado-a-diretorio'
          }
        >
          {!ehEmpresa && (
            <aside
              className='mercado-a-filtros'
              aria-label='Filtros do catálogo'
            >
              <h2>
                <SlidersHorizontal size={18} aria-hidden='true' /> Encontrar
                serviços
              </h2>
              <form
                key={pathname + params.toString()}
                className='mercado-a-busca'
                onSubmit={evento => {
                  evento.preventDefault();
                  const consulta = new URLSearchParams();
                  for (const [chave, valor] of new FormData(
                    evento.currentTarget
                  )) {
                    if (valor.trim() || (chave === 'categoria' && slug))
                      consulta.set(chave, valor.trim());
                  }
                  setParams(consulta);
                }}
              >
                <label>
                  <span>Serviço ou empresa</span>
                  <span className='mercado-a-campo-busca'>
                    <Search size={16} aria-hidden='true' />
                    <input
                      name='busca'
                      type='search'
                      placeholder='Ex.: faxina residencial'
                      defaultValue={busca}
                    />
                  </span>
                </label>
                <label>
                  <span>Região de atendimento</span>
                  <select name='regiao' defaultValue={regiao}>
                    <option value=''>Todas as regiões</option>
                    {regiao && !locais.includes(regiao) && (
                      <option value={regiao}>{regiao}</option>
                    )}
                    {locais.map(local => (
                      <option key={local} value={local}>
                        {local}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Categoria</span>
                  <select name='categoria' defaultValue={categoria}>
                    <option value=''>Todas</option>
                    {categoria && !categorias.includes(categoria) && (
                      <option value={categoria}>
                        {nomeCategoria(categoria)}
                      </option>
                    )}
                    {categorias.map(item => (
                      <option key={item} value={item}>
                        {nomeCategoria(item)}
                      </option>
                    ))}
                  </select>
                </label>
                <button type='submit' className='mvp-primario'>
                  Buscar
                </button>
              </form>
              {relacionados.sugestoes.length > 0 && (
                <p className='text-sm text-(--texto-apoio)' role='status'>
                  Também vou procurar por {relacionados.sugestoes.join(' e ')}.
                </p>
              )}
              {(busca || regiao || categoria) && (
                <Link className='mvp-link mercado-a-limpar' to={rotaCatalogo}>
                  Limpar filtros
                </Link>
              )}
            </aside>
          )}
          <section
            className='mercado-a-resultados'
            aria-labelledby='servicos-disponiveis'
          >
            <div className='mercado-a-resultados-topo'>
              <h2 id='servicos-disponiveis'>
                {ehEmpresa ? 'Serviços da empresa' : vitrineMvp ? 'Contratar serviços' : 'Serviços disponíveis'}
              </h2>
              <span role='status'>
                {exibidos.length}{resultados.length > exibidos.length && ' de ' + resultados.length}{' '}
                {exibidos.length === 1 ? 'serviço' : 'serviços'}
              </span>
            </div>
            {(erro || erroChat) && (
              <p className='mvp-confirmacao' role='alert'>
                {erro || erroChat}
              </p>
            )}
            {resultados.length ? (
              <ul className='mercado-a-grade'>
                {exibidos.map(s => {
                  const perfil = porEmpresa.get(s.empresa_id);
                  const salvo = favoritos.has(s.id);
                  return (
                    <li key={s.id} className='mercado-a-cartao'>
                      <div className='mercado-a-cartao-foto'>
                        <FotoServico servico={s} />
                        {!dentroDaEmpresa && !preparacao && (
                          <button
                            type='button'
                            aria-label={`Favoritar ${s.titulo}`}
                            aria-pressed={salvo}
                            onClick={() => alternarFavorito(s.id)}
                          >
                            <Heart
                              size={20}
                              fill={salvo ? 'currentColor' : 'none'}
                              aria-hidden='true'
                            />
                          </button>
                        )}
                      </div>
                      <div className='mercado-a-cartao-corpo'>
                        <div className='mercado-a-cartao-meta'>
                          <span>{nomeCategoria(s.categoria)}</span>
                          <NotaServico nota={s.nota} />
                        </div>
                        {s.holofote && (
                          <span className='self-start rounded-full bg-(--laranja-fundo) px-2.5 py-1 text-xs font-bold text-[#9d2c08]'>
                            Holofote
                          </span>
                        )}
                        <h3>
                          {dentroDaEmpresa ? (
                            s.titulo
                          ) : (
                            <Link
                              className='mercado-a-cartao-link'
                              to={`${prefixo}/servicos/${s.id}`}
                              data-gora-alvo='servico'
                              state={{
                                retorno: {
                                  url: localizacao.pathname + localizacao.search,
                                  rotulo: ehEmpresa
                                    ? 'Voltar ao perfil da empresa'
                                    : ehFavoritos
                                      ? 'Voltar aos favoritos'
                                      : 'Voltar ao catálogo',
                                  estado: ehEmpresa
                                    ? localizacao.state
                                    : undefined,
                                },
                              }}
                            >
                              {s.titulo}
                            </Link>
                          )}
                        </h3>
                        {dentroDaEmpresa ? (
                          <span className='mercado-a-empresa'>
                            <Building2 size={15} aria-hidden='true' />{' '}
                            {perfil.nome}
                          </span>
                        ) : (
                          <Link
                            className='mercado-a-empresa'
                            to={`${prefixo}/empresas/${perfil.id}`}
                            state={{
                              retorno: {
                                url: localizacao.pathname + localizacao.search,
                                rotulo: ehFavoritos
                                  ? 'Voltar aos favoritos'
                                  : 'Voltar ao catálogo',
                              },
                            }}
                          >
                            <Building2 size={15} aria-hidden='true' />{' '}
                            {perfil.nome}
                          </Link>
                        )}
                        <p>{s.descricao}</p>
                        {perfil.local_atendimento?.length > 0 && (
                          <span className='mercado-a-local'>
                            <MapPin size={15} aria-hidden='true' />{' '}
                            {perfil.local_atendimento.join(', ')}
                          </span>
                        )}
                        <div className='mercado-a-cartao-rodape'>
                          <strong>{precoServico(s)}</strong>
                          {!dentroDaEmpresa && (
                            <span
                              className='mercado-a-cartao-acao'
                              aria-hidden='true'
                            >
                              Ver serviço
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className='mercado-a-vazio'>
                <VazioMvp>
                  {ehFavoritos && !favoritos.size
                    ? 'Use o coração de um serviço para salvá-lo aqui.'
                    : 'Nenhum anúncio ativo corresponde a esta busca. Tente outra palavra ou região.'}
                </VazioMvp>
                {!ehFavoritos && (busca || regiao || categoria) && (
                  <Link className='mvp-link mt-3 inline-flex min-h-11 items-center' to={rotaCatalogo}>
                    Limpar filtros e ver todos os serviços
                  </Link>
                )}
              </div>
            )}
            {vitrineMvp && resultados.length > exibidos.length && (
              <Link className='mvp-link mt-4 inline-flex min-h-11 items-center' to='/marketplace?todos=1'>
                Ver todos os serviços
              </Link>
            )}
          </section>
        </div>
      </div>
    </PaginaMvp>
  );
}
