import { contaApi } from '../../app/dados/contaApi';
import { listarApi } from '../../app/dados/contratoApi';


const validadeCatalogo = 2 * 60 * 1000;
let cacheDaSessao;

function cachePara(token) {
  if (!cacheDaSessao || cacheDaSessao.token !== token)
    cacheDaSessao = { token, valores: new Map() };
  return cacheDaSessao.valores;
}

async function carregarCatalogo(chave, caminho, opcoes) {
  const cache = cachePara(opcoes.token);
  const salvo = cache.get(chave);
  if (salvo?.expira > Date.now()) return salvo.valor;
  const valor = await listarApi(caminho, opcoes);
  if (!opcoes.signal?.aborted)
    cache.set(chave, { valor, expira: Date.now() + validadeCatalogo });
  return valor;
}

export async function carregarItensCompras(casa, opcoes) {
  const itens = await Promise.all(
    (casa.compras ?? []).map(lista =>
      listarApi(`/compras/${lista.id}/itens`, opcoes)
    )
  );
  return { compra_item: itens.flat() };
}

export async function carregarCozinha(usuario, casa, opcoes, receitaId) {
  const [produtos, publicas, privadas, favoritas, receitasUsuario, itensCompra] =
    await Promise.all([
      carregarCatalogo('produtos', '/produtos', opcoes),
      carregarCatalogo('publicas', '/receitas', opcoes),
      carregarCatalogo('particulares', `/receitas/user/${usuario}`, opcoes),
      listarApi(`/users/${usuario}/receitas-favoritas`, opcoes),
      listarApi(`/users/${usuario}/receitas`, opcoes),
      carregarItensCompras(casa, opcoes),
    ]);
  const disponiveis = [...new Map(
    [...privadas, ...publicas, ...favoritas].map(receita => [receita.id, receita])
  ).values()];
  const receita = disponiveis.find(item => item.id === receitaId);
  const ingredientes = receita
    ? await carregarCatalogo(`ingredientes:${receita.id}`, `/receitas/${receita.id}/itens`, opcoes)
    : [];

  return {
    produto: produtos,
    receitas: disponiveis.map(receita => ({
      ...receita,
      status: receita.status_publicacao ?? (receita.publica ? 'publicada' : 'rascunho'),
    })),
    receita_item: ingredientes,
    receita_favorita: favoritas.map(receita => ({
      receita_id: receita.id,
      user_id: usuario,
    })),
    receita_usuario: receitasUsuario,
    ...itensCompra,
  };
}

function gravar(caminho, id, dados) {
  return contaApi(id ? `${caminho}/${id}` : caminho, {
    metodo: dados ? (id ? 'PATCH' : 'POST') : 'DELETE',
    dados,
  });
}

export function salvarEstoque(id, dados) {
  return gravar('/estoque-itens', id, dados);
}

export async function salvarProduto(dados) {
  try {
    return await gravar('/produtos', null, dados);
  } finally {
    cacheDaSessao = null;
  }
}

export function salvarListaCompras(id, dados) {
  return gravar('/compras', id, dados);
}

export function salvarItemCompra(listaId, id, dados) {
  return gravar(`/compras/${listaId}/itens`, id, dados);
}

export function marcarComprado(listaId, id, comprado) {
  return contaApi(`/compras/${listaId}/itens/${id}/comprado`, {
    metodo: 'PATCH',
    dados: { comprado },
  });
}

export function favoritarReceita(id, userId, favorito) {
  return contaApi(`/receitas/${id}/favoritos`, {
    metodo: favorito ? 'POST' : 'DELETE',
    params: { userId },
  });
}

export function planejarReceita(id, userId, status, existe) {
  if (!status && !existe) return;
  return contaApi(`/users/${userId}/receitas/${id}`, {
    metodo: status ? (existe ? 'PATCH' : 'POST') : 'DELETE',
    dados: status ? { status } : undefined,
  });
}

export async function excluirReceita(id) {
  try {
    return await gravar('/receitas', id);
  } finally {
    cacheDaSessao = null;
  }
}

export function adicionarAoEstoque(casaId, produtoId, quantidade) {
  return contaApi(`/estoque-itens/casa/${casaId}/adicionar`, {
    metodo: 'POST',
    dados: { produtoId, quantidade },
  });
}

export async function salvarReceitaApi(receita, ingredientes, userId, arquivo) {
  const { id, nome, preparo, descricao, tipo, imagem, status } = receita;
  const dados = {
    userId,
    publica: false,
    nome,
    preparo,
    descricao,
    tipo: tipo ?? '',
    imagem: arquivo ? undefined : imagem,
    statusPublicacao: status,
    ingredientes: ingredientes.map(item => ({
      nomeItem: item.nome_item.trim() || null,
      produtoId: Number(item.produto_id) || null,
      quantidade: Number(item.quantidade),
    })),
  };
  let corpo = dados;
  if (arquivo) {
    corpo = new FormData();
    corpo.append('receita', new Blob([JSON.stringify(dados)], { type: 'application/json' }));
    corpo.append('arquivo', arquivo);
  }
  try {
    const resposta = await gravar('/receitas', id, corpo);
    return resposta?.id ?? id;
  } finally {
    cacheDaSessao = null;
  }
}
