import { useDadosServidor } from '../../app/dados/contextoServidor';
import { salvarCusto, salvarPlano, salvarSituacaoFinanceira } from './planejamentoApi';
import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAvisoPerfilA } from '../../app/avisos/avisosPerfilA';
import { useBancoMvp } from '../../app/dados/bancoMvp';
import LayoutCasa from '../../app/layouts/casaLayout';
import { Container, Titulo } from '../../shared/ui';
import { EditorMvp } from '../../shared/ui/mvp';
import { BotaoCasa, CartaoCasa, DialogoCasa } from '../casa/components/casaUi';
import { listar, modelo } from '../preparacao/modelo';
import MeuPlano from './components/MeuPlano';
import MenuFinancasMudanca from './MenuFinancasMudanca';
import MenuPreparacao from '../preparacao/MenuPreparacao';
import { linkOrcamento, rotaImoveis } from '../preparacao/rotasMudanca';
import MeuDinheiro from './components/MeuDinheiro';
import CustosIniciais from './components/CustosIniciais';
import MetasMudanca from './components/MetasMudanca';
import { GoraDica } from '../onboarding/GoraGuia';
import { useGora } from '../onboarding/goraContext';
import {
  alterarDinheiro,
  lerMeuDinheiro,
  resumirOrcamento,
  validarValor,
} from './dinheiroDados';
import {
  gravarPrevisaoMudanca,
  lerPrevisaoMudanca,
} from '../preparacao/previsaoMudanca';
import '../casa/casaA.css';
import {
  editarMoradia,
  planoDeReferencia,
  planoDoImovel,
} from './moradiaDados';
import './financasB.css';

const camposSituacaoFinanceira = [
  {
    nome: 'renda',
    rotulo: 'Renda líquida mensal (R$)',
    tipo: 'number',
    obrigatorio: false,
  },
  {
    nome: 'reserva',
    rotulo: 'Reserva atual (R$)',
    tipo: 'number',
    obrigatorio: false,
  },
  {
    nome: 'data',
    rotulo: 'Data prevista da mudança',
    tipo: 'date',
    obrigatorio: false,
  },
];

const secoesOrcamento = [
  ['plano', 'Gastos mensais'],
  ['custos', 'Custos da mudança'],
  ['metas', 'Metas da mudança'],
];

