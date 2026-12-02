import { useState } from 'react';
import { EditorMvp } from '../../shared/ui/mvp';
import { DialogoCasa } from '../casa/components/casaUi';
import { useDadosServidor } from '../../app/dados/contextoServidor';
import { contaApi } from '../../app/dados/contaApi';
import { salvarImovelApi } from '../financas-B/planejamentoApi';
import { etapasImovel, salvarImovel } from './imovelDados';
import './encontrarCasa.css';

const detalhes = [
  { nome: 'titulo', rotulo: 'Título do anúncio' },
  { nome: 'localizacao', rotulo: 'Endereço ou localização' },
  { nome: 'valor_tipo', rotulo: 'Modalidade', opcoes: [['mensal', 'Aluguel'], ['total', 'Compra']], obrigatorio: true },
  { nome: 'valor', rotulo: 'Valor anunciado', tipo: 'number', passo: '0.01' },
  { nome: 'area', rotulo: 'Área em m²', tipo: 'number', passo: '0.01' },
  { nome: 'quartos', rotulo: 'Quartos', tipo: 'number' },
  { nome: 'condominio', rotulo: 'Condomínio mensal', tipo: 'number', passo: '0.01' },
  { nome: 'iptu', rotulo: 'IPTU mensal', tipo: 'number', passo: '0.01' },
  { nome: 'foto', rotulo: 'Link HTTPS da foto' },
  { nome: 'etapa', rotulo: 'Etapa', opcoes: Object.entries(etapasImovel) },
  { nome: 'visita', rotulo: 'Data e horário da visita', tipo: 'datetime-local' },
  { nome: 'caracteristicas', rotulo: 'Características importantes' },
  { nome: 'pros', rotulo: 'Prós' },
  { nome: 'contras', rotulo: 'Contras' },
  { nome: 'descricao', rotulo: 'Notas pessoais' },
];

export default function EditorImovel({ usuario, imovel = {}, aoSalvar, aoFechar, aoExcluir }) {
  const servidor = useDadosServidor();
  const [link, setLink] = useState(imovel.dados_anuncio?.link ?? '');
  const [previa, setPrevia] = useState(imovel.id ? {} : null);
  const [aviso, setAviso] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function obterPrevia(evento) {
    evento.preventDefault();
    if (carregando) return;
    setCarregando(true);
    setAviso('');
    try {
      if (link) {
        const url = new URL(link);
        if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Informe um link HTTPS válido.');
      }
      const dados = link && servidor
        ? await contaApi('/casas-desejadas/previa', { metodo: 'POST', dados: { link }, timeout: 15000 })
        : {};
      setAviso(dados.aviso || (link && !servidor ? 'A extração só está disponível com o servidor conectado.' : ''));
      setPrevia(dados);
    } catch (erro) {
      setAviso(erro.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <DialogoCasa titulo={imovel.id ? 'Editar imóvel' : 'Adicionar imóvel'}
      classe='imoveis-modal imoveis-modal-edicao' aoFechar={aoFechar}>
      <form className='grid gap-2 mb-4' onSubmit={obterPrevia}>
        <label htmlFor='link-imovel'>Link do anúncio</label>
        <input id='link-imovel' type='url' maxLength={2048} value={link}
          className='rounded-lg border border-(--borda-suave) px-3 py-2'
          onChange={evento => { setLink(evento.target.value); setPrevia(null); }} />
        <button className='mvp-primario justify-self-start' disabled={carregando}>
          {carregando ? 'Buscando…' : link ? 'Buscar dados do anúncio' : 'Preencher manualmente'}
        </button>
        {link && !previa && <button type='button' className='mvp-link justify-self-start' onClick={() => {
          setLink(''); setAviso(''); setPrevia({});
        }}>Preencher sem link</button>}
      </form>
      {aviso && <p role='status'>{aviso}</p>}
      {previa && <EditorMvp
        cabecalho={false}
        inicial={{ etapa: 'de-olho', ...imovel, ...imovel.dados_anuncio, ...previa }}
        campos={[
          ...detalhes.map(campo => ({ obrigatorio: false, ...campo })),
          { nome: 'confirmado', rotulo: 'Confirmação', renderizar: () => (
            <label><input type='checkbox' name='confirmado' value='sim' required /> Conferi os dados e confirmo que correspondem ao imóvel.</label>
          ) },
          { nome: 'compartilharGora', rotulo: 'Gora', obrigatorio: false, renderizar: () => (
            <label><input type='checkbox' name='compartilharGora' value='sim'
              defaultChecked={Boolean(imovel.dados_anuncio?.compartilharGora)} /> Permitir que a Gora use os dados confirmados deste imóvel nas comparações.</label>
          ) },
          { nome: 'contratoFechado', rotulo: 'AGORA VAI' , obrigatorio: false, renderizar: () => (
            <label><input type='checkbox' name='contratoFechado' value='sim'
              defaultChecked={Boolean(imovel.dados_anuncio?.contratoFechado)} /> Confirme apenas se já fechou o contrato de compra ou aluguel.</label>
          ) },
        ]}
        rotuloSalvar='Confirmar e salvar'
        onClose={aoFechar}
        onSave={async valores => {
          if (valores.confirmado !== 'sim') throw new Error('Confirme os dados antes de salvar.');
          if (valores.etapa === 'fechado' && valores.contratoFechado !== 'sim')
            throw new Error('Confirme que o contrato foi fechado para usar AGORA VAI.');
          const { titulo, descricao, valor, valor_tipo, confirmado, contratoFechado, compartilharGora } = valores;
          const camposAnuncio = ['foto', 'localizacao', 'area', 'quartos', 'condominio', 'iptu', 'caracteristicas', 'pros', 'contras', 'visita', 'etapa'];
          const importaveis = ['titulo', 'foto', 'localizacao', 'valor', 'area', 'quartos', 'condominio', 'iptu'];
          const extraidos = Object.fromEntries(importaveis.filter(campo => previa[campo] != null).map(campo => [campo, String(previa[campo]).slice(0, 2048)]));
          const origem = Object.keys(extraidos).length ? extraidos : (imovel.dados_anuncio?.link === link ? imovel.dados_anuncio?.extraidos ?? {} : {});
          const corrigidos = Object.keys(origem).filter(campo => String(valores[campo] ?? '') !== String(origem[campo]));
          const dadosAnuncio = {
            ...Object.fromEntries(camposAnuncio.map(campo => [campo, valores[campo]])),
            link: link || null, contratoFechado: contratoFechado === 'sim',
            compartilharGora: compartilharGora === 'sim', extraidos: origem, corrigidos,
          };
          const dados = { titulo: titulo || 'Imóvel salvo', descricao, valor, valor_tipo, tipo: imovel.tipo || 'outro',
            mobilia: imovel.mobilia, dados_anuncio: dadosAnuncio, confirmado: confirmado === 'sim' };
          const id = servidor ? await salvarImovelApi(imovel.id, dados) : salvarImovel(usuario, imovel.id, dados);
          await servidor?.atualizar();
          aoSalvar(id);
        }}
        acaoSecundaria={aoExcluir && <button type='button' className='mvp-link' onClick={aoExcluir}>Excluir imóvel</button>}
      />}
    </DialogoCasa>
  );
}
