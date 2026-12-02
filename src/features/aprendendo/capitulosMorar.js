import { linkOrcamento, rotaImoveis } from '../preparacao/rotasMudanca';

export const etapasPorAssunto = {
  basico: 'primeiro-passo',
  essenciais: 'essenciais',
  'sem-renda': 'dinheiro',
};

export const trilhaMorar = [
  {
    id: 'primeiro-passo',
    titulo: 'Por onde começo?',
    fala: 'Quer morar sozinho? I Agora? Primeiro, descubra o que já está resolvido e o que ainda falta. Você pode começar mesmo sem renda, sem imóvel e sem data.',
    aulas: ['Planejando a mudança para morar sozinho'],
    pratica: [
      [
        'Confira a etapa Organize a mudança. Se quiser, use Adicionar item para anotar algo que já pode resolver.',
        '/minhajornada?etapa=mudanca',
        'Abrir Minha jornada',
      ],
      [
        'Escolha algo que já pode fazer esta semana, como separar documentos. Se quiser, anote no checklist.',
      ],
    ],
    pergunta: 'Preciso ter um imóvel escolhido para começar?',
    resposta:
      'Não. Você já pode aprender a cuidar de uma casa, listar o essencial e entender o que vai precisar decidir mais adiante.',
  },
  {
    id: 'dinheiro',
    titulo: 'Quanto custa manter uma casa?',
    fala: 'Oi, aqui é a GORA. Tem gasto que volta todo mês, como luz e mercado, e gasto que aparece na mudança, como frete. Vamos separar os dois?',
    aulas: [
      'Como montar seu orçamento mensal',
      'Reserva de emergência sem mistério',
    ],
    pratica: [
      [
        'Ainda não tem renda? Use Se prepare para ver o checklist. Se quiser, anote um próximo passo. Use valores reais quando os tiver.',
        '/minhajornada?etapa=orcamento',
        'Anotar um próximo passo',
      ],
      [
        'Se você já recebe algum valor, use Editar renda e Adicionar gasto para ver quanto sobra em um mês normal.',
        '/financas-b?visao=dinheiro',
        'Abrir Meu dinheiro',
      ],
      [
        'Quando tiver um imóvel em vista, salve a opção em Minha jornada. Depois, toque em Calcular custos deste imóvel para estimar os gastos mensais.',
        rotaImoveis,
        'Ver imóveis na Minha jornada',
      ],
      [
        'Liste o que vai pagar uma vez, como frete e compras iniciais.',
        linkOrcamento('custos'),
        'Ver custos da mudança',
      ],
      [
        'Quando souber quanto quer guardar, acompanhe a diferença entre o valor já guardado e o objetivo.',
        linkOrcamento('metas'),
        'Abrir metas da mudança',
      ],
    ],
    pergunta: 'Frete e conta de luz entram na mesma lista?',
    resposta:
      'Em geral, o frete entra como custo da mudança e a luz entra como gasto mensal.',
  },
  {
    id: 'imovel',
    titulo: 'Como escolher um lugar?',
    fala: 'Achou um lugar legal? Antes de decidir, compare o custo completo, o trajeto e o que viu na visita.',
    aulas: ['Como avaliar um imóvel e seu contrato'],
    pratica: [
      [
        'Quando encontrar uma opção, toque em Adicionar imóvel e guarde o anúncio e os valores que você conhece.',
        rotaImoveis,
        'Abrir Imóveis desejados',
      ],
      [
        'Prepare a visita. Anote o que quer conferir, como ventilação, portas, torneiras e sinais de umidade.',
        '/minhajornada',
        'Abrir Minha jornada',
      ],
      [
        'Compare custo mensal, entrada e trajeto antes de decidir. Anote as dúvidas que quer esclarecer com quem está anunciando.',
      ],
    ],
    pergunta: 'O aluguel é o único valor para comparar?',
    resposta:
      'Não. Coloque na comparação também condomínio, contas básicas e transporte.',
  },
  {
    id: 'essenciais',
    titulo: 'O que preciso ter na primeira noite?',
    fala: 'Pensa na primeira noite no seu canto. Você vai precisar dormir, tomar banho, comer e conseguir limpar o básico. Começa daí.',
    aulas: [],
    pratica: [
      [
        'Confira a lista da primeira noite em Organize a mudança. Se quiser, use Adicionar item para incluir algo que faltou.',
        '/minhajornada?etapa=mudanca',
        'Abrir Minha jornada',
      ],
      [
        'Marque o que já separou. Deixe na lista de compras só o que falta e priorize o que vai usar nos primeiros dias.',
      ],
    ],
    pergunta: 'Compro tudo de uma vez ou separo o essencial?',
    resposta:
      'Comece pelo que vai usar nos primeiros dias. Uma lista do que você já tem evita compras repetidas.',
  },
  {
    id: 'cozinha',
    titulo: 'Como fazer comida e organizar as compras?',
    fala: 'Bateu a fome? I Agora? Escolha uma refeição simples. Confira o que já tem antes de colocar mais coisas na lista.',
    aulas: [
      'Cozinhando o básico sem desperdício',
      'Segurança alimentar e conservação',
    ],
    pratica: [
      [
        'Escolha uma receita simples que você faria. Abra os ingredientes e confira as quantidades.',
        '/cozinha',
        'Ver receitas',
      ],
      [
        'Confira o que tem em casa. Use Adicionar produto para registrar o que já tem e ajustar as quantidades.',
        '/despensa',
        'Abrir Minha despensa',
      ],
      [
        'Toque em Nova lista e anote apenas os ingredientes que precisa comprar.',
        '/cozinha?visao=compras',
        'Abrir Lista de compras',
      ],
    ],
    semResidencia: [
      [
        'Escolha uma receita simples que você faria. Abra os ingredientes e confira as quantidades.',
        '/cozinha',
        'Ver receitas',
      ],
      [
        'Confira o que tem onde mora hoje e anote em Minha jornada o que falta para preparar a receita. Despensa e Lista de compras ficam disponíveis quando você cadastrar uma residência.',
        '/minhajornada',
        'Abrir Minha jornada',
      ],
    ],
    pergunta: 'Qual é o primeiro passo antes de fazer a lista do mercado?',
    resposta:
      'Escolha o que quer preparar e confira os ingredientes que já tem em casa.',
  },
  {
    id: 'limpeza',
    titulo: 'Como encaixar limpeza na rotina?',
    fala: 'A casa não precisa ficar pronta de uma vez. Escolha um cômodo, uma tarefa pequena e um dia para cuidar dele.',
    aulas: [
      'Rotina de limpeza em 20 minutos',
      'Produtos de limpeza: uso seguro',
    ],
    pratica: [
      [
        'Em Limpeza, escolha um cômodo e veja as atividades existentes. Comece por uma tarefa pequena.',
        '/limpeza',
        'Abrir Limpeza',
      ],
      [
        'Na Rotina, use Nova tarefa para escolher um dia e anotar o cuidado que você vai fazer.',
        '/rotina?visao=lista',
        'Ver tarefas da Rotina',
      ],
    ],
    semResidencia: [
      [
        'Escolha um cômodo de onde mora hoje e um cuidado que leve poucos minutos, como limpar a bancada.',
      ],
      [
        'Na Rotina, use Nova tarefa para anotar o cuidado. Se for a primeira tarefa, crie uma categoria como Casa. Depois de cadastrar uma residência, você também poderá usar Limpeza.',
        '/rotina?visao=lista',
        'Ver tarefas da Rotina',
      ],
    ],
    pergunta: 'Se só tenho alguns minutos, por onde começo?',
    resposta:
      'Escolha uma tarefa com começo e fim claros, como limpar a bancada. Você pode distribuir outras tarefas ao longo da semana.',
  },
  {
    id: 'manutencao',
    titulo: 'E quando algo dá problema?',
    fala: 'Chuveiro quebrou? Cano vazando? I Agora? Aprenda a identificar o problema e veja onde procurar ajuda especializada.',
    aulas: [
      'Pequenos cuidados de manutenção',
      'Economia de água e energia em casa',
    ],
    pratica: [
      [
        'Pense num problema que poderia acontecer em casa, como um vazamento. Encontre uma categoria de manutenção e abra um anúncio para ver o que a empresa faz.',
        '/marketplace',
        'Abrir Empresas e Serviços',
      ],
      [
        'Confira se o anúncio informa área atendida e quais informações você teria de passar num pedido de orçamento. Quando fizer uma solicitação real, use Meus contatos para acompanhar a conversa.',
        '/meus-contatos',
        'Ver Meus contatos',
      ],
    ],
    pergunta: 'Preciso contratar um serviço para conhecer essa área?',
    resposta:
      'Não. Abra o anúncio e confira o que a empresa oferece. Só peça um orçamento quando precisar.',
  },
  {
    id: 'primeira-semana',
    titulo: 'Como organizar a mudança e a primeira semana?',
    fala: 'Chegou a hora? Separe as coisas da primeira noite e organize os próximos dias com uma tarefa de cada vez.',
    aulas: [],
    pratica: [
      [
        'Confira se transporte, caixas e itens da primeira noite estão resolvidos. Na primeira semana, escolha um dia para mercado, limpeza e organização das contas.',
        '/minhajornada',
        'Ver Minha jornada',
      ],
      [
        'Quando se mudar de verdade, abra Meu perfil e atualize Seu momento para começar a rotina de quem já mora sozinho.',
        '/perfil-b',
        'Abrir Meu perfil',
      ],
    ],
    pergunta: 'Terminar os tutoriais troca automaticamente meu perfil?',
    resposta:
      'Você escolhe quando atualizar Seu momento. Os tutoriais servem para se preparar no seu ritmo.',
  },
];

const aulasAlternativas = {
  'primeiro-passo': ['Organize a primeira semana na casa', 'Primeiro aluguel'],
  dinheiro: ['Conheça seus gastos mensais', 'Como montar um orçamento'],
  imovel: ['Como se preparar para a vistoria', 'Primeiro aluguel'],
  essenciais: ['Organize a primeira semana na casa', 'Segurança doméstica'],
  cozinha: ['Planeje refeições sem desperdício', 'Cozinha para iniciantes'],
  limpeza: ['Faça um roteiro de limpeza', 'Limpeza básica da casa'],
  manutencao: ['Saiba onde desligar água e energia', 'Segurança doméstica'],
  'primeira-semana': ['Organize a primeira semana na casa', 'Primeiro aluguel'],
};

export function aulasDaEtapa(etapa, aulas) {
  if (!etapa) return [];
  const porTitulo = titulos => titulos.flatMap(titulo =>
    aulas.filter(aula => aula.titulo === titulo)
  );
  const principais = porTitulo(etapa.aulas);
  return principais.length ? principais : porTitulo(aulasAlternativas[etapa.id] ?? []);
}
