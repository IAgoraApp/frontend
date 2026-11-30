import { useDadosServidor } from '../../app/dados/contextoServidor';
import { comprarServicoEmTeste, editarProposta } from './marketplaceApi';
import DialogoMarketplace from './dialogoMarketplace';
import { useState } from 'react';
import { alterarBancoMarketplace, moeda } from '../../app/dados/bancoMvp';
import { atualizarAcordo } from './contratacoes';

const formatarAgendamento = data =>
  new Date(data).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });

export default function AcordoServico({
  pedido,
  propostas,
  userId,
  empresa = false,
}) {
  const servidor = useDadosServidor();
  const [ocupado, setOcupado] = useState(false);
  const [editando, setEditando] = useState(false);
  const [erro, setErro] = useState('');
  const [comprando, setComprando] = useState(false);
  const proposta = propostas?.findLast(
    item => item.contratado_id === pedido.id && item.status === 'pendente'
  );
  const minha = proposta?.autor_user_id === userId;
  const pagamentoPlataforma = Boolean(pedido.pagamento_plataforma);

  async function comprar() {
    if (ocupado) return;
    setOcupado(true);
    setErro('');
    try {
      await comprarServicoEmTeste(pedido.id, pedido.valor);
      setComprando(false);
      await servidor.atualizar();
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setOcupado(false);
    }
  }

  async function executar(tipo, campos = {}) {
    if (ocupado) return;
    setOcupado(true);
    try {
      if (servidor) {
        await editarProposta(pedido.id, proposta?.id, tipo, campos);
        await servidor.atualizar();
      } else
        alterarBancoMarketplace(db =>
          atualizarAcordo(db, pedido.id, userId, {
            tipo,
            propostaId: proposta?.id ?? null,
            ...campos,
          })
        );
      setErro('');
      setEditando(false);
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setOcupado(false);
    }
  }

  if (pedido.status !== 'pendente') {
    if (!['aceito', 'em_andamento', 'concluido'].includes(pedido.status))
      return null;
    return (
      <section className='mercado-a-acordo' aria-label='Serviço combinado'>
        <strong>
          {pedido.status === 'concluido'
            ? 'Serviço concluído'
            : pagamentoPlataforma && !pedido.pago_em
              ? 'Proposta aceita'
              : 'Serviço marcado'}
        </strong>
        <p>
          {[
            pedido.data_agendamento &&
              formatarAgendamento(pedido.data_agendamento),
            pedido.valor > 0 && moeda(pedido.valor),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
        {pagamentoPlataforma &&
          (pedido.pago_em ? (
            <>
              <p className='font-bold text-(--verde-sucesso)'>
                Pagamento de teste confirmado
              </p>
              {empresa && (
                <p>
                  Comissão de {pedido.taxa_comissao}% (
                  {moeda(pedido.valor_comissao)}). Repasse simulado de{' '}
                  {moeda(pedido.valor_repasse)}.
                </p>
              )}
            </>
          ) : empresa ? (
            <>
              <p>Aguardando o pagamento do cliente.</p>
              <button
                type='button'
                className='mvp-link'
                onClick={() => servidor?.atualizar()}
              >
                Atualizar situação
              </button>
            </>
          ) : (
            <button
              type='button'
              className='mvp-primario justify-self-start'
              onClick={() => {
                setErro('');
                setComprando(true);
              }}
            >
              Comprar serviço
            </button>
          ))}
        {comprando && (
          <DialogoMarketplace
            titulo='Confirmar compra de teste'
            aoFechar={() => {
              if (!ocupado) setComprando(false);
            }}
          >
            <p className='mb-2'>
              Total do serviço <strong>{moeda(pedido.valor)}</strong>
            </p>
            <p className='mb-4'>
              A compra é simulada neste ambiente. Nenhum valor será cobrado.
            </p>
            {erro && (
              <p className='mvp-confirmacao' role='alert'>
                {erro}
              </p>
            )}
            <button
              type='button'
              disabled={ocupado}
              className='mvp-primario'
              onClick={comprar}
            >
              {ocupado ? 'Confirmando…' : 'Confirmar pagamento de teste'}
            </button>
          </DialogoMarketplace>
        )}
      </section>
    );
  }

  return (
    <section className='mercado-a-acordo' aria-label='Acordo do serviço'>
      {proposta && (
        <div className='mercado-a-acordo-resumo'>
          <strong>
            {minha ? 'Aguardando confirmação' : 'Proposta de serviço'}
          </strong>
          <p>
            {formatarAgendamento(proposta.data_agendamento)} ·{' '}
            {moeda(proposta.valor)}
          </p>
        </div>
      )}
      {editando ? (
        <form
          className='mercado-a-acordo-form'
          onSubmit={evento => {
            evento.preventDefault();
            const dados = new FormData(evento.currentTarget);
            executar('propor', {
              data: dados.get('data'),
              valor: dados.get('valor'),
            });
          }}
        >
          <label>
            Data e horário{' '}
            <input
              name='data'
              type='datetime-local'
              required
              defaultValue={(
                proposta?.data_agendamento ?? pedido.data_agendamento
              )?.slice(0, 16)}
            />
          </label>
          <label>
            Valor combinado (R$){' '}
            <input
              name='valor'
              type='number'
              min='0.01'
              step='0.01'
              required
              defaultValue={
                proposta?.valor ?? (pedido.valor > 0 ? pedido.valor : '')
              }
            />
          </label>
          <p>
            {pagamentoPlataforma
              ? 'O cliente poderá pagar pelo I Agora após aceitar a proposta.'
              : 'O pagamento é feito diretamente com a empresa.'}
          </p>
          <div className='mercado-a-contato-acoes'>
            <button type='submit' disabled={ocupado} className='mvp-primario'>
              Enviar proposta
            </button>
            <button
              type='button'
              className='mvp-link'
              onClick={() => {
                setEditando(false);
                setErro('');
              }}
            >
              Voltar
            </button>
          </div>
        </form>
      ) : (
        <div className='mercado-a-contato-acoes'>
          {proposta && !minha && (
            <button
              type='button'
              className='mvp-primario'
              disabled={ocupado}
              onClick={() => executar('confirmar')}
            >
              Aceitar proposta
            </button>
          )}
          {(!pagamentoPlataforma || empresa || proposta) && (
            <button
              type='button'
              className={proposta ? 'mvp-link' : 'mvp-primario'}
              onClick={() => {
                setErro('');
                setEditando(true);
              }}
            >
              {proposta
                ? minha
                  ? 'Revisar proposta'
                  : 'Enviar contraproposta'
                : 'Enviar proposta'}
            </button>
          )}
          {pagamentoPlataforma && !empresa && !proposta && (
            <>
              <p>A empresa enviará a data e o valor antes da compra.</p>
              <button
                type='button'
                className='mvp-link'
                onClick={() => servidor?.atualizar()}
              >
                Buscar proposta
              </button>
            </>
          )}
          {proposta && (
            <button
              type='button'
              className='mvp-link'
              onClick={() => executar(minha ? 'retirar' : 'recusar')}
            >
              {minha ? 'Retirar proposta' : 'Recusar proposta'}
            </button>
          )}
          {pagamentoPlataforma && minha && (
            <button
              type='button'
              className='mvp-link'
              onClick={() => servidor?.atualizar()}
            >
              Atualizar situação
            </button>
          )}
        </div>
      )}
      {erro && (
        <p role='alert' className='mvp-confirmacao'>
          {erro}
        </p>
      )}
    </section>
  );
}
