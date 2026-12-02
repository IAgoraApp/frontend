import { categoriasMercado, empresasExemplo, servicosExemplo } from './content';

const idsEmpresa = new Map(
  empresasExemplo.map((empresa, indice) => [empresa.id, -9000 - indice])
);

const casaEmDia = {
  id: 'casa-em-dia',
  nome: 'Casa em Dia Serviços',
  categoria: 'Limpeza',
  regiao: 'São Paulo, SP e região',
  sobre: 'Equipe demonstrativa de limpeza residencial para apartamentos e casas.',
  horario: 'Segunda a sábado, das 8h às 18h',
  imagem: '',
};
const empresaCasaEmDiaId = -9100;
idsEmpresa.set(casaEmDia.id, empresaCasaEmDiaId);

const categoriaSlug = categoria =>
  categoriasMercado.find(item => item.nome === categoria)?.slug ?? 'outros';

export const empresasDemoHospedado = [...empresasExemplo, casaEmDia].map(empresa => {
  const id = idsEmpresa.get(empresa.id);
  return {
    id,
    user_id: null,
    endereco_id: null,
    nome: empresa.nome,
    categoria: categoriaSlug(empresa.categoria),
    descricao: empresa.sobre,
    logo: empresa.logo || '',
    banner: empresa.imagem || '',
    telefone: null,
    local_atendimento: [empresa.regiao],
    horario_atendimento: { disponibilidade: empresa.horario },
    email_comercial: null,
    site: null,
    validado: true,
    status_validacao: 'demonstracao',
    demonstracao: true,
  };
});

export const servicosDemoHospedado = servicosExemplo.map((servico, indice) => ({
  id: -10000 - indice,
  empresa_id: idsEmpresa.get(servico.empresaId) ?? empresaCasaEmDiaId,
  titulo: servico.titulo,
  descricao: servico.descricao,
  fotos: servico.fotos ?? [servico.imagem].filter(Boolean),
  categoria: categoriaSlug(servico.categoria),
  preco: servico.precoNumerico,
  tipo_preco: 'a_partir_de',
  ativo: true,
  disponibilidade: { dias: [], descricao: servico.disponibilidade },
  validado: true,
  nota: servico.nota,
  status_publicacao: 'publicado',
  publicado_em: null,
  expira_em: null,
  holofote: false,
  demonstracao: true,
}));
