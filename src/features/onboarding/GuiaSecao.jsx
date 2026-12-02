import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, MousePointer2 } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useSessao } from '../../app/dados/sessao';
import retratoGora from '../rotina/assets/robot.png';
import { guiaDaTela } from './guiasTelas';
import './guiaSecao.css';

const guias = {
  '/home|Início': ['Seu ponto de partida', 'Veja um resumo do que está acontecendo e escolha por onde continuar.', 'Atalhos da página levam direto às áreas mais usadas.', 'A GORA pode ajudar a encontrar o próximo passo.'],
  '/home-b|Início': ['Seu ponto de partida', 'Acompanhe sua preparação e retome de onde parou.', 'Os cartões abrem suas finanças, jornada e conteúdos de apoio.', 'Você pode explorar cada área no seu ritmo.'],
  '/casa|Casa': ['Organize sua casa', 'Encontre ferramentas para cuidar do espaço e deixar a rotina mais leve.', 'Use os atalhos para abrir limpeza, cozinha e listas da casa.', 'Cada área guarda seus próprios registros e sugestões.'],
  '/rotina|Rotina': ['Organize sua rotina', 'Escolha o mês no topo para consultar suas tarefas e compromissos.', 'Use Nova tarefa para adicionar algo à sua agenda.', 'Abra o menu lateral para acessar lista, categorias e histórico.'],
  '/financas|Finanças': ['Conheça suas finanças', 'A Visão geral reúne o saldo e um resumo do seu mês.', 'Em Lançamentos, registre receitas e despesas; em Contas, acompanhe suas contas.', 'Orçamentos e Metas ajudam a planejar. Categorias e Recorrências mantêm tudo organizado.'],
  '/financas-b|Finanças': ['Planeje seus próximos passos', 'Em Meu dinheiro, informe sua renda e registre os gastos atuais.', 'Gastos mensais e Custos da mudança ajudam a estimar o que você vai precisar.', 'Crie Metas da mudança para acompanhar o progresso da sua reserva.'],
  '/marketplace|Empresas e Serviços': ['Encontre ajuda para sua casa', 'Busque serviços por categoria ou pelo que você precisa.', 'Abra um perfil para conferir detalhes e formas de contato.', 'Salve empresas nos favoritos para encontrar depois.'],
  '/ia|Gora': ['Converse com a GORA', 'Faça uma pergunta sobre organização da casa, rotina ou finanças.', 'Use as sugestões para começar ou escreva sua própria pergunta.', 'As respostas ajudam você a encontrar ferramentas da plataforma.'],
  '/ia-b|Gora': ['Converse com a GORA', 'Peça ajuda para planejar sua mudança ou organizar suas finanças.', 'Use uma sugestão ou escreva sua pergunta.', 'Você pode voltar às ferramentas da plataforma quando quiser.'],
  '/meus-planos|Planos': ['Conheça os planos', 'Compare os recursos e valores disponíveis.', 'Abra os detalhes de cada opção para conferir seus benefícios.', 'Você pode voltar a esta página quando quiser.'],
  '/minhajornada|Minha jornada': ['Prepare sua mudança', 'A jornada reúne etapas para organizar a mudança e a chegada à casa nova.', 'Abra uma etapa para ver orientações e marcar itens do checklist.', 'Use os atalhos da jornada para encontrar imóveis e planejar custos.'],
  '/empresa|Início empresa': ['Acompanhe sua atividade', 'Veja um resumo dos serviços e contatos da sua empresa.', 'Use o menu para gerenciar anúncios, atendimentos e seu perfil.', 'A área Empresas e Serviços permite conhecer outros prestadores.'],
  '/empresa/anuncios|Meus serviços': ['Gerencie seus serviços', 'Crie e atualize os anúncios que sua empresa oferece.', 'Abra um anúncio para revisar informações e imagens.', 'Confira o status de publicação para saber o que está visível.'],
  '/empresa/planos|Planos empresa': ['Planos de publicação', 'Compare as opções disponíveis para divulgar seus serviços.', 'Confira os detalhes de cada plano antes de escolher.', 'Acompanhe sua assinatura na área do perfil.'],
  '/empresa/contatos|Atendimentos': ['Acompanhe atendimentos', 'Veja as solicitações recebidas e abra uma conversa para consultar os detalhes.', 'Atualize o andamento para manter seus contatos organizados.', 'Você pode voltar a qualquer atendimento por esta página.'],
  '/empresa/marketplace|Empresas e Serviços empresa': ['Explore o marketplace', 'Encontre empresas e serviços publicados na plataforma.', 'Use a busca para localizar uma categoria ou prestador.', 'Abra um perfil para conferir as informações disponíveis.'],
  '/empresa/perfil|Perfil da empresa': ['Apresente sua empresa', 'Confira os dados comerciais que aparecem para quem procura seus serviços.', 'Mantenha endereço e região de atendimento atualizados.', 'Cadastre serviços e confira como seu perfil aparece no Marketplace.'],
  '/empresa/anunciar|Cadastrar serviço': ['Publique um serviço', 'Informe um título claro, escolha a categoria e descreva o que você oferece.', 'Defina o preço e os dias em que pode atender.', 'Salve o rascunho e complete as fotos para apresentar melhor o serviço.'],
};

