const financas = {
  lancamentos: ['Lançamentos', 'Use Adicionar lançamento para registrar uma receita ou despesa e acompanhar seu pagamento.', 'financas-novo'],
  contas: ['Contas', 'Use Nova conta para separar os saldos por banco, carteira ou dinheiro em espécie.', 'financas-novo'],
  orcamentos: ['Orçamentos', 'Use Novo orçamento para definir quanto pretende gastar em uma categoria.', 'financas-novo'],
  metas: ['Metas', 'Clique em Nova meta e dê um nome ao objetivo, como Reserva de emergência. Informe o valor desejado, quanto já guardou e, se quiser, um prazo.', 'financas-novo'],
  categorias: ['Categorias financeiras', 'Use Nova categoria para organizar receitas e despesas por assunto.', 'financas-novo'],
  recorrencias: ['Recorrências financeiras', 'Use Nova recorrência para cadastrar uma receita ou despesa que se repete.', 'financas-novo'],
};

const abas = {
  '/financas': financas,
  '/financas-b/registros': financas,
  '/casa': {
    residencia: ['Minha residência', 'Confira os dados da residência e abra a edição para atualizar as informações.'],
    cadastrar: ['Cadastrar residência', 'Preencha os dados da sua casa para organizar as atividades relacionadas a ela.'],
    editar: ['Editar residência', 'Atualize os dados da residência e salve as alterações.'],
    manutencoes: ['Manutenções', 'Registre o que precisa de manutenção e use os filtros para encontrar itens pendentes.'],
    historico: ['Histórico da casa', 'Consulte as atividades já registradas para acompanhar o que foi feito.'],
    despesas: ['Despesas da casa', 'Consulte os gastos relacionados à residência.'],
    servicos: ['Serviços para casa', 'Encontre ajuda para cuidar da residência e consulte os serviços disponíveis.'],
  },
  '/rotina': {
    lista: ['Tarefas', 'Use Nova tarefa para adicionar uma atividade ou filtre a lista para encontrar uma que já cadastrou.', 'tarefa'],
    categorias: ['Categorias da rotina', 'Crie uma categoria para agrupar tarefas parecidas, como limpeza ou compras.', 'categoria'],
    historico: ['Histórico da rotina', 'Consulte as tarefas concluídas e o que ainda está pendente.'],
    recorrencias: ['Tarefas recorrentes', 'Consulte e ajuste as tarefas que se repetem na sua agenda.'],
  },
  '/cozinha': {
    minhas: ['Minhas receitas', 'Consulte as receitas que você cadastrou e abra uma delas para rever o preparo.'],
    favoritas: ['Receitas favoritas', 'Abra uma receita salva para consultar ingredientes e modo de preparo.', 'receita'],
    plano: ['Plano de preparo', 'Organize o que pretende cozinhar e consulte as refeições planejadas.'],
    compras: ['Lista de compras', 'Use Adicionar item para anotar o que precisa comprar.', 'compras'],
  },
  '/limpeza': {
    historico: ['Histórico de limpeza', 'Consulte as limpezas registradas para saber quando cada atividade foi feita.'],
    biblioteca: ['Biblioteca de limpeza', 'Abra um guia para consultar as etapas da limpeza.'],
    checklist: ['Checklist de limpeza', 'Marque as atividades à medida que concluir cada uma.'],
    materiais: ['Materiais de limpeza', 'Confira os materiais sugeridos antes de começar a atividade.'],
  },
  '/minhajornada/orcamento': {
    plano: ['Gastos mensais', 'Estime aluguel e outras despesas mensais para o imóvel selecionado.'],
    custos: ['Custos da mudança', 'Registre gastos de entrada, como frete e móveis, para calcular quanto separar.'],
    metas: ['Metas da mudança', 'Adicione uma meta para acompanhar quanto precisa guardar para a mudança.', 'meta'],
  },
};

