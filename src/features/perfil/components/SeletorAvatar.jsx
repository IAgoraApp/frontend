import { useEffect, useState } from 'react';
import { contaApi } from '../../../app/dados/contaApi';
import { Botao } from '../../../shared/ui';
import AvatarPerfil from './AvatarPerfil';

const avatarPadrao = '/images/perfil-padrao.svg';

const catalogoLocal = [{ nome: 'Avatar padrão', foto: avatarPadrao }];

export default function SeletorAvatar({ foto, servidor, aoSalvar }) {
  const [avatares, setAvatares] = useState(servidor ? null : catalogoLocal);
  const [escolhido, setEscolhido] = useState(foto ?? avatarPadrao);
  const [erroCatalogo, setErroCatalogo] = useState('');
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [salvando, setSalvando] = useState(false);
  useEffect(() => {
    if (!servidor) return;
    const controle = new AbortController();
    contaApi('/avatares', { signal: controle.signal })
      .then(lista => {
        setAvatares(lista);
        setErroCatalogo('');
      })
      .catch(falha => {
        if (!controle.signal.aborted) setErroCatalogo(falha.message);
      });
    return () => controle.abort();
  }, [servidor, tentativa]);

  return (
    <form className='grid gap-4' onSubmit={async evento => {
      evento.preventDefault();
      if (salvando) return;
      setSalvando(true);
      setErro('');
      try {
        await aoSalvar(avatares.some(item => item.foto === escolhido) ? escolhido : avatarPadrao);
      } catch (falha) {
        setErro(falha.message);
      } finally {
        setSalvando(false);
      }
    }}>
      {avatares ? (
        <>
          <fieldset className='grid grid-cols-2 gap-3 sm:grid-cols-3' disabled={salvando}>
            <legend className='mb-3 text-sm text-(--texto-apoio)'>Escolha um avatar do I Agora.</legend>
            {avatares.map(item => (
              <label key={item.foto} className='flex min-w-0 cursor-pointer flex-col items-center gap-2 rounded-xl border border-(--borda-suave) p-3 has-checked:border-(--laranja-principal) has-checked:bg-(--laranja-fundo)'>
                <input type='radio' name='avatar'
                  checked={escolhido === item.foto || item.foto === avatarPadrao && !avatares.some(avatar => avatar.foto === escolhido)}
                  onChange={() => setEscolhido(item.foto)} />
                <span className='size-14'><AvatarPerfil key={item.foto} foto={servidor ? item.foto : null} /></span>
                <span className='text-center text-sm font-bold wrap-anywhere'>{item.nome}</span>
              </label>
            ))}
          </fieldset>
          <Botao type='submit' classe='justify-self-end' disabled={salvando}>
            {salvando ? 'Salvando…' : 'Salvar avatar'}
          </Botao>
        </>
      ) : erroCatalogo ? (
        <div>
          <p role='alert'>{erroCatalogo}</p>
          <Botao type='button' variante='contorno' onClick={() => {
            setErroCatalogo('');
            setTentativa(valor => valor + 1);
          }}>Tentar novamente</Botao>
        </div>
      ) : <p role='status'>Carregando avatares…</p>}
      {erro && <p role='alert' className='text-(--vermelho-alerta)'>{erro}</p>}
    </form>
  );
}
