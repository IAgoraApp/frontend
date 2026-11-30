import { Link } from 'react-router-dom';
import { Container, Titulo } from '../../shared/ui';
import Rodape from '../../shared/footer';
import { membrosEquipe } from './content';

const ferramentas = [
  ['React e React Router', 'Frontend', 'Interface e navegação', 'Landing page, onboarding e áreas autenticadas'],
  ['JavaScript e Vite', 'Frontend', 'Código da interface e geração do build', 'Aplicação web e ambiente de desenvolvimento'],
  ['Tailwind CSS e Lucide', 'Interface', 'Estilos e ícones', 'Formulários, menus e componentes compartilhados'],
  ['Axios', 'Integração', 'Cliente HTTP com controle de sessão', 'Comunicação do frontend com a API'],
  ['Java e Spring Boot', 'Backend', 'API REST, validação e regras de negócio', 'Autenticação, Rotina, Finanças, Cozinha e Marketplace'],
  ['Spring Security e JWT', 'Backend', 'Autenticação e autorização', 'Sessões e acesso às rotas protegidas'],
  ['MySQL e Spring Data JPA', 'Banco de dados', 'Persistência e consultas', 'Contas, perfis, receitas e registros da plataforma'],
  ['Google Gemini', 'Inteligência artificial', 'Conversas e propostas contextualizadas', 'Assistente do I Agora'],
  ['Google Identity Services e SMTP', 'Integração', 'Login com Google e envio de e-mail', 'Entrada, confirmação de cadastro e recuperação de senha'],
  ['Docker e GitHub Actions', 'Infraestrutura', 'Empacotamento e automação de publicação', 'Pipeline do backend'],
  ['Maven, ESLint e Playwright', 'Desenvolvimento', 'Build, análise de código e teste no navegador', 'Verificação de backend e frontend'],
];

export function Ferramentas() {
  return (
    <>
      <main className='fundo-ondas py-10 text-(--azul-titulo) sm:py-16'>
        <Container>
          <Titulo como='h1' classe='mb-4 text-3xl font-extrabold sm:text-4xl'>Ferramentas e tecnologias</Titulo>
          <p className='max-w-2xl text-(--texto-apoio)'>Conheça as tecnologias usadas para construir e manter o I Agora.</p>
          <div className='mt-6 overflow-x-auto rounded-xl border border-(--borda-suave) bg-white focus-visible:outline-2 focus-visible:outline-offset-2'
            role='region' aria-label='Tabela de ferramentas e tecnologias' tabIndex={0}>
            <table className='w-full min-w-[620px] border-collapse text-left text-sm'>
              <thead className='bg-(--azul-fundo)'>
                <tr>
                  {['Tecnologia', 'Categoria', 'Finalidade', 'Onde é usada'].map(cabecalho => (
                    <th key={cabecalho} scope='col' className='p-3 sm:p-4'>{cabecalho}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ferramentas.map(([tecnologia, categoria, finalidade, uso]) => (
                  <tr className='border-t border-(--borda-suave)' key={tecnologia}>
                    <th scope='row' className='p-3 align-top font-bold sm:p-4'>{tecnologia}</th>
                    <td className='p-3 align-top sm:p-4'>{categoria}</td>
                    <td className='p-3 align-top sm:p-4'>{finalidade}</td>
                    <td className='p-3 align-top sm:p-4'>{uso}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </main>
      <Rodape />
    </>
  );
}

export function Agradecimentos() {
  return (
    <>
      <main className='fundo-ondas py-10 text-(--azul-titulo) sm:py-16'>
        <Container>
          <Titulo como='h1' classe='text-3xl font-extrabold sm:text-4xl'>Agradecimentos</Titulo>
          <p className='mt-4 max-w-2xl leading-relaxed text-(--texto-apoio)'>
            Agradecemos à equipe que desenvolveu o I Agora e a quem experimenta a plataforma e compartilha sugestões.
            Esse retorno ajuda a melhorar as ferramentas para quem está se preparando para morar sozinho ou já cuida da própria casa.
          </p>
          <section className='mt-8 max-w-3xl border-t border-(--borda-suave) pt-6' aria-labelledby='equipe-agradecimentos'>
            <h2 id='equipe-agradecimentos' className='text-xl font-extrabold'>Equipe do I Agora</h2>
            <ul className='mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2'>
              {membrosEquipe.map(membro => <li key={membro.id}>{membro.nome}</li>)}
            </ul>
            <Link className='mt-5 inline-flex min-h-11 items-center font-bold text-[#9d2c08] underline' to='/sobre-nos'>
              Conheça a equipe
            </Link>
          </section>
        </Container>
      </main>
      <Rodape />
    </>
  );
}
