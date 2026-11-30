import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Botao } from '../../../shared/ui';

export default function DestaquePlano({
  Icone,
  titulo,
  descricao,
  destino,
  acao,
}) {
  return (
    <section className='flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--borda-suave) bg-(--azul-fundo) p-4 sm:px-6'>
      <div className='flex flex-1 items-start gap-3'>
        <Icone
          size={22}
          aria-hidden='true'
          className='mt-0.5 shrink-0 text-(--laranja-principal)'
        />
        <div>
          <h2 className='font-titulo text-base font-extrabold text-(--azul-titulo)'>
            {titulo}
          </h2>
          <p className='mt-1 text-sm text-(--texto-apoio)'>{descricao}</p>
        </div>
      </div>
      <Botao
        como={Link}
        to={destino}
        cor='laranja'
        classe='min-h-11 max-sm:w-full'
      >
        {acao} <ArrowRight size={16} aria-hidden='true' />
      </Botao>
    </section>
  );
}
