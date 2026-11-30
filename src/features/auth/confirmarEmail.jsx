import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { contaApi } from '../../app/dados/contaApi';
import { Botao } from '../../shared/ui';
import { EtapaCadastro } from './components/EtapaCadastro';
import './auth.css';

export default function ConfirmarEmail() {
  const { hash, state } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token');
  const [confirmado, setConfirmado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');

  async function enviar(evento, confirmacao) {
    evento.preventDefault();
    if (ocupado) return;
    const email = new FormData(evento.currentTarget).get('email');
    setOcupado(true);
    setErro('');
    setAviso('');
    try {
      await contaApi(confirmacao ? '/user/verify-email' : '/user/resend-verification', {
        metodo: 'POST',
        dados: confirmacao ? { token } : { email },
      });
      if (confirmacao) setConfirmado(true);
      else setAviso('Se a conta ainda aguardar confirmação, você receberá um link. Confira também a caixa de spam.');
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <EtapaCadastro permiteCancelar={false}>
      <div className='etapa-cadastro-conteudo'>
        <section className='acesso-formulario mx-auto w-full max-w-xl'>
          <h1>{confirmado ? 'E-mail confirmado' : 'Confirme seu e-mail'}</h1>
          {confirmado ? (
            <p role='status'>Agora você pode entrar e continuar de onde parou.</p>
          ) : (
            <>
              <p>
                {token
                  ? 'Confirme que este endereço pertence a você para ativar sua conta.'
                  : state?.solicitado === false
                    ? 'O envio do link está indisponível. Você pode solicitar um novo e-mail abaixo.'
                    : 'Procure o link do I Agora na sua caixa de entrada ou na caixa de spam.'}
              </p>
              {token && (
                <form className='acesso-campos' onSubmit={evento => enviar(evento, true)}>
                  <Botao type='submit' disabled={ocupado}>Confirmar e-mail</Botao>
                </form>
              )}
              <form className='acesso-campos' onSubmit={evento => enviar(evento, false)}>
                <label>E-mail
                  <input name='email' autoComplete='email' type='email' defaultValue={state?.email} required />
                </label>
                <Botao type='submit' variante='contorno' disabled={ocupado}>Reenviar e-mail de confirmação</Botao>
              </form>
              {erro && <p role='alert' className='text-(--vermelho-alerta)'>{erro}</p>}
              {aviso && <p role='status'>{aviso}</p>}
            </>
          )}
          <div className='acesso-rodape-form'>
            <Link to='/login'>{confirmado ? 'Entrar na plataforma' : 'Voltar ao login'}</Link>
          </div>
        </section>
      </div>
    </EtapaCadastro>
  );
}
