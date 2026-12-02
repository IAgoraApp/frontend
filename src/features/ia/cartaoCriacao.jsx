import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { contaApi } from '../../app/dados/contaApi';
import { lerSessao } from '../../app/dados/sessao';
import { salvarReceitaApi } from '../cozinha/cozinhaApi';
import imagemReceita from '../cozinha/assets/cafe-da-manha.webp';
import imagemTarefa from '../landing-page/assets/passo-organizar-rotina.png';
import imagemLancamento from '../financas/assets/porquinho-metas.webp';

const cartoes = {
  receita: {
    titulo: 'Receita',
    proposta: 'Proposta de receita',
    salvo: 'Receita salva como rascunho particular',
    destino: 'Abrir na Cozinha',
    pagina: '/cozinha?visao=minhas',
    imagem: imagemReceita,
  },
  tarefa: {
    titulo: 'Tarefa',
    proposta: 'Proposta de tarefa',
    salvo: 'Tarefa criada',
    destino: 'Abrir na Rotina',
    pagina: '/rotina?visao=lista',
    imagem: imagemTarefa,
  },
  lancamento: {
    titulo: 'Lançamento financeiro',
    proposta: 'Proposta de lançamento',
    salvo: 'Lançamento salvo',
    destino: 'Abrir em Finanças',
    pagina: '/financas?visao=lancamentos',
    imagem: imagemLancamento,
  },
  limpeza: {
    titulo: 'Atividade de limpeza',
    proposta: 'Proposta de limpeza',
    salvo: 'Atividade de limpeza adicionada',
    destino: 'Abrir em Limpeza',
    pagina: '/limpeza',
    imagem: imagemTarefa,
  },
  compra: {
    titulo: 'Item de compra',
    proposta: 'Proposta de compra',
    salvo: 'Item adicionado à lista',
    destino: 'Abrir lista de compras',
    pagina: '/cozinha?visao=compras',
    imagem: imagemReceita,
  },
};

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});
const dataCurta = data => data.slice(0, 10).split('-').reverse().join('/');

async function salvarProposta(proposta, sessao, pagina) {
  const {
    nome,
    descricao,
    preparo,
    ingredientes,
    categoriaId,
    categoria,
    prazo,
    frequencia = 'unica',
    tipo,
    valor,
    data,
    pago,
    comodoId,
    comodo,
    proximaVez,
    nomeItem,
    quantidade,
    listaId,
  } = proposta;
  if (proposta.tipoRegistro === 'receita') {
    const id = await salvarReceitaApi(
      { nome, descricao, preparo, status: 'rascunho' },
      ingredientes.map(item => ({
        nome_item: item.nomeItem,
        quantidade: item.quantidade,
      })),
      sessao.id
    );
    return pagina + '&receita=' + id;
  }
  if (proposta.tipoRegistro === 'lancamento') {
    const registro = await contaApi('/assistente/lancamentos', {
      metodo: 'POST',
      token: sessao.token,
      dados: { nome, tipo, valor, data, pago, categoriaId, categoria },
    });
    return pagina + '&lancamento=' + registro.id;
  }
  if (proposta.tipoRegistro === 'limpeza') {
    const registro = await contaApi('/limpezas', {
      metodo: 'POST',
      token: sessao.token,
      dados: { comodoId, nome, descricao, proximaVez },
    });
    return pagina + '?comodo=' + comodoId + '&limpeza=' + registro.id;
  }
  if (proposta.tipoRegistro === 'compra') {
    const registro = await contaApi(`/compras/${listaId}/itens`, {
      metodo: 'POST',
      token: sessao.token,
      dados: { nomeItem, quantidade, produtoId: null, valor: null },
    });
    return pagina + '&lista=' + listaId + '&item=' + registro.id;
  }
  const tarefa = await contaApi('/assistente/tarefas', {
    metodo: 'POST',
    token: sessao.token,
    dados: { nome, descricao, categoriaId, categoria, prazo, frequencia },
  });
  return pagina + '&data=' + tarefa.prazo.slice(0, 10);
}

