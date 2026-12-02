import axios from 'axios';
import { encerrarSessao, lerSessao, registrarRevogacao, salvarSessao } from './sessao';

export { encerrarSessao, lerSessao, salvarSessao } from './sessao';

const baseURL = (
  import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL || '/api'
).replace(/\/+$/, '');

export const urlMidiaApi = caminho => baseURL + caminho;

const api = axios.create({
  baseURL,
  timeout: 12000,
  allowAbsoluteUrls: false,
  headers: { Accept: 'application/json' },
});

const renovacaoApi = axios.create({ baseURL, timeout: 12000 });
registrarRevogacao(renovacao => {
  void renovacaoApi.post('/user/revogar-sessao', { renovacao }).catch(() => {});
});

let renovacaoAtual;
function renovarSessao(sessao) {
  if (renovacaoAtual?.segredo === sessao.renovacao) return renovacaoAtual.promessa;
  const segredo = sessao.renovacao;
  const promessa = renovacaoApi.post('/user/renovar-sessao', { renovacao: segredo })
    .then(({ data }) => {
      if (lerSessao()?.renovacao !== segredo) throw new Error('Sessão alterada.');
      salvarSessao({ ...sessao, ...data });
      return data.token;
    })
    .finally(() => { if (renovacaoAtual?.segredo === segredo) renovacaoAtual = undefined; });
  renovacaoAtual = { segredo, promessa };
  return promessa;
}

api.interceptors.request.use(config => {
  if (config.autenticado !== false) {
    const sessao = lerSessao();
    config.contaId ??= sessao?.id;
    const token = (config.contaId === sessao?.id ? sessao?.token : null) ?? config.token;
    if (token) config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

api.interceptors.response.use(
  resposta => resposta,
  async falha => {
    if (axios.isCancel(falha)) return Promise.reject(falha);
    const status = falha.response?.status;
    const corpo = falha.response?.data;
    const cabecalho = falha.config?.headers?.get('Authorization');
    const sessao = lerSessao();
    const config = falha.config;
    if (status === 401 && cabecalho && sessao && config?.contaId === sessao.id) {
      if (!config.renovou && !config.signal?.aborted && sessao.renovacao) {
        try {
          config.renovou = true;
          config.token = cabecalho === `Bearer ${sessao.token}`
            ? await renovarSessao(sessao) : sessao.token;
          return api.request(config);
        } catch (erro) {
          if (erro.response?.status !== 401) throw erro;
          if (lerSessao()?.renovacao === sessao.renovacao) encerrarSessao(false);
        }
      } else if (cabecalho === `Bearer ${sessao.token}` && !config.signal?.aborted) {
        encerrarSessao(false);
      }
    }
    const mensagem =
      corpo?.erro ||
      corpo?.mensagem ||
      corpo?.message ||
      (!status
        ? 'Não foi possível conectar ao servidor. Tente novamente.'
        : status >= 500
          ? 'O servidor está indisponível. Tente novamente.'
          : 'Não foi possível concluir esta operação.');
    return Promise.reject(
      Object.assign(new Error(mensagem, { cause: falha }), { status, codigo: corpo?.codigo })
    );
  }
);

const rotasPublicas = new Set([
  '/planos-assinatura',
  '/avatares',
  '/user/login',
  '/demo/login',
  '/user/login/google',
  '/user/register',
  '/user/verify-email',
  '/user/resend-verification',
  '/user/forgot-password',
  '/user/reset-password',
]);

export async function contaApi(
  caminho,
  { metodo = 'GET', dados, token, signal, params, responseType, timeout } = {}
) {
  const resposta = await api.request({
    url: caminho,
    method: metodo,
    data: dados,
    token,
    signal,
    params,
    responseType,
    timeout,
    autenticado: !rotasPublicas.has(caminho),
  });
  return resposta.status === 204 ? null : resposta.data;
}
