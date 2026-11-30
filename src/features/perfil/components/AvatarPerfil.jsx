import { useState } from 'react';
import { UserRound } from 'lucide-react';
import { acessoLocal } from '../../../app/dados/acessoLocal';
import { urlMidiaApi } from '../../../app/dados/contaApi';

const avatarPadrao = '/images/perfil-padrao.svg';

export default function AvatarPerfil({ foto }) {
  const [falhou, setFalhou] = useState(false);
  if (acessoLocal || falhou || !(foto === avatarPadrao || foto?.startsWith('/images/avatares/'))) {
    return (
      <span className='grid size-full place-items-center rounded-full bg-(--azul-fundo) text-(--azul-titulo)'>
        <UserRound aria-hidden='true' className='size-1/2' />
      </span>
    );
  }
  return (
    <img className='size-full rounded-full object-cover'
      src={urlMidiaApi(foto)} alt='' onError={() => setFalhou(true)} />
  );
}