const telas = [
  [/^\/empresa\/ia$/, ['GORA para empresas', 'Escreva uma pergunta para receber ajuda com a organização do seu negócio.', 'gora-pergunta']],
  [/^\/(?:empresa\/perfil|perfil-empresa)\/midias$/, ['Mídias da empresa', 'Gerencie as imagens usadas para apresentar a sua empresa.']],
  [/^\/cozinha$/, ['Cozinha', 'Abra uma receita para conferir os ingredientes e seguir o preparo.', 'receita']],
  [/^\/limpeza$/, ['Limpeza', 'Escolha uma atividade para consultar como limpar e organizar sua rotina.']],
  [/^\/despensa$/, ['Despensa', 'Adicione um produto para acompanhar o que ainda tem em casa.', 'despensa']],
  [/^\/calculadoras(?:\/[^/]+)?$/, ['Calculadoras', 'Escolha uma calculadora ou preencha os campos da simulação para ver uma estimativa.']],
  [/^\/minhajornada\/imoveis$|^\/encontrar-casa$/, ['Imóveis desejados', 'Cadastre um imóvel para comparar valores e planejar os gastos da mudança.', 'imovel']],
  [/^\/aprendendo$/, ['Aprendendo', 'Escolha uma etapa para abrir os tutoriais e praticar o que aprender.']],
  [/^\/buscar\/mapa$/, ['Mapa de serviços', 'Explore o mapa para encontrar prestadores na região que você procura.']],
  [/^\/(?:buscar|empresa\/buscar|marketplace\/filtros)$/, ['Busca de serviços', 'Informe o que você precisa e use os filtros para refinar os resultados.', 'marketplace-busca']],
  [/^\/categorias?\/[^/]+$/, ['Serviços por categoria', 'Confira os resultados da categoria e abra um serviço para saber mais.', 'servico']],
  [/^\/(?:empresa\/marketplace\/)?servicos\/[^/]+\/avaliacoes$/, ['Avaliações', 'Consulte as experiências de outros clientes antes de escolher um serviço.']],
  [/^\/servicos\/[^/]+\/contato$/, ['Solicitar serviço', 'Descreva o que você precisa para que o prestador possa responder à solicitação.']],
  [/^\/(?:empresa\/marketplace\/)?servicos\/(?!indisponivel$)[^/]+$/, ['Detalhes do serviço', 'Confira a descrição, os valores e as opções de atendimento antes de entrar em contato.']],
  [/^\/(?:empresa\/marketplace\/)?empresas\/[^/]+$/, ['Empresa no marketplace', 'Confira as informações do prestador e os serviços que ele oferece.']],
  [/^\/favoritos$/, ['Favoritos', 'Abra um item salvo para consultar seus detalhes novamente.']],
  [/^\/servicos-contratados$/, ['Serviços contratados', 'Acompanhe os serviços que você contratou e consulte o andamento.']],
  [/^\/meus-contatos$/, ['Meus contatos', 'Abra um atendimento para consultar as mensagens e acompanhar a solicitação.']],
  [/^\/(?:meus-contatos|empresa\/contatos|contatos)\/[^/]+$/, ['Conversa de atendimento', 'Consulte as mensagens e use o campo de resposta para combinar os detalhes do serviço.']],
  [/^\/(?:empresa\/anuncios|meus-servicos)\/[^/]+\/editar$/, ['Editar serviço', 'Atualize as informações do anúncio e salve as alterações.', 'empresa-servico-editor']],
  [/^\/(?:empresa\/anuncios|meus-servicos)\/[^/]+\/fotos$/, ['Fotos do serviço', 'Adicione fotos que ajudem os clientes a entender o serviço oferecido.']],
  [/^\/(?:empresa\/anuncios|meus-servicos)\/[^/]+\/previa$/, ['Prévia do anúncio', 'Confira como seu serviço aparece para quem navega no marketplace.']],
  [/^\/(?:empresa\/anuncios|meus-servicos)\/[^/]+$/, ['Detalhes do anúncio', 'Consulte as informações, publicações e avaliações do serviço.']],
];

