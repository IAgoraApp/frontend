export function retanguloVisivel(elemento, margem) {
  if (!elemento?.getClientRects().length) return null;
  const caixa = elemento.getBoundingClientRect();
  let esquerda = Math.max(4, caixa.left - margem);
  let topo = Math.max(4, caixa.top - margem);
  let direita = Math.min(window.innerWidth - 4, caixa.right + margem);
  let fundo = Math.min(window.innerHeight - 4, caixa.bottom + margem);

  for (let pai = elemento.parentElement; pai && pai !== document.body; pai = pai.parentElement) {
    const estilo = getComputedStyle(pai);
    if (estilo.overflowX === 'visible' && estilo.overflowY === 'visible') continue;
    const limite = pai.getBoundingClientRect();
    if (estilo.overflowX !== 'visible') {
      esquerda = Math.max(esquerda, limite.left);
      direita = Math.min(direita, limite.right);
    }
    if (estilo.overflowY !== 'visible') {
      topo = Math.max(topo, limite.top);
      fundo = Math.min(fundo, limite.bottom);
    }
  }

  return direita > esquerda && fundo > topo ? [esquerda, topo, direita, fundo] : null;
}

export function posicionarBalao(retangulo, balao) {
  if (!retangulo || !balao) return undefined;
  const [esquerda, topo, direita, fundo] = retangulo;
  const { offsetWidth: largura, offsetHeight: altura } = balao;
  const limiteX = window.innerWidth - largura - 12;
  const limiteY = window.innerHeight - altura - 12;
  const espaco = 24;
  let left = Math.max(12, Math.min(esquerda, limiteX));
  let top = fundo + espaco;
  if (top > limiteY) {
    top = topo - altura - espaco;
    if (top < 12 && direita + espaco <= limiteX) {
      left = direita + espaco;
      top = topo;
    } else if (top < 12 && esquerda - largura - espaco >= 12) {
      left = esquerda - largura - espaco;
      top = topo;
    } else if (top < 12 && window.innerHeight - fundo > topo) {
      top = fundo + espaco;
    }
  }
  return { left, top: Math.max(12, Math.min(top, limiteY)), right: 'auto', bottom: 'auto' };
}

// A posição pode mudar a cada quadro durante a transição do menu lateral.
export function acompanharGuia(atualizar) {
  let quadro;
  function medir() {
    atualizar();
    quadro = requestAnimationFrame(medir);
  }
  quadro = requestAnimationFrame(medir);
  return () => cancelAnimationFrame(quadro);
}
