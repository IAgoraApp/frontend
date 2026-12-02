import { ChartPie, Flag, LayoutGrid, Receipt, Repeat, Tags, Wallet } from 'lucide-react';
import { MenuLateralCasa } from '../../app/layouts/components/casaNavigation';

const rota = '/financas-b';
const rotaRegistros = rota + '/registros';
const secoes = [
  { rota: rota + '?visao=dinheiro', nome: 'Visão geral', Icone: LayoutGrid, links: [], inicial: 'geral' },
  { rota, nome: 'Meu dinheiro', Icone: Wallet, visaoDireta: 'dinheiro', links: [] },
  ...[
    ['lancamentos', 'Lançamentos', Receipt],
    ['contas', 'Contas', Wallet],
    ['orcamentos', 'Orçamentos por categoria', ChartPie],
    ['metas', 'Metas de economia', Flag],
    ['categorias', 'Categorias', Tags],
    ['recorrencias', 'Recorrências', Repeat],
  ].map(([visaoDireta, nome, Icone]) => ({ rota: rotaRegistros, nome, Icone, visaoDireta, links: [] })),
];

export default function MenuFinancasMudanca({ pathname = rota, visao }) {
  return (
    <MenuLateralCasa
      titulo='Finanças'
      IconeTitulo={Wallet}
      rotulo='Navegação de finanças'
      secoes={secoes}
      pathname={pathname}
      visao={visao}
    />
  );
}
