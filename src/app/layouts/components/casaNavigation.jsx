import {
  Archive,
  House,
  PanelLeftOpen,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import {
  useContext,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
} from 'react';
import BotaoMenuLateral from './botaoMenuLateral';
import useMenuLateral, { HoverMenuLateral } from './useMenuLateral';
import '../../../shared/ui/mvp.css';

const consultaMobile = '(max-width: 767px)';

function observarMobile(avisar) {
  const midia = window.matchMedia(consultaMobile);
  midia.addEventListener('change', avisar);
  return () => midia.removeEventListener('change', avisar);
}

const verificarMobile = () => window.matchMedia(consultaMobile).matches;
const mobileNoServidor = () => false;

const areas = [
  {
    rota: '/casa',
    nome: 'Minha casa',
    Icone: House,
    links: [],
  },
  {
    rota: '/limpeza',
    nome: 'Limpeza',
    Icone: Sparkles,
    inicial: 'inicio',
    links: [
      ['inicio', 'Atividades'],
      ['historico', 'Histórico de limpeza'],
    ],
  },
  {
    rota: '/cozinha',
    nome: 'Cozinha',
    Icone: Utensils,
    inicial: 'inicio',
    links: [
      ['inicio', 'Catálogo de receitas'],
      ['minhas', 'Minhas receitas'],
      ['favoritas', 'Favoritas', '/cozinha', 'casa-menu-receitas-mobile'],
      ['plano', 'Plano de preparo', '/cozinha', 'casa-menu-receitas-mobile'],
    ],
  },
  {
    rota: '/despensa',
    nome: 'Minha despensa',
    Icone: Archive,
    principal: true,
    links: [['compras', 'Lista de compras', '/cozinha']],
  },
];
export default function NavegacaoCasa() {
  const { pathname, search } = useLocation();
  const visao = new URLSearchParams(search).get('visao');
  return (
    <MenuLateralCasa
      titulo='Seu canto'
      IconeTitulo={House}
      rotulo='Navegação da casa'
      secoes={areas}
      pathname={pathname}
      visao={visao}
    />
  );
}

export function MenuLateralCasa({
  titulo,
  IconeTitulo,
  rotulo,
  secoes,
  pathname,
  visao,
  parametros,
}) {
  const dialogo = useRef(null);
  const idMenu = useId();
  const idTitulo = useId();
  const { key: chaveLocalizacao } = useLocation();
  const mobile = useSyncExternalStore(
    observarMobile,
    verificarMobile,
    mobileNoServidor
  );
  const hoverCompartilhado = useContext(HoverMenuLateral);
  const menu = useMenuLateral(hoverCompartilhado);
  const recolhido = !mobile && menu.recolhido;
  const alvoGuia = rotulo === 'Navegação da casa' ? 'casa-navegacao'
    : rotulo === 'Navegação da rotina' ? 'rotina-menu'
    : pathname.startsWith('/financas-b') ? 'financas-b-menu'
    : pathname === '/financas' ? 'financas-menu' : undefined;

  useEffect(() => {
    if (dialogo.current?.open) dialogo.current.close();
  }, [chaveLocalizacao]);

  const tituloMenu = (
    <p id={idTitulo} className='casa-menu-titulo menu-lateral-rotulo'>
      <IconeTitulo size={22} aria-hidden='true' />
      {titulo}
    </p>
  );

  const navegacao = (
    <nav id={idMenu} aria-label={rotulo}>
      {secoes.map(
        ({ rota, nome, Icone, inicial, principal, links, visaoDireta }) => {
          const linkAtivo = ([id, , destino = rota]) =>
            pathname === destino && (visao || inicial || null) === id;

          const principalAtivo =
            pathname === rota &&
            (visaoDireta
              ? visao === visaoDireta
              : !inicial || !visao || visao === inicial);

          const grupoAtivo =
            (principal && principalAtivo) || links.some(linkAtivo);

          return (
            <section key={nome}>
              {(principal || !links.length) && (
                <Link
                  className={`casa-menu-principal${principal ? ' casa-menu-link-grupo menu-lateral-detalhe' : ''}`}
                  inert={principal && recolhido ? true : undefined}
                  to={
                    visaoDireta
                      ? rota +
                        '?' +
                        new URLSearchParams({
                          ...parametros,
                          visao: visaoDireta,
                        })
                      : rota
                  }
                  aria-label={nome}
                  data-guia-secao-alvo={
                    (rotulo === 'Navegação da casa' && nome === 'Minha casa') ||
                    (rotulo === 'Navegação da rotina' && nome === 'Visão geral') ||
                    (pathname === '/financas' && nome === 'Visão geral') ||
                    (pathname.startsWith('/financas-b') && nome === 'Meu dinheiro')
                      ? alvoGuia : undefined
                  }
                  title={recolhido ? nome : undefined}
                  aria-current={principalAtivo ? 'page' : undefined}
                >
                  <Icone size={16} aria-hidden='true' />
                  <span className='menu-lateral-rotulo'>{nome}</span>
                </Link>
              )}
              {links.length > 0 && (
                <>
                  {!principal && (
                    <h2 className='menu-lateral-detalhe'>
                      <Icone size={16} aria-hidden='true' />
                      <span className='menu-lateral-rotulo'>{nome}</span>
                    </h2>
                  )}
                  {!mobile &&
                    (menu.automatico ? (
                      <span
                        className='casa-menu-grupo'
                        data-ativo={grupoAtivo}
                        aria-hidden='true'
                      >
                        <Icone size={16} />
                      </span>
                    ) : (
                      <button
                        type='button'
                        className='casa-menu-grupo'
                        aria-label={nome}
                        title={nome}
                        aria-controls={idMenu}
                        data-ativo={grupoAtivo}
                        onClick={evento => {
                          const grupo = evento.currentTarget.closest('section');
                          menu.setRecolhidoManual(false);
                          requestAnimationFrame(() => {
                            const link = grupo.querySelector('a');
                            const ativo = grupo.querySelector(
                              '[aria-current="page"]'
                            );
                            (ativo ?? link)?.focus();
                          });
                        }}
                      >
                        <Icone size={16} aria-hidden='true' />
                      </button>
                    ))}
                  <div
                    className='casa-menu-links menu-lateral-detalhe'
                    inert={recolhido}
                  >
                    {links.map(link => {
                      const [id, rotuloLink, destino = rota, classe] = link;
                      return (
                        <Link
                          key={rotuloLink}
                          className={classe}
                          to={
                            destino +
                            '?' +
                            new URLSearchParams({ ...parametros, visao: id })
                          }
                          aria-current={linkAtivo(link) ? 'page' : undefined}
                        >
                          {rotuloLink}
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          );
        }
      )}
    </nav>
  );

  if (mobile) {
    return (
      <div className='casa-menu-barra'>
        <button
          type='button'
          className='casa-menu-abrir'
          aria-label={`Abrir menu: ${titulo}`}
          aria-haspopup='dialog'
          aria-controls={`${idMenu}-gaveta`}
          data-guia-secao-alvo={alvoGuia}
          onClick={() => dialogo.current?.showModal()}
        >
          <PanelLeftOpen size={19} aria-hidden='true' />
          Menu
        </button>
        <dialog
          ref={dialogo}
          id={`${idMenu}-gaveta`}
          className='casa-menu casa-menu-gaveta'
          aria-labelledby={idTitulo}
          onClick={evento => {
            if (evento.target === evento.currentTarget)
              dialogo.current?.close();
          }}
        >
          <div className='casa-menu-gaveta-conteudo'>
            <div className='casa-menu-topo'>
              {tituloMenu}
              <button
                type='button'
                className='menu-lateral-alternar'
                aria-label='Fechar menu lateral'
                onClick={() => dialogo.current?.close()}
              >
                <X size={20} aria-hidden='true' />
              </button>
            </div>
            {navegacao}
          </div>
        </dialog>
      </div>
    );
  }

  return (
    <aside
      className='casa-menu'
      data-menu-recolhido={recolhido}
      {...menu.interacoes}
    >
      <div className='casa-menu-topo'>
        {tituloMenu}
        {!menu.automatico && (
          <BotaoMenuLateral
            expandido={!recolhido}
            aoAlternar={() => menu.setRecolhidoManual(valor => !valor)}
            controla={idMenu}
            data-guia-secao-alvo={alvoGuia}
          />
        )}
      </div>
      {navegacao}
    </aside>
  );
}