export default function Planejamento({ naJornada = false }) {
  const servidor = useDadosServidor();
  const { b, perfil } = useBancoMvp();
  const usuario = perfil?.user_id;
  const [params, setParams] = useSearchParams();
  const [editor, setEditor] = useState(null);
  const [editarSituacao, setEditarSituacao] = useState(false);
  const [excluir, setExcluir] = useState(false);
  const [erro, setErro] = useState('');
  const notificar = useAvisoPerfilA();
  const idPlano = Number(
    params.get('plano') ??
      (params.get('entidade') === 'plano_moradia' ? params.get('id') : null)
  );
  const visaoSolicitada = params.get('visao');
  const visao = naJornada ? (['custos', 'metas'].includes(visaoSolicitada)
    ? visaoSolicitada : 'plano') : 'dinheiro';
  const imoveis = naJornada ? listar(b, 'casa_desejada', usuario) : [];
  const imovel = params.has('imovel')
    ? imoveis.find(item => item.id === Number(params.get('imovel')))
    : imoveis.find(item => planoDoImovel(b, usuario, item.id)?.id === idPlano) ?? imoveis[0];
  const plano = imovel ? planoDeReferencia(b, usuario, imovel) : null;
  const custos = plano ? listar(b, 'custo_moradia', usuario, plano.id) : [];
  const dadosDinheiro = lerMeuDinheiro(b, usuario);
  const resumoDinheiro = resumirOrcamento(b, usuario, imovel, plano ?? null);
  const { renda, reserva } = resumoDinheiro;
  const dataMudanca = lerPrevisaoMudanca(b, usuario);
  const rotaMeuPlano = linkOrcamento('plano', imovel?.id);
  const rotaCustosMeta = linkOrcamento('custos', imovel?.id);
  const guia = useGora();

  async function salvarSituacao(valores) {
    const valorRenda = valores.renda == null ? null : validarValor(valores.renda, 'a renda');
    if (servidor) {
      await salvarSituacaoFinanceira({
        renda: valorRenda,
        reserva: valores.reserva == null ? null : validarValor(valores.reserva, 'a reserva'),
        mudancaPrevista: valores.data || null,
      });
      await servidor.atualizar();
    } else alterarDinheiro(usuario, (registro, banco) => {
      registro.renda =
        valorRenda ?? renda;
      registro.reserva =
        valores.reserva == null
          ? reserva
          : validarValor(valores.reserva, 'a reserva');
      if (valores.data !== dataMudanca)
        gravarPrevisaoMudanca(banco, usuario, valores.data);
    });
    notificar('Dados financeiros atualizados.');
    if (valorRenda !== null) guia?.concluirPasso('renda');
  }

  function abrirEditor(grupo, registro = null) {
    setEditor({ registro, grupo });
    setExcluir(false);
    setErro('');
  }

  async function salvar(valores) {
    const { registro } = editor;
    const imovelId = imovel.id;
    if (servidor) {
      const idPlano = plano?.id ?? await salvarPlano(null, {
        nome: imovel.titulo, renda_mensal: 0, reserva_atual: 0,
      }, imovelId);
      await salvarCusto(idPlano, registro?.id, valores);
      await servidor.atualizar();
    } else editarMoradia(
      usuario,
      'custo_moradia',
      plano?.id,
      registro,
      valores,
      plano ? undefined : imovelId
    );
    notificar(valores ? 'Alterações salvas.' : 'Registro excluído.');
  }

  const config = modelo.custo_moradia;

  const imovelDoPlano = plano
    ? b.vinculos_planos_imoveis?.find(
        item => item.plano_id === plano.id && item.user_id === usuario
      )?.imovel_id
    : imovel?.id;
  const escopoCustos = imovelDoPlano
    ? 'imovel:' + imovelDoPlano
    : 'plano:' + plano?.id;

  return (
    <LayoutCasa
      secao={visao === 'metas' ? visao + (params.get('meta') ?? '') : visao}
      navegacao={naJornada ? <MenuPreparacao /> : <MenuFinancasMudanca visao={visao} />}
    >
      <main
        data-visao={visao}
        className='moradia-financas min-h-full min-w-0 bg-(--azul-fundo) font-corpo text-(--azul-titulo)'
      >
        <Container classe='casa-pagina-conteudo space-y-4'>
          <header className='flex flex-wrap items-center justify-between gap-3'>
            <div>
              <Titulo
                como='h1'
                classe='text-3xl leading-tight font-bold tracking-[-0.02em] sm:text-4xl'
              >
                {{
                  plano: 'Orçamento do imóvel',
                  dinheiro: 'Meu dinheiro',
                  custos: 'Custos da mudança',
                  metas: 'Metas da mudança',
                }[visao] ?? 'Planejamento de moradia'}
              </Titulo>
              <p className='mt-1 text-sm text-(--texto-apoio)'>
                {{
                  plano:
                    'Organize quanto você pretende gastar por mês em cada imóvel.',
                  dinheiro:
                    'Anote sua renda e os gastos que você já paga todo mês.',
                  custos: 'Organize os gastos de entrada para cada imóvel.',
                  metas:
                    'Escolha um valor ou use a estimativa da mudança para planejar quanto guardar.',
                }[visao] ?? 'Estime o custo de viver por conta própria.'}
              </p>
            </div>
            {naJornada && visao === 'metas' && imoveis.length > 1 && (
              <label className='dinheiro-imovel'>
                Imóvel de referência
                <select
                  value={imovel?.id ?? ''}
                  onChange={evento =>
                    setParams(anteriores => {
                      const proximos = new URLSearchParams(anteriores);
                      proximos.set('imovel', evento.target.value);
                      return proximos;
                    })
                  }
                >
                  {imoveis.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.titulo}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </header>
          {naJornada && (
            <nav className='flex flex-wrap items-center gap-2' aria-label='Orçamento da mudança'>
              <Link className='moradia-link px-2 py-2' to={imovel ? rotaImoveis + '?imovel=' + imovel.id : rotaImoveis}>
                Voltar aos imóveis
              </Link>
              {secoesOrcamento.map(([id, rotulo]) => (
                <Link key={id} aria-current={visao === id ? 'page' : undefined}
                  className='rounded-full border border-(--borda-suave) bg-white px-4 py-2 text-sm font-bold aria-[current=page]:border-(--azul-titulo) aria-[current=page]:bg-(--azul-titulo) aria-[current=page]:text-white'
                  to={linkOrcamento(id, imovel?.id)}>
                  {rotulo}
                </Link>
              ))}
            </nav>
          )}

          {visao === 'dinheiro' ? (
            <MeuDinheiro
              usuario={usuario}
              dados={dadosDinheiro}
              resumo={resumoDinheiro}
              editarSituacao={() => setEditarSituacao(true)}
            />
          ) : visao === 'metas' ? (
            <MetasMudanca
              usuario={usuario}
              dados={dadosDinheiro}
              resumo={resumoDinheiro}
              rotaPlano={rotaMeuPlano}
              rotaCustos={rotaCustosMeta}
              dataMudanca={dataMudanca}
            />
          ) : visao === 'plano' ? (
            <MeuPlano
              usuario={usuario}
              imoveis={imoveis}
              imovel={imovel}
              endereco={b.endereco.find(
                item => item.id === imovel?.endereco_id
              )}
              resumo={resumoDinheiro}
              custos={custos}
              plano={plano}
              selecionar={opcao => setParams({ imovel: opcao.id })}
              rotaDinheiro='/financas-b?visao=dinheiro'
            />
          ) : !imovel ? (
            <CartaoCasa titulo='Escolha um imóvel para estimar os custos'>
              <p className='text-sm text-(--texto-apoio)'>
                Em Minha jornada, adicione um imóvel que você está considerando.
                Depois volte aqui para estimar gastos como caução e frete.
              </p>
              <Link
                className='moradia-link mt-2 inline-block'
                to={rotaImoveis}
              >
                Abrir imóveis desejados
              </Link>
            </CartaoCasa>
          ) : (
            <>
              {plano && (
                <div className='moradia-seletor'>
                  <strong>{imovel.titulo}</strong>
                  <BotaoCasa secundario como={Link} to={rotaMeuPlano}>
                    <Pencil size={15} aria-hidden='true' /> Editar gastos mensais
                  </BotaoCasa>
                </div>
              )}

              {visao === 'custos' && (
                <CustosIniciais
                  key={escopoCustos}
                  registros={custos}
                  banco={b}
                  usuario={usuario}
                  escopo={escopoCustos}
                  adicionar={abrirEditor}
                  editar={(item, grupo) => abrirEditor(grupo, item)}
                />
              )}
            </>
          )}
        </Container>

        {editarSituacao && (
          <DialogoCasa
            titulo='Renda, reserva e mudança'
            aoFechar={() => setEditarSituacao(false)}
          >
            <GoraDica passo='renda'>
              Preencha sua renda mensal. Você pode deixar a reserva e a data em branco por enquanto.
            </GoraDica>
            <p className='mb-4 text-sm text-(--texto-apoio)'>
              A renda e a reserva também entram nas contas da sua mudança.
            </p>
            <EditorMvp
              cabecalho={false}
              campos={camposSituacaoFinanceira}
              inicial={{ renda, reserva, data: dataMudanca }}
              onSave={salvarSituacao}
              onClose={() => setEditarSituacao(false)}
              rotuloSalvar='Salvar dados'
            />
          </DialogoCasa>
        )}
        {editor && (
          <DialogoCasa
            titulo={
              excluir
                ? 'Excluir ' + config.singular + '?'
                : (editor.registro ? 'Editar' : 'Adicionar') + ' gasto inicial'
            }
            classe='custos-entrada-modal'
            aoFechar={() => setEditor(null)}
          >
            {!excluir && (
              <div className='custos-entrada-banner'>
                <img src={editor.grupo.foto} alt='' />
                <div>
                  <strong>{editor.grupo.titulo}</strong>
                  <p>Informe um valor estimado para este gasto único.</p>
                </div>
              </div>
            )}
            {excluir ? (
              <>
                <p className='text-sm text-(--texto-apoio)'>
                  O gasto será removido dos valores previstos.
                </p>
                {erro && (
                  <p
                    role='alert'
                    className='mt-2 text-sm text-(--vermelho-alerta)'
                  >
                    {erro}
                  </p>
                )}
                <div className='mt-5 flex flex-wrap justify-end gap-2'>
                  <BotaoCasa
                    secundario
                    type='button'
                    onClick={() => setExcluir(false)}
                  >
                    Cancelar
                  </BotaoCasa>
                  <BotaoCasa
                    type='button'
                    onClick={async () => {
                      try {
                        await salvar(null);
                        setEditor(null);
                      } catch (falha) {
                        setErro(falha.message);
                      }
                    }}
                  >
                    Excluir {config.singular}
                  </BotaoCasa>
                </div>
              </>
            ) : (
              <EditorMvp
                cabecalho={false}
                inicial={editor.registro ?? { valor: 0 }}
                campos={config.campos
                  .filter(campo => ['nome', 'valor'].includes(campo.nome))
                  .map(campo => ({ ...campo, limite: campo.maxLength, obrigatorio: !campo.opcional }))}
                onSave={valores =>
                  salvar({
                    ...valores,
                    tipo: 'inicial',
                    categoria: editor.registro?.categoria ?? editor.grupo.categoria,
                  })
                }
                onClose={() => setEditor(null)}
                rotuloSalvar={editor.registro ? 'Salvar alterações' : 'Salvar gasto'}
                acaoSecundaria={
                  editor.registro && (
                    <button
                      className='mr-auto text-(--vermelho-alerta)'
                      type='button'
                      onClick={() => setExcluir(true)}
                    >
                      Excluir {config.singular}
                    </button>
                  )
                }
              />
            )}
          </DialogoCasa>
        )}
      </main>
    </LayoutCasa>
  );
}
