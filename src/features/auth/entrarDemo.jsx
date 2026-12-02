import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { contaApi, salvarSessao } from '../../app/dados/contaApi';
import { Botao, Container, Titulo } from '../../shared/ui';

export default function EntrarDemo({ perfil = 'moradia' }) {
  const navegar = useNavigate();
  const [tentativa, setTentativa] = useState(0);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const controle = new AbortController();
    setErro('');
    contaApi('/demo/login', { metodo: 'POST', params: { perfil }, signal: controle.signal })
      .then(sessao => {
        if (controle.signal.aborted) return;
        salvarSessao({ ...sessao, cicloTutorialDemo: crypto.randomUUID() });
        navegar(sessao.tipo === 2 ? '/empresa' : '/home', { replace: true });
      })
      .catch(falha => {
        if (!controle.signal.aborted) setErro(falha.message);
      });
    return () => controle.abort();
  }, [navegar, tentativa, perfil]);

  return (
    <Container como='main' classe='grid min-h-[70vh] place-items-center py-12'>
      <section className='w-full max-w-lg rounded-2xl border border-(--borda-suave) bg-white p-6 shadow-sm sm:p-8'>
        <Titulo como='h1' classe='text-2xl font-extrabold sm:text-3xl'>
          {perfil === 'empresa' ? 'Abrindo a demonstração da empresa' : 'Abrindo a demonstração completa'}
        </Titulo>
        {erro ? (
          <>
            <p className='mt-3 text-(--texto-apoio)' role='alert'>{erro}</p>
            <div className='mt-5 flex flex-wrap gap-3'>
              <Botao type='button' onClick={() => setTentativa(valor => valor + 1)}>
                Tentar novamente
              </Botao>
              <Botao como={Link} variante='contorno' to='/'>Voltar à página inicial</Botao>
            </div>
          </>
        ) : (
          <p className='mt-3 text-(--texto-apoio)' role='status'>
            Preparando seu perfil e iniciando o tutorial da GORA…
          </p>
        )}
      </section>
    </Container>
  );
}