const alvos = {
  '/home|Início': ['inicio-ferramentas', 'inicio-ferramentas', 'inicio-ferramentas'],
  '/home-b|Início': ['inicio-ferramentas', 'inicio-ferramentas', 'inicio-ferramentas'],
  '/casa|Casa': ['casa-navegacao', 'casa-navegacao', 'casa-navegacao'],
  '/rotina|Rotina': ['rotina-calendario-mes', 'tarefa', 'rotina-menu'],
  '/financas|Finanças': ['financas-resumo', 'financas-novo', 'financas-menu'],
  '/financas-b|Finanças': ['renda', 'gasto', 'financas-b-menu'],
  '/marketplace|Empresas e Serviços': ['marketplace-busca', 'servico', 'servico'],
  '/ia|Gora': ['gora-pergunta', 'gora-pergunta', 'gora-enviar'],
  '/ia-b|Gora': ['gora-pergunta', 'gora-pergunta', 'gora-enviar'],
  '/meus-planos|Planos': ['planos-lista', 'planos-lista', 'planos-escolher'],
  '/minhajornada|Minha jornada': ['jornada-adicionar-item', 'jornada-adicionar-item', 'jornada-adicionar-item'],
  '/empresa|Início empresa': ['empresa-conteudo', 'empresa-conteudo', 'empresa-conteudo'],
  '/empresa/anuncios|Meus serviços': ['empresa-servicos', 'empresa-servicos', 'empresa-servicos'],
  '/empresa/planos|Planos empresa': ['empresa-planos', 'empresa-planos', 'empresa-planos'],
  '/empresa/contatos|Atendimentos': ['empresa-atendimentos', 'empresa-atendimentos', 'empresa-atendimentos'],
  '/empresa/marketplace|Empresas e Serviços empresa': ['empresa-marketplace', 'empresa-marketplace', 'empresa-marketplace'],
  '/empresa/perfil|Perfil da empresa': ['empresa-perfil-dados', 'empresa-perfil-endereco', 'empresa-perfil-servicos'],
  '/empresa/anunciar|Cadastrar serviço': ['empresa-servico-editor', 'empresa-servico-editor', 'empresa-servico-editor'],
};

function guiaDaRota(pathname, secao) {
  const aliases = {
    '/empresa': 'Início empresa',
    '/empresa/anuncios': 'Meus serviços',
    '/empresa/planos': 'Planos empresa',
    '/empresa/contatos': 'Atendimentos',
    '/empresa/marketplace': 'Empresas e Serviços empresa',
    '/empresa/perfil': 'Perfil da empresa',
    '/empresa/anunciar': 'Cadastrar serviço',
  };
  const chave = aliases[pathname] ?? secao;
  return guias[pathname + '|' + chave];
}

