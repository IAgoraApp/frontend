import { BookOpen, ClipboardList, House } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { MenuLateralCasa } from '../../app/layouts/components/casaNavigation';
import { rotaImoveis, rotaJornada, rotaOrcamento } from './rotasMudanca';

const secoes = [
  { rota: '/aprendendo', nome: 'Aprendendo a Morar', Icone: BookOpen, links: [] },
  { rota: rotaJornada, nome: 'Minha jornada', Icone: ClipboardList, links: [] },
  { rota: rotaImoveis, nome: 'Imóveis desejados', Icone: House, links: [] },
];

export default function MenuPreparacao() {
  const { pathname } = useLocation();
  return (
    <MenuLateralCasa
      titulo='Minha mudança'
      IconeTitulo={House}
      rotulo='Navegação de preparação'
      secoes={secoes}
      pathname={pathname === rotaOrcamento ? rotaImoveis : pathname}
    />
  );
}
