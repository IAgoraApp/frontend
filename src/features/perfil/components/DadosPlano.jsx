import { Check } from 'lucide-react';

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export default function DadosPlano({ plano }) {
  const beneficios = Array.isArray(plano.beneficios) ? plano.beneficios : [];
  const funcionalidades = Array.isArray(plano.funcionalidades) ? plano.funcionalidades : [];
  return (
    <>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <h3 className='font-titulo text-lg font-extrabold text-(--azul-titulo)'>{plano.nome}</h3>
        <p className='text-(--azul-titulo)'>
          <strong>{Number(plano.preco) === 0 ? 'Gratuito' : moeda.format(plano.preco)}</strong>
          {plano.periodicidade && (
            <span className='ml-1 text-sm'>
              {plano.periodicidade === 'mês' ? 'por mês' : `· ${plano.periodicidade}`}
            </span>
          )}
        </p>
      </div>
      {plano.descricao && <p className='mt-2 text-sm text-(--texto-apoio)'>{plano.descricao}</p>}
      {beneficios.length > 0 && (
        <ul className='mt-3 grid gap-1.5 text-sm'>
          {beneficios.filter(item => typeof item === 'string').map((item, indice) => (
            <li className='flex items-start gap-2' key={indice}>
              <Check size={16} aria-hidden='true' className='shrink-0 text-(--verde-sucesso)' /> {item}
            </li>
          ))}
        </ul>
      )}
      {funcionalidades.length > 0 && (
        <div className='mt-3 text-sm'>
          <p className='font-bold text-(--azul-titulo)'>Funcionalidades</p>
          <ul className='ml-5 list-disc'>
            {funcionalidades.map((item, indice) => <li key={indice}>{item}</li>)}
          </ul>
        </div>
      )}
    </>
  );
}
