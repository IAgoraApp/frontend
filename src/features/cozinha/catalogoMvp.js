const destaques = [
  'Omelete de tomate',
  'Mingau de aveia com banana',
  'Cuscuz de milho no vapor',
  'Arroz branco soltinho',
  'Feijão carioca básico',
  'Frango grelhado com limão',
  'Salada de grão-de-bico',
  'Lentilha refogada',
  'Sopa de legumes econômica',
  'Legumes salteados',
  'Sanduíche de queijo e tomate',
  'Batata-doce assada',
];
const normalizar = nome => nome.normalize('NFD')
  .replace(/\p{M}/gu, '').trim().toLowerCase();

export function selecionarCatalogoMvp(receitas) {
  const porNome = new Map();
  for (const receita of receitas) {
    const chave = normalizar(receita.nome);
    if (!porNome.has(chave)) porNome.set(chave, receita);
  }
  const selecao = destaques
    .map(nome => porNome.get(normalizar(nome)))
    .filter(Boolean);
  return [...new Set([...selecao, ...porNome.values()])].slice(0, destaques.length);
}