function secaoDaRota(pathname) {
  const caminho = pathname.toLowerCase().replace(/\/$/, '') || '/';
  if (caminho === '/empresa/anunciar' || caminho === '/anunciar-servico')
    return { rota: '/empresa/anunciar', secao: 'Cadastrar serviço' };
  if (caminho === '/empresa/perfil' || caminho === '/perfil-empresa')
    return { rota: '/empresa/perfil', secao: 'Perfil da empresa' };
  if (caminho.startsWith('/empresa/anuncios') || caminho === '/meus-servicos')
    return { rota: '/empresa/anuncios', secao: 'Meus serviços' };
  if (caminho.startsWith('/empresa/planos')) return { rota: '/empresa/planos', secao: 'Planos empresa' };
  if (caminho.startsWith('/empresa/contatos') || caminho.startsWith('/contatos'))
    return { rota: '/empresa/contatos', secao: 'Atendimentos' };
  if (caminho.startsWith('/empresa/marketplace'))
    return { rota: '/empresa/marketplace', secao: 'Empresas e Serviços empresa' };
  if (caminho === '/empresa' || caminho.startsWith('/empresa/dashboard'))
    return { rota: '/empresa', secao: 'Início empresa' };
  if (caminho === '/home-b') return { rota: '/home-b', secao: 'Início' };
  if (caminho === '/home') return { rota: '/home', secao: 'Início' };
  if (caminho === '/financas-b' || caminho.startsWith('/financas-b/'))
    return { rota: '/financas-b', secao: 'Finanças' };
  if (caminho === '/financas' || caminho.startsWith('/calculadoras'))
    return { rota: '/financas', secao: 'Finanças' };
  if (caminho === '/rotina') return { rota: '/rotina', secao: 'Rotina' };
  if (['/casa', '/cozinha', '/limpeza', '/despensa'].includes(caminho))
    return { rota: '/casa', secao: 'Casa' };
  if (caminho === '/ia-b') return { rota: '/ia-b', secao: 'Gora' };
  if (caminho === '/ia') return { rota: '/ia', secao: 'Gora' };
  if (caminho === '/meus-planos') return { rota: '/meus-planos', secao: 'Planos' };
  if (caminho === '/minhajornada' || caminho.startsWith('/minhajornada/') ||
      ['/planejamento', '/aprendendo', '/encontrar-casa'].includes(caminho))
    return { rota: '/minhajornada', secao: 'Minha jornada' };
  if (['/marketplace', '/buscar', '/categorias', '/empresas', '/servicos', '/favoritos', '/meus-contatos'].some(rota => caminho === rota || caminho.startsWith(rota + '/')))
    return { rota: '/marketplace', secao: 'Empresas e Serviços' };
  return null;
}

function lerProgresso(chave, cicloDemo) {
  if (!cicloDemo) {
    try {
      const progresso = localStorage.getItem(chave);
      if (progresso !== null) return progresso;
    } catch { /* tenta a sessão */ }
  }
  try { return sessionStorage.getItem(chave); } catch { return null; }
}

function salvarProgresso(chave, cicloDemo, progresso) {
  if (!cicloDemo) {
    try { localStorage.setItem(chave, progresso); } catch { /* usa a sessão */ }
  }
  try { sessionStorage.setItem(chave, progresso); } catch { /* mantém o estado visual */ }
}

