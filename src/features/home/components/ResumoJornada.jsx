import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { acessoLocal } from '../../../app/dados/acessoLocal';
import { lerGuia } from '../../minha-jornada/guiaMudanca';

export default function ResumoJornada({ banco }) {
  const { b, perfil } = banco;
  const usuario = perfil?.user_id;
  const guia = lerGuia(b, acessoLocal ? usuario : undefined);
  const proximaTarefa = guia.proxima?.tarefas.find(item => !item.concluida);
  const rotaGuia = guia.proxima
    ? '/minhajornada?etapa=' + guia.proxima.id
    : '/minhajornada';

  return (
    <section
      className='inicio-jornada-resumo'
      aria-labelledby='inicio-jornada-titulo'
    >
      <header>
        <h2 id='inicio-jornada-titulo'>Progresso da mudança</h2>
        <span>
          {guia.feitas}/{guia.total} itens
        </span>
      </header>
      <progress
        aria-label='Itens concluídos do guia de mudança'
        value={guia.feitas}
        max={guia.total || 1}
      />
      <Link to={rotaGuia} className='inicio-jornada-proxima'>
        {guia.proxima && <img src={guia.proxima.foto} alt='' />}
        <span>
          <strong>
            {guia.proxima?.titulo ??
              (guia.total ? 'Guia concluído' : 'Organize suas etapas')}
          </strong>
          <span>
            {proximaTarefa?.titulo ??
              (guia.total
                ? 'Revise as etapas quando precisar.'
                : 'Adicione um item ao seu checklist.')}
          </span>
        </span>
        <ChevronRight size={20} aria-hidden='true' />
      </Link>
    </section>
  );
}
