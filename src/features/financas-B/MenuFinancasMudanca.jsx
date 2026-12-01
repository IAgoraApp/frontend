import { Flag, House, List, Receipt, Wallet } from 'lucide-react';
import { MenuLateralCasa } from '../../app/layouts/components/casaNavigation';

const rota = '/financas-b';
const rotaRegistros = rota + '/registros';
const planejamento = [
  { rota, nome: 'Meu plano', Icone: House, visaoDireta: 'plano', links: [] },
  { rota, nome: 'Meu dinheiro', Icone: Wallet, visaoDireta: 'dinheiro', links: [] },
  { rota, nome: 'Custos previstos', Icone: List, visaoDireta: 'custos', links: [] },
  { rota, nome: 'Metas da mudança', Icone: Flag, visaoDireta: 'metas', links: [] },
];
const atalhosDosRegistros = [
  ['geral', 'Resumo do mês'],
  ['contas', 'Contas'],
  ['orcamentos', 'Orçamentos por categoria'],
  ['metas', 'Metas de economia'],
  ['categorias', 'Categorias'],
  ['recorrencias', 'Recorrências'],
];

export default function MenuFinancasMudanca({ pathname = rota, visao, parametros }) {
  const emRegistros = pathname === rotaRegistros;
  const lancamentos = {
    rota: rotaRegistros,
    nome: 'Lançamentos',
    Icone: Receipt,
    visaoDireta: 'lancamentos',
    principal: emRegistros,
    links: emRegistros ? atalhosDosRegistros : [],
  };
  return (
    <MenuLateralCasa
      titulo='Finanças'
      IconeTitulo={Wallet}
      rotulo='Navegação de finanças'
      secoes={[...planejamento, lancamentos]}
      pathname={pathname}
      visao={visao}
      parametros={parametros}
    />
  );
}
