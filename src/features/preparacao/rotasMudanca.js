export const rotaJornada = '/minhajornada';
export const rotaImoveis = rotaJornada + '/imoveis';
export const rotaOrcamento = rotaJornada + '/orcamento';

export function linkOrcamento(visao = 'plano', imovel) {
  return rotaOrcamento + '?' + new URLSearchParams({
    visao,
    ...(imovel != null && { imovel }),
  });
}