export default function CartaoCriacao({
  proposta,
  registro,
  aoAtualizar,
  sessao,
  salvarDemo,
  preparacao,
  compacto = false,
}) {
  const { estado, erro, rota } = registro ?? {};
  const cartao = cartoes[proposta.tipoRegistro];
  const pagina = preparacao && proposta.tipoRegistro === 'lancamento'
    ? '/financas-b/registros?visao=lancamentos' : cartao.pagina;
  const requisicao = useRef(false);
  const antiga = ['tarefa', 'lancamento'].includes(proposta.tipoRegistro)
    && (!Number.isInteger(proposta.categoriaId) || !proposta.categoria);

  async function salvar() {
    if (requisicao.current || estado || antiga) return;
    if (!sessao?.token && !salvarDemo) return;
    if (sessao?.token && lerSessao()?.token !== sessao.token) return;
    requisicao.current = true;
    aoAtualizar({ estado: 'salvando' });
    try {
      const destino = sessao?.token
        ? await salvarProposta(proposta, sessao, pagina)
        : await salvarDemo(proposta);
      aoAtualizar({ estado: 'salvo', rota: destino });
    } catch (falha) {
      const incerto = !falha.status || falha.status >= 500;
      aoAtualizar({
        estado: incerto ? 'incerto' : undefined,
        erro: incerto
          ? 'O servidor não confirmou o resultado. Confira na página antes de tentar criar novamente.'
          : falha.message,
      });
    } finally {
      requisicao.current = false;
    }
  }

  if (compacto) {
    return (
      <div className='grid justify-items-start gap-2'>
        {estado === 'salvo' && <p role='status'>{cartao.salvo}</p>}
        {erro && <p role='alert'>{erro}</p>}
        {rota || estado === 'incerto' ? (
          <Link className='ia-ver-registro' to={rota ?? pagina}>
            {cartao.destino}
          </Link>
        ) : (
          <button
            type='button'
            className='ia-ver-registro'
            disabled={estado === 'salvando'}
            onClick={salvar}
          >
            {estado === 'salvando' ? 'Salvando…' : 'Salvar na Cozinha'}
          </button>
        )}
      </div>
    );
  }

  return (
    <section
      className='ia-cartao-criacao'
      aria-label={cartao.titulo}
      data-tipo={proposta.tipoRegistro}
    >
      <img className='ia-cartao-imagem' src={cartao.imagem} alt='' />
      <div className='ia-cartao-corpo'>
        <strong role='status'>
          {estado === 'salvo' ? cartao.salvo : estado === 'cancelado' ? 'Proposta cancelada' : cartao.proposta}
        </strong>
        <h3>{proposta.nome}</h3>
        {typeof proposta.descricao === 'string' && <p>{proposta.descricao}</p>}
        {proposta.tipoRegistro === 'receita' && (
          <>
            <ul>
              {proposta.ingredientes.map((item, indice) => (
                <li key={indice}>
                  {item.quantidade} × {item.nomeItem}
                </li>
              ))}
            </ul>
            <p>{proposta.preparo}</p>
          </>
        )}
        {proposta.tipoRegistro === 'tarefa' && (
          <p>
            {dataCurta(proposta.prazo)} às {proposta.prazo.slice(11, 16)}
            {proposta.categoria && ' · ' + proposta.categoria}
            {' · ' + ({
              diaria: 'Todos os dias',
              semanal: 'Toda semana',
              mensal: 'Todo mês',
            }[proposta.frequencia] ?? 'Evento único')}
          </p>
        )}
        {proposta.tipoRegistro === 'lancamento' && (
          <>
            <p>
              <b>{moeda.format(proposta.valor)}</b> ·{' '}
              {proposta.tipo === 'despesa' ? 'Despesa' : 'Receita'}
            </p>
            <p>
              {dataCurta(proposta.data)} · {proposta.categoria ?? 'Categoria indisponível'} ·{' '}
              {proposta.pago ? 'Liquidado' : 'Pendente'}
            </p>
          </>
        )}
        {proposta.tipoRegistro === 'limpeza' && (
          <p>{proposta.comodo} · {dataCurta(proposta.proximaVez)}</p>
        )}
        {proposta.tipoRegistro === 'compra' && (
          <p>{proposta.quantidade} × {proposta.nomeItem} · Lista “{proposta.lista}”</p>
        )}
        {erro && <p role='alert'>{erro}</p>}
        {rota || estado === 'incerto' ? (
          <Link className='ia-ver-registro' to={rota ?? pagina}>
            {cartao.destino}
          </Link>
        ) : estado === 'cancelado' ? null : antiga ? (
          <p>Peça uma nova proposta com uma categoria disponível para salvar.</p>
        ) : (
          <div className='flex flex-wrap gap-2'>
            <button
              type='button'
              className='ia-ver-registro'
              disabled={estado === 'salvando'}
              onClick={salvar}
            >
              {estado === 'salvando' ? 'Salvando…' : 'Confirmar e salvar'}
            </button>
            <button
              type='button'
              className='ia-ver-registro'
              disabled={estado === 'salvando'}
              onClick={() => !requisicao.current && aoAtualizar({ estado: 'cancelado' })}
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
