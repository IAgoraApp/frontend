import { Link } from 'react-router-dom';
import logoMarca from '../features/landing-page/assets/iagora-logo.png';
import { Container } from './ui/index';

export default function Rodape({ variante = 'padrao' }) {
  const ehParceiro = variante === 'parceiro';
  const ehEmpresa = variante === 'empresa' || ehParceiro;
  const ehApresentacao = variante === 'apresentacao';
  const ehInicial = variante === 'inicial' || ehApresentacao;

  if (variante === 'compacto') {
    return (
      <footer
        id='contato'
        className='border-t border-(--borda-suave) bg-white text-(--texto-apoio)'
      >
        <Container classe='flex flex-wrap items-center justify-between gap-x-4 gap-y-0 py-1.5'>
          <p className='py-1.5 text-sm'>© I Agora</p>
          <nav className='flex flex-wrap gap-x-4' aria-label='Links do rodapé'>
            <Link
              to='/ajuda'
              className='inline-flex min-h-11 items-center text-sm font-semibold hover:text-(--azul-titulo) hover:underline'
            >
              Ajuda
            </Link>
            <Link
              to='/privacidade'
              className='inline-flex min-h-11 items-center text-sm font-semibold hover:text-(--azul-titulo) hover:underline'
            >
              Privacidade
            </Link>
          </nav>
        </Container>
      </footer>
    );
  }

  const grupos = [
    {
      titulo: 'Conheça o I Agora',
      links: [
        {
          rotulo: 'Funcionalidades',
          rota: ehEmpresa
            ? '/sejaparceiro#categorias'
            : ehInicial
              ? '/#funcionalidades'
              : '/como-funciona',
        },
        {
          rotulo: 'Como funciona',
          rota: ehEmpresa
            ? '/sejaparceiro#como-funciona'
            : ehApresentacao
              ? '#como-funciona'
              : '/como-funciona',
        },
        { rotulo: 'Sobre nós', rota: '/sobre-nos' },
        { rotulo: 'Ferramentas', rota: '/ferramentas' },
        { rotulo: 'Agradecimentos', rota: '/agradecimentos' },
      ],
    },
    {
      titulo: ehApresentacao ? 'Acesso e suporte' : 'Sua conta',
      links: [
        {
          rotulo: ehParceiro
            ? 'Cadastrar empresa'
            : ehApresentacao
              ? 'Acessar plataforma'
              : ehEmpresa
                ? 'Área da empresa'
                : 'Meu perfil',
          rota: ehParceiro
            ? '/empresa/cadastro'
            : ehApresentacao
              ? '/login'
              : ehEmpresa
                ? '/empresa/login'
                : '/perfil',
        },
        { rotulo: 'Suporte', rota: '/ajuda' },
        {
          rotulo: 'Perguntas frequentes',
          rota: ehApresentacao ? '#perguntas-frequentes' : '/ajuda/faq',
        },
      ],
    },
  ];

  return (
    <footer
      id='contato'
      className='scroll-mt-6 border-t border-[#e6edf2] bg-white text-[#526579]'
    >
      <Container classe='pt-10 pb-8 lg:pt-16'>
        <div className='grid gap-10 lg:gap-16 [@media(1024px<=width<1400px)]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] min-[1400px]:grid-cols-[360px_minmax(0,1fr)]'>
          <div>
            <span
              to='/'
              aria-label='Página inicial I Agora'
              className='inline-block rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--laranja-principal)'
            >
              <img
                src={logoMarca}
                alt='I Agora'
                width='126'
                height='46'
                className='h-[46px] w-[126px] rounded-xl object-cover'
              />
            </span>
            <p className='mt-4 max-w-[360px] text-base leading-[26px]'>
              Um guia para conquistar e cuidar da sua independência.
            </p>
          </div>

          <div className='grid min-w-0 gap-8 sm:grid-cols-3 sm:gap-6 xl:gap-12'>
            {grupos.map(grupo => (
              <div
                key={grupo.titulo}
                className='flex min-w-0 flex-col items-start gap-2'
              >
                <h2 className='font-corpo! text-[15px] leading-[22px] font-bold text-(--azul-titulo)'>
                  {grupo.titulo}
                </h2>
                {grupo.links.map(item =>
                  item.rota.includes('#') ? (
                    <a
                      key={item.rotulo}
                      href={item.rota}
                      className='text-sm leading-8 hover:text-(--azul-titulo) hover:underline'
                    >
                      {item.rotulo}
                    </a>
                  ) : (
                    <Link
                      key={item.rotulo}
                      to={item.rota}
                      className='text-sm leading-8 hover:text-(--azul-titulo) hover:underline'
                    >
                      {item.rotulo}
                    </Link>
                  )
                )}
              </div>
            ))}

            <div className='flex min-w-0 flex-col items-start gap-2'>
              <h2 className='font-corpo! text-[15px] leading-[22px] font-bold text-(--azul-titulo)'>
                Vamos conversar
              </h2>
              <ul className='grid gap-2'>
                {[
                  ['iagoracasa@gmail.com', 'mailto:iagoracasa@gmail.com'],
                  ['Instagram', 'https://www.instagram.com/iagora.casa/'],
                  ['GitHub', 'https://github.com/IAgoraApp'],
                  ['LinkedIn', 'https://www.linkedin.com/company/i-agora/?viewAsMember=true'],
                ].map(([rotulo, href]) => (
                  <li key={rotulo}>
                    <a
                      href={href}
                      target={href.startsWith('https://') ? '_blank' : undefined}
                      rel={
                        href.startsWith('https://')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className='text-sm leading-8 wrap-anywhere hover:text-(--azul-titulo) hover:underline'
                    >
                      {rotulo}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className='mt-12 border-t border-[#d8e1e8] pt-6'>
          <p className='text-sm leading-[22px]'>
            © I Agora · Todos os direitos reservados.
          </p>
        </div>
      </Container>
    </footer>
  );
}