const passosExtras = {
  Metas: [
    ['Abra uma meta para consultar o valor guardado e registrar um aporte quando separar mais dinheiro.', 'financas-meta-cartao'],
    ['A barra de progresso compara o total guardado com o valor desejado. Consulte-a antes de decidir quanto ainda precisa separar.', 'css:[data-guia-secao-alvo="financas-meta-cartao"] [role="progressbar"]'],
  ],
  Lançamentos: [
    ['Pesquise pelo nome de um lançamento para localizar uma receita ou despesa sem percorrer o extrato.', 'css:[aria-label="Buscar lançamentos"]'],
    ['Use o filtro de situação para separar os lançamentos pagos dos pendentes.', 'css:[aria-label="Situação dos lançamentos"]'],
  ],
  Contas: [
    ['Abra uma conta cadastrada para conferir o saldo e consultar as movimentações vinculadas a ela.', 'financas-registro'],
  ],
  Orçamentos: [
    ['Selecione o mês que quer planejar. Os limites exibidos acompanham o mês selecionado.', 'css:[aria-label="Mês de competência"]'],
    ['Abra um orçamento para revisar ou ajustar o limite daquela categoria.', 'financas-registro'],
  ],
  'Categorias financeiras': [
    ['Abra uma categoria existente para revisar seus detalhes e conferir quantos lançamentos usam essa classificação.', 'financas-registro'],
  ],
  'Lista de compras': [
    ['Ao fazer as compras, marque cada item que já encontrou para saber o que ainda falta.', 'css:main input[type="checkbox"]'],
  ],
  'Checklist de limpeza': [
    ['Volte ao checklist ao longo da semana para retomar pelas tarefas que ainda estão desmarcadas.', 'css:main input[type="checkbox"]:not(:checked)'],
  ],
  'Histórico da rotina': [
    ['Troque o período para consultar o que foi concluído em outro intervalo.', 'css:[aria-label="Período do histórico"]'],
  ],
  Manutenções: [
    ['Use o filtro de status para separar as manutenções pendentes das concluídas.', 'css:[aria-label="Status da manutenção"]'],
    ['Busque pelo nome quando quiser encontrar uma manutenção específica.', 'css:[aria-label="Buscar manutenção"]'],
  ],
  Cozinha: [
    ['Use a busca para encontrar uma receita pelo nome ou pela descrição.', 'css:[aria-label="Buscar receitas"]'],
    ['Toque no coração do cartão para guardar a receita em Favoritas.', 'css:[aria-label^="Favoritar:"]'],
  ],
  'Minhas receitas': [
    ['Busque pelo nome ou pela descrição para localizar uma receita que você cadastrou.', 'css:[aria-label="Buscar receitas"]'],
  ],
  'Biblioteca de limpeza': [
    ['Busque pelo nome do guia ou selecione um cômodo para reduzir os resultados.', 'css:[aria-label="Buscar guia de limpeza"]'],
    ['Abra um dos resultados para consultar a sequência de limpeza.', 'limpeza'],
  ],
  'Solicitar serviço': [
    ['Revise o pedido e envie a solicitação. Inclua informações que ajudem o prestador a entender o trabalho.', 'css:main form button[type="submit"]'],
  ],
};

const controles = {
  Limpeza: 'limpeza',
  'Biblioteca de limpeza': 'css:[aria-label="Filtrar por cômodo"]',
  'Checklist de limpeza': 'css:main input[type="checkbox"]',
  Manutenções: 'css:[aria-label="Buscar manutenção"]',
  'Histórico da rotina': 'css:[aria-label="Período do histórico"]',
  'Minhas receitas': 'receita',
  'Solicitar serviço': 'css:main form textarea',
  'Conversa de atendimento': 'css:main textarea',
  'Fotos do serviço': 'css:main input[type="file"]',
  'Mídias da empresa': 'css:[aria-label^="Gerenciar fotos de "]',
  Calculadoras: 'css:main form input, main a[href^="/calculadoras/"]',
};

export function guiaDaTela(pathname, search) {
  const caminho = pathname.toLowerCase().replace(/\/$/, '');
  const params = new URLSearchParams(search);
  const solicitada = params.get('visao') ?? (caminho === '/minhajornada/orcamento' ? 'plano' : '');
  const visao = solicitada === 'orcamento' ? 'orcamentos' : solicitada;
  const aba = Object.hasOwn(abas[caminho] ?? {}, visao) ? abas[caminho][visao] : null;
  const tela = aba ?? telas.find(([rota]) => rota.test(caminho))?.[1];
  if (!tela) return null;

  const [secao, instrucao, alvo] = tela;
  const chave = aba ? caminho + ':' + visao : secao;
  const etapas = [[instrucao, alvo ?? controles[secao]], ...(passosExtras[secao] ?? [])];
  return {
    chave: 'tela:' + chave,
    secao,
    passos: [secao, ...etapas.map(([texto]) => texto)],
    alvos: etapas.map(([, controle]) => controle),
  };
}