export default function GuiaSecao() {
  const local = useLocation();
  const sessao = useSessao();
  const [indice, setIndice] = useState(0);
  const [medida, setMedida] = useState(null);
  const [pausadoPorModal, setPausadoPorModal] = useState(false);
  const [aberto, setAberto] = useState(false);
  const ultimaSecao = useRef(null);
  const tela = guiaDaTela(local.pathname, local.search);
  const destino = secaoDaRota(local.pathname);
  const secao = tela?.secao ?? destino?.secao ?? local.state?.guiaSecao;
  const rotaGuia = destino?.rota;
  const chave = tela?.chave ?? rotaGuia + '|' + secao;
  const passos = tela?.passos ?? (rotaGuia && secao ? guiaDaRota(rotaGuia, secao) : null);
  const total = passos ? passos.length - 1 : 0;
  const cicloDemo = sessao?.cicloTutorialDemo;
  const chaveProgresso = cicloDemo
    ? 'iagora:guia-secao:demo:v2:' + cicloDemo + ':' + encodeURIComponent(chave)
    : 'iagora:guia-secao:v2:' + (sessao?.id ?? 'local') + ':' + encodeURIComponent(chave);
  const alvo = (tela?.alvos ?? alvos[chave])?.[indice];

  useEffect(() => {
    const secaoAtual = total ? chaveProgresso : null;
    if (ultimaSecao.current === secaoAtual) return;
    ultimaSecao.current = secaoAtual;
    if (!secaoAtual) { setAberto(false); return; }
    const progresso = lerProgresso(chaveProgresso, cicloDemo);
    if (progresso === 'visto') { setAberto(false); return; }
    setIndice(progresso && /^\d+$/.test(progresso) && Number(progresso) < total ? Number(progresso) : 0);
    setAberto(true);
  }, [chaveProgresso, cicloDemo, total]);
  useEffect(() => {
    if (!aberto || !total) {
      setMedida(null);
      setPausadoPorModal(false);
      return;
    }
    let frame = 0;
    let revelado = null;
    const visivel = item => item.getClientRects().length && !item.closest('[inert], [hidden]');
    function atualizar() {
      const modal = [...document.querySelectorAll(
        'dialog[open], [role="dialog"][aria-modal="true"], [data-espaco-ativo="true"]'
      )].some(visivel);
      setPausadoPorModal(modal);
      if (modal || !alvo) {
        revelado = null;
        setMedida(null);
        return;
      }
      const seletor = alvo.startsWith('css:')
        ? alvo.slice(4)
        : `[data-guia-secao-alvo="${alvo}"], [data-gora-alvo="${alvo}"]`;
      const elemento = [...document.querySelectorAll(seletor)].find(visivel);
      if (!elemento) { setMedida(null); return; }
      if (elemento !== revelado) {
        revelado = elemento;
        const caixaInicial = elemento.getBoundingClientRect();
        if (caixaInicial.top < 0 || caixaInicial.bottom > window.innerHeight)
          elemento.scrollIntoView({ block: 'center', inline: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
      const caixa = elemento.getBoundingClientRect();
      const dentro = caixa.height > 0 && caixa.bottom > 0 && caixa.top < window.innerHeight;
      setMedida(dentro ? {
        left: Math.max(4, caixa.left - 5), top: Math.max(4, caixa.top - 5),
        width: Math.min(window.innerWidth - 8, caixa.width + 10),
        height: Math.min(window.innerHeight - 8, caixa.height + 10),
        noTopo: caixa.top + caixa.height / 2 > window.innerHeight * .56,
      } : null);
    }
    const agendar = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(atualizar); };
    const observador = new MutationObserver(agendar);
    observador.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden', 'inert', 'aria-modal', 'data-espaco-ativo', 'data-guia-secao-alvo', 'data-gora-alvo'] });
    window.addEventListener('scroll', agendar, true);
    window.addEventListener('resize', agendar);
    agendar();
    return () => {
      cancelAnimationFrame(frame); observador.disconnect();
      window.removeEventListener('scroll', agendar, true); window.removeEventListener('resize', agendar);
    };
  }, [aberto, alvo, local.key, total]);
  function mudarPasso(proximo) {
    salvarProgresso(chaveProgresso, cicloDemo, String(proximo));
    setIndice(proximo);
  }

  function fechar() {
    salvarProgresso(chaveProgresso, cicloDemo, 'visto');
    setAberto(false);
  }

  if (!passos || !aberto || pausadoPorModal) return null;

  return createPortal(<div className='guia-secao-camada'>
    {medida && <div className='guia-secao-destaque' aria-hidden='true' style={{ left: medida.left, top: medida.top, width: medida.width, height: medida.height }}>
      <span className='guia-secao-seta'><MousePointer2 size={21} fill='currentColor' /></span>
    </div>}
    <aside className='guia-secao' data-no-topo={medida?.noTopo ? 'sim' : undefined} aria-label={'Tutorial de ' + secao} aria-live='polite'>
      <div className='guia-secao-cabecalho'>
        <span className='guia-secao-icone'><img src={retratoGora} alt='' width='40' height='40' /></span>
        <div><strong>Guia rápido</strong><span>{secao}</span></div>
      </div>
      <h2>{passos[0]}</h2>
      <p>{passos[indice + 1]}</p>
      <div className='guia-secao-progresso' aria-label={'Passo ' + (indice + 1) + ' de ' + total}>
        {Array.from({ length: total }, (_, item) => <span key={item} data-ativo={item === indice} />)}
      </div>
      <div className='guia-secao-acoes'>
        {indice > 0 && <button type='button' className='guia-secao-voltar' onClick={() => mudarPasso(indice - 1)}>
          <ArrowLeft size={16} aria-hidden='true' /> Voltar
        </button>}
        <button type='button' className='guia-secao-avancar' onClick={() => indice + 1 < total ? mudarPasso(indice + 1) : fechar()}>
          {indice + 1 < total ? <>Próximo <ArrowRight size={16} aria-hidden='true' /></> : 'Concluir'}
        </button>
      </div>
      <button type='button' className='guia-secao-pular' onClick={fechar}>Pular tutorial</button>
    </aside>
  </div>, document.body);
}
