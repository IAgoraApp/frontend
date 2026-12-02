import { rotaPainelMoradia } from '../../app/dados/perfilNavegacao';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  lerEstadoPlataforma,
  salvarEstadoPlataforma,
} from '../../app/estado/estadoPlataforma';
import { acessoLocal } from '../../app/dados/acessoLocal';
import { contaApi, lerSessao, salvarSessao } from '../../app/dados/contaApi';
import {
  definirUsuarioMvpAtivo,
  lerUsuarioMvpAtivo,
} from '../../app/dados/perfilNavegacao';
import { salvarMomentoPerfil } from '../perfil/perfilDados';
import { EtapaCadastro } from '../auth/components/EtapaCadastro';
import CamposDadosPessoais from '../auth/components/CamposDadosPessoais';
import { lerDadosPessoais } from '../auth/content';
import { opcoesMomento } from './content';

export function Integracao({ cadastro = false }) {
  const navegar = useNavigate();
  const { state } = useLocation();
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');
  const [perfilCadastro, setPerfilCadastro] = useState(null);
  const [tentar, setTentar] = useState(0);
  const dadosPessoais = useRef(null);
  const conta = acessoLocal ? null : lerSessao();
  const sessao = conta?.tipo === 1 ? conta : null;
  useEffect(() => {
    if (!cadastro || !sessao?.cadastroPendente) return;
    const controller = new AbortController();
    contaApi('/perfis/user/' + sessao.id, { signal: controller.signal })
      .then(setPerfilCadastro)
      .catch(falha => {
        if (!controller.signal.aborted) setErro(falha.message);
      });
    return () => controller.abort();
  }, [cadastro, sessao, tentar]);

  if (!acessoLocal && sessao?.tipo !== 1)
    return <Navigate to='/login' replace />;

  if (cadastro && sessao && !sessao.cadastroPendente)
    return <Navigate to={rotaPainelMoradia(sessao.momentoMoradia)} replace />;

  async function escolherMomento(opcao) {
    if (salvando) return;
    const formulario = dadosPessoais.current;
    if (formulario && !formulario.reportValidity()) return;
    setSalvando(true);
    setErro('');
    try {
      const tipo = opcao.id === 'living-alone' ? 1 : 2;
      if (acessoLocal && !cadastro) {
        const usuario = lerUsuarioMvpAtivo() ?? state?.usuarioMvp;
        if (usuario) {
          salvarMomentoPerfil(usuario, tipo);
          definirUsuarioMvpAtivo(usuario);
        }
      }
      if (sessao) {
        const perfil = await contaApi(`/perfis/user/${sessao.id}`, {
          token: sessao.token,
        });
        if (formulario && !perfil.dadosPessoaisCompletos) {
          await contaApi('/perfis/' + perfil.id + '/dados-pessoais', {
            metodo: 'PATCH',
            dados: lerDadosPessoais(new FormData(formulario)),
          });
        }
        await contaApi(`/perfis/${perfil.id}`, {
          metodo: 'PATCH',
          token: sessao.token,
          dados: { tipo },
        });
      }
      if (acessoLocal) try {
        localStorage.setItem('iagora:situacao-moradia', opcao.id);
      } catch {
        // A escolha também é guardada no perfil da plataforma.
      }
      const estado = acessoLocal && lerEstadoPlataforma();
      if (estado) salvarEstadoPlataforma({
        ...estado,
        perfil: {
          ...estado.perfil,
          momento: opcao.momento,
          momentoRotulo: opcao.momentoRotulo,
        },
      });
      if (sessao)
        salvarSessao({
          ...sessao,
          momentoMoradia: tipo,
          cadastroPendente: false,
        });
      navegar(opcao.rotaDestino, { replace: cadastro });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <EtapaCadastro
      sessao={sessao}
      ocupado={salvando}
      permiteCancelar={cadastro}
    >
      <div className='onboarding-onda' aria-hidden='true' />
      <section
        className='etapa-cadastro-conteudo'
        aria-labelledby='titulo-moradia'
      >
        <h1 id='titulo-moradia'>Em que momento você está?</h1>
        <p>Escolha o que melhor descreve sua relação com a casa hoje.</p>
        {erro && <p role='alert'>{erro}</p>}
        {cadastro && sessao && !perfilCadastro && (
          erro ? <button type='button' className='acesso-link' onClick={() => {
            setErro('');
            setTentar(atual => atual + 1);
          }}>Tentar novamente</button> : <p role='status'>Carregando seu perfil.</p>
        )}
        {perfilCadastro && !perfilCadastro.dadosPessoaisCompletos && (
          <form ref={dadosPessoais} className='acesso-campos'
            aria-label='Complete seus dados pessoais' onSubmit={evento => evento.preventDefault()}>
            <CamposDadosPessoais />
          </form>
        )}
        <section
          className='etapa-cadastro-momentos'
          aria-label='Escolha o seu momento de vida'
        >
          {opcoesMomento.map(opcao => (
            <button
              key={opcao.id}
              type='button'
              disabled={salvando || Boolean(cadastro && sessao && !perfilCadastro)}
              onClick={() => escolherMomento(opcao)}
            >
              <img src={opcao.imagem} alt='' />
              <div>
                <h2>{opcao.titulo}</h2>
                <p>{opcao.descricao}</p>
              </div>
            </button>
          ))}
        </section>
      </section>
    </EtapaCadastro>
  );
}
