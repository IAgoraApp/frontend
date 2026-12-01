import { Navigate, useLocation } from 'react-router-dom';
import { Funcionalidades } from '../../../features/index';
import { rotaImoveis, rotaOrcamento } from '../../../features/preparacao/rotasMudanca';

export function EntradaFinancasPreparacao() {
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  const visao = params.get('visao');
  if (visao === 'dinheiro') return <Funcionalidades.Planejamento />;
  if (['plano', 'custos', 'metas'].includes(visao) ||
      ['imovel', 'plano', 'entidade'].some(chave => params.has(chave))) {
    return <Navigate to={rotaOrcamento + search + hash} replace />;
  }
  return <Navigate to={'/financas-b/registros' + search + hash} replace />;
}

export function RotaPreparacaoLegada({ imoveis = false }) {
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  const rota = imoveis ? rotaImoveis :
    params.get('visao') === 'dinheiro' ? '/financas-b' : rotaOrcamento;
  return <Navigate to={rota + search + hash} replace />;
}
