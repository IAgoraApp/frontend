import fotoKauavitor from './assets/kaua.png';
import fotoGabriel from './assets/gomes.png';
import fotoFernando from './assets/fernando.jpg';
import fotoIgor from './assets/igor.jpg';
import fotoEmily from './assets/emily.png';
import fotoEmilly from './assets/emilly-barauna.png';
import fotoJoao from './assets/joao.png';
import fotoDavi from './assets/davi-antonio.jpg';
import iconeReact from './assets/tecnologia-react.svg';
import iconeMysql from './assets/tecnologia-mysql.svg';
import iconeJavascript from './assets/tecnologia-javascript.svg';
import iconeJava from './assets/tecnologia-java.svg';
import iconeAutonomia from './assets/autonomia.svg';
import iconePraticidade from './assets/praticidade.svg';
import iconeAcolhimento from './assets/coracao.svg';

export const membrosEquipe = [
  {
    id: 'kaua-vitor',
    nome: 'Kauã Vitor',
    cargo: 'Product Owner e desenvolvimento full stack',
    descricao: 'Produto e desenvolvimento da aplicação web e da API.',
    foto: fotoKauavitor,
    github: 'https://github.com/KauaRDESIGN',
  },
  {
    id: 'gabriel-gomes',
    nome: 'Gabriel Gomes',
    cargo: 'Desenvolvimento back-end e vendas',
    descricao: 'Desenvolvimento da API e atuação comercial.',
    foto: fotoGabriel,
    github: 'https://github.com/gomeszyk',
  },
  {
    id: 'fernando-vieira',
    nome: 'Fernando Vieira',
    cargo: 'Design UI/UX e desenvolvimento front-end',
    descricao: 'Design da interface e implementação das telas.',
    foto: fotoFernando,
    github: 'https://github.com/euFehVieira',
  },
  {
    id: 'igor-vasconcelos',
    nome: 'Igor Vasconcelos',
    cargo: 'Desenvolvimento back-end e vendas',
    descricao: 'Desenvolvimento da API e atuação comercial.',
    foto: fotoIgor,
    github: 'https://github.com/igorvasconcelos11-web',
  },
  {
    id: 'emily-batista',
    nome: 'Emily Batista',
    cargo: 'Desenvolvimento back-end e vendas',
    descricao: 'Desenvolvimento da API e atuação comercial.',
    foto: fotoEmily,
    github: 'https://github.com/emilybatista123',
  },
  {
    id: 'emilly-barauna',
    nome: 'Emilly Barauna',
    cargo: 'Desenvolvimento back-end e vendas',
    descricao: 'Desenvolvimento da API e atuação comercial.',
    foto: fotoEmilly,
    github: 'https://github.com/Emilly-Barauna',
  },
  {
    id: 'joao-vitor',
    nome: 'João Vitor',
    cargo: 'Scrum Master e desenvolvimento back-end',
    descricao: 'Organização do trabalho da equipe e desenvolvimento da API.',
    foto: fotoJoao,
    github: 'https://github.com/joaovpr156',
  },
  {
    id: 'davi-antonio',
    nome: 'Davi Antônio',
    cargo: 'Desenvolvimento back-end e vendas',
    descricao: 'Desenvolvimento da API e atuação comercial.',
    foto: fotoDavi,
    github: 'https://github.com/davizin-ra',
  },
];

export const tecnologiasEquipe = [
  { nome: 'React', icone: iconeReact },
  { nome: 'MySQL', icone: iconeMysql },
  { nome: 'JavaScript', icone: iconeJavascript },
  { nome: 'Java', icone: iconeJava },
];

export const valoresEquipe = [
  {
    titulo: 'Autonomia',
    descricao: 'Conquiste sua liberdade para morar sozinho.',
    icone: iconeAutonomia,
    alt: 'Ícone de autonomia',
  },
  {
    titulo: 'Praticidade',
    descricao: 'Resolva os desafios do dia a dia em um só lugar.',
    icone: iconePraticidade,
    alt: 'Ícone de praticidade',
  },
  {
    titulo: 'Acolhimento',
    descricao: 'Faça escolhas com mais confiança e tranquilidade.',
    icone: iconeAcolhimento,
    alt: 'Ícone de acolhimento',
  },
];
