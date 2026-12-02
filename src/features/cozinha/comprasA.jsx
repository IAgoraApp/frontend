import { useGora } from '../onboarding/goraContext';
import { useDadosServidor } from '../../app/dados/contextoServidor';
import { marcarComprado, salvarItemCompra, salvarListaCompras } from './cozinhaApi';
import { useAvisoPerfilA } from '../../app/avisos/avisosPerfilA';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Plus,
  ShoppingBasket,
} from 'lucide-react';
import {
  alterarBancoCompras,
  dataCurta,
  hoje,
  inserir,
} from '../../app/dados/bancoMvp';
import { PaginaMvp } from '../../shared/ui/mvp';
import { EditorCozinha } from './organizacaoCozinha';

const rotaCompras = '/cozinha?visao=compras';
const camposLista = [{ nome: 'nome', rotulo: 'Nome da lista' }];

export default function ComprasA({ banco, casaId }) {
  const servidor = useDadosServidor();
  const guia = useGora();
  const [ocupado, setOcupado] = useState(false);
  const [params, setParams] = useSearchParams();
  const notificar = useAvisoPerfilA();
  const [editor, setEditor] = useState(null);
  const [erro, setErro] = useState('');
  const listas = banco.compras.filter(item => item.casa_id === casaId);
  const lista = listas.find(item => item.id === Number(params.get('lista')));
  const itens = banco.compra_item.filter(item => item.compras_id === lista?.id);
  const produtos = new Map(banco.produto.map(item => [item.id, item]));
  const nomeItem = item =>
    item.nome_item || produtos.get(item.produto_id)?.nome || 'Item sem nome';
  const feitos = itens.filter(item => item.comprado).length;
  const progresso = itens.length
    ? Math.round((feitos / itens.length) * 100)
    : 0;
  const campoProduto = {
    nome: 'produto_id',
    rotulo: 'Produto do catálogo',
    numero: true,
    opcoes: banco.produto.map(p => [
      p.id,
      p.marca ? `${p.nome} / ${p.marca}` : p.nome,
    ]),
  };
  const campoQuantidade = {
    nome: 'quantidade',
    rotulo: 'Quantidade',
    tipo: 'number',
    min: 1,
  };
  const camposItem = [
    {
      nome: 'nome_item',
      rotulo: 'Nome do item',
      obrigatorio: false,
      limite: 150,
    },
    { ...campoProduto, obrigatorio: false },
    campoQuantidade,
  ];

  async function salvarLista(valores) {
    if (valores.nome.length > 150)
      throw new Error('Use até 150 caracteres no nome da lista.');
    let id = valores.id;
    if (servidor) {
      const resultado = await salvarListaCompras(id, { casaId, nome: valores.nome });
      id ??= resultado.id;
      await servidor.atualizar();
    } else alterarBancoCompras(db => {
      if (id) {
        const existente = db.compras.find(
          item => item.id === id && item.casa_id === casaId
        );
        if (!existente) throw new Error('A lista não está mais disponível.');
        existente.nome = valores.nome;
      } else {
        id = inserir(
          'compras',
          { casa_id: casaId, nome: valores.nome, criacao: hoje() },
          db
        ).id;
      }
    });
    setParams({ visao: 'compras', lista: id });
    notificar(valores.id ? 'Lista atualizada.' : 'Lista criada.');
  }

  async function salvarItem(valores) {
    if (servidor) {
      await salvarItemCompra(lista.id, valores.id, {
        nomeItem: valores.nome_item,
        produtoId: valores.produto_id,
        quantidade: valores.quantidade,
      });
      await servidor.atualizar();
    } else alterarBancoCompras(db => {
      if (
        !db.compras.some(
          item => item.id === lista.id && item.casa_id === casaId
        )
      )
        throw new Error('A lista não está mais disponível.');
      if (!valores.nome_item && !valores.produto_id)
        throw new Error('Informe o nome ou escolha um produto do catálogo.');
      if (valores.nome_item?.length > 150)
        throw new Error('Use até 150 caracteres no nome do item.');
      if (
        valores.produto_id &&
        !db.produto.some(p => p.id === valores.produto_id)
      )
        throw new Error('Escolha um produto disponível no catálogo.');
      if (
        !Number.isInteger(valores.quantidade) ||
        valores.quantidade < 1 ||
        valores.quantidade > 2147483647
      )
        throw new Error('Informe uma quantidade inteira válida.');
      const dados = {
        compras_id: lista.id,
        produto_id: valores.produto_id || null,
        nome_item: valores.nome_item || null,
        quantidade: valores.quantidade,
      };
      if (valores.id) {
        const existente = db.compra_item.find(
          item => item.id === valores.id && item.compras_id === lista.id
        );
        if (!existente) throw new Error('O item não está mais disponível.');
        Object.assign(existente, dados);
      } else {
        inserir('compra_item', { ...dados, comprado: false }, db);
      }
    });
    notificar(valores.id ? 'Item atualizado.' : 'Item adicionado à lista.');
    if (!valores.id) void guia?.concluirPasso('compras');
  }

  async function executar(acao) {
    if (ocupado) return false;
    setOcupado(true);
    try {
      await acao();
      setErro('');
      return true;
    } catch (falha) {
      setErro(falha.message);
      return false;
    } finally {
      setOcupado(false);
    }
  }

  function alternar(item, comprado) {
    executar(async () => {
      if (servidor) {
        await marcarComprado(lista.id, item.id, comprado);
        await servidor.atualizar();
        return;
      }
      alterarBancoCompras(db => {
        const existente = db.compra_item.find(
          e => e.id === item.id && e.compras_id === lista.id
        );
        if (!existente) throw new Error('O item não está mais disponível.');
        existente.comprado = comprado;
      });
    });
  }

  async function excluirLista() {
    if (servidor) {
      await salvarListaCompras(lista.id);
      await servidor.atualizar();
    } else alterarBancoCompras(db => {
      db.compras = db.compras.filter(
        item => item.id !== lista.id || item.casa_id !== casaId
      );
      db.compra_item = db.compra_item.filter(
        item => item.compras_id !== lista.id
      );
    });
    setParams({ visao: 'compras' });
    notificar('Lista excluída.');
  }

  return (
    <PaginaMvp cabecalho={false}>
      <div className='cozinha-organizacao'>
        {lista && (
          <Link to={rotaCompras} className='cozinha-voltar'>
            <ArrowLeft size={17} aria-hidden='true' /> Todas as listas
          </Link>
        )}
        <header className='cozinha-topo'>
          <div>
            <h1>{lista?.nome || 'Listas de compras'}</h1>
            <p>
              {lista
                ? `Criada em ${dataCurta(lista.criacao)}`
                : 'Organize suas compras por ocasião.'}
            </p>
          </div>
          <button
            className={lista ? 'cozinha-botao' : 'mvp-primario'}
            type='button'
            data-gora-alvo={!lista ? 'compras' : undefined}
            onClick={() => setEditor({ tipo: 'lista', valores: lista || {} })}
          >
            {lista ? (
              <Pencil size={17} aria-hidden='true' />
            ) : (
              <Plus size={18} aria-hidden='true' />
            )}
            {lista ? 'Editar lista' : 'Nova lista'}
          </button>
        </header>
        {erro && (
          <p className='cozinha-erro' role='alert'>
            {erro}
          </p>
        )}
        {lista ? (
          <section
            className='compras-checklist'
            aria-label='Checklist da lista'
          >
            <div className='compras-checklist-resumo'>
              <div className='compras-progresso-texto'>
                <strong>
                  {feitos} de {itens.length} comprados
                </strong>
                <span>{progresso}%</span>
              </div>
              <progress
                aria-label='Itens comprados'
                value={feitos}
                max={itens.length || 1}
              />
            </div>
            <div className='compras-checklist-formas'>
              <form
                onSubmit={evento => {
                  evento.preventDefault();
                  const form = evento.currentTarget;
                  const dados = new FormData(form);
                  if (
                    executar(() =>
                      salvarItem({
                        nome_item: dados.get('item').trim(),
                        quantidade: Number(dados.get('quantidade')),
                      })
                    )
                  )
                    form.reset();
                }}
              >
                <label className='compras-produto-personalizado'>
                  Produto personalizado
                  <input
                    name='item'
                    placeholder='Ex.: granola caseira'
                    required
                    maxLength={150}
                  />
                </label>
                <label className='compras-produto-quantidade'>
                  Quantidade
                  <input
                    name='quantidade'
                    type='number'
                    min='1'
                    max='2147483647'
                    step='1'
                    defaultValue='1'
                    required
                  />
                </label>
                <button className='mvp-primario' type='submit'>
                  <Plus size={17} aria-hidden='true' /> Adicionar
                </button>
              </form>
              <button
                className='cozinha-botao'
                type='button'
                onClick={() =>
                  setEditor({ tipo: 'catalogo', valores: { quantidade: 1 } })
                }
              >
                Escolher do catálogo
              </button>
            </div>
            {itens.length ? (
              <ul className='compras-itens'>
                {itens.map(item => (
                  <li key={item.id} data-comprado={item.comprado}>
                    <label>
                      <input
                        type='checkbox'
                        checked={item.comprado}
                        onChange={evento =>
                          alternar(item, evento.target.checked)
                        }
                      />
                      <strong>{nomeItem(item)}</strong>
                      <small>
                        {item.quantidade}{' '}
                        {item.quantidade === 1 ? 'unidade' : 'unidades'}
                      </small>
                    </label>
                    <button
                      type='button'
                      className='cozinha-icone'
                      aria-label={`Editar ${nomeItem(item)}`}
                      onClick={() => setEditor({ tipo: 'item', valores: item })}
                    >
                      <Pencil size={17} aria-hidden='true' />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className='cozinha-vazio'>
                Adicione o primeiro item desta lista.
              </p>
            )}
          </section>
        ) : (
          <>
            {params.has('lista') && (
              <p className='cozinha-vazio'>Esta lista não está disponível.</p>
            )}
            {listas.length ? (
              <ul className='compras-grade'>
                {listas.map(registro => {
                  const linhas = banco.compra_item.filter(
                    item => item.compras_id === registro.id
                  );
                  return (
                    <li key={registro.id}>
                      <Link
                        to={`${rotaCompras}&lista=${registro.id}`}
                        className='compras-cartao'
                      >
                        <div className='compras-cartao-topo'>
                          <span className='compras-cartao-icone'>
                            <ShoppingBasket size={20} aria-hidden='true' />
                          </span>
                          <h2>{registro.nome}</h2>
                          <span
                            className='compras-cartao-abrir'
                            aria-hidden='true'
                          >

                          </span>
                        </div>
                        {linhas.length ? (
                          <ul
                            className='compras-previa'
                            aria-label='Itens da lista'
                          >
                            {linhas.slice(0, 2).map(item => (
                              <li key={item.id}>
                                <span>{nomeItem(item)}</span>
                              </li>
                            ))}
                            {linhas.length > 2 && (
                              <li className='compras-previa-mais'>
                                +{linhas.length - 2}{' '}
                                {linhas.length === 3 ? 'item' : 'itens'}
                              </li>
                            )}
                          </ul>
                        ) : (
                          <p className='compras-previa-vazia'>Lista vazia</p>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className='cozinha-vazio'>
                Use Nova lista para planejar suas próximas compras.
              </p>
            )}
          </>
        )}
        {editor?.tipo === 'lista' && (
          <EditorCozinha
            titulo={editor.valores.id ? 'Editar lista' : 'Nova lista'}
            inicial={editor.valores}
            campos={camposLista}
            aoSalvar={salvarLista}
            aoExcluir={editor.valores.id ? excluirLista : undefined}
            aoFechar={() => setEditor(null)}
          />
        )}
        {['item', 'catalogo'].includes(editor?.tipo) && lista && (
          <EditorCozinha
            titulo={
              editor.tipo === 'catalogo'
                ? 'Escolher do catálogo'
                : 'Editar item'
            }
            inicial={editor.valores}
            campos={
              editor.tipo === 'catalogo'
                ? [campoProduto, campoQuantidade]
                : camposItem
            }
            aoSalvar={salvarItem}
            aoExcluir={
              editor.valores.id
                ? async () => {
                    if (servidor) {
                      await salvarItemCompra(lista.id, editor.valores.id);
                      await servidor.atualizar();
                    } else alterarBancoCompras(db => {
                      db.compra_item = db.compra_item.filter(
                        item =>
                          item.id !== editor.valores.id ||
                          item.compras_id !== lista.id
                      );
                    });
                    notificar('Item removido da lista.');
                  }
                : undefined
            }
            aoFechar={() => setEditor(null)}
          />
        )}
      </div>
    </PaginaMvp>
  );
}
