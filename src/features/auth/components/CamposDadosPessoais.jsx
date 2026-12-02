import { useId, useRef, useState } from 'react';
import { hojeEmSaoPaulo } from '../../../shared/datas';

const digitosCpf = valor => valor.replace(/\D/g, '');

function formatarCpf(digitos) {
  return digitos.replace(/^(\d{3})(\d{3})?(\d{3})?(\d*)$/, (_, primeiro, segundo, terceiro, final) =>
    primeiro + '.' + (segundo ? segundo + '.' : '') + (terceiro ? terceiro + '-' : '') + final
  );
}

function validarCpf(cpf) {
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  return [9, 10].every(tamanho => {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(cpf[i]) * (tamanho + 1 - i);
    return (soma * 10) % 11 % 10 === Number(cpf[tamanho]);
  });
}

export default function CamposDadosPessoais({ nome = '' }) {
  const dicaCpf = useId();
  const mascaraAnterior = useRef('');
  const [cpf, setCpf] = useState('');
  const [saiuDoCampo, setSaiuDoCampo] = useState(false);
  const erroCpf = cpf.length === 11
    ? (validarCpf(cpf) ? '' : 'CPF inválido. Confira os dígitos.')
    : (saiuDoCampo && cpf.length > 0 ? 'Informe os 11 dígitos do CPF.' : '');

  function atualizarCpf(evento) {
    const campo = evento.currentTarget;
    const cursor = campo.selectionStart ?? campo.value.length;
    let antesDoCursor = digitosCpf(campo.value.slice(0, cursor)).length;
    let digitos = digitosCpf(campo.value);
    if (digitos.length > 11) {
      digitos = digitosCpf(mascaraAnterior.current);
      antesDoCursor = Math.min(digitos.length, Math.max(0, antesDoCursor - 1));
    }
    if (evento.nativeEvent.inputType === 'deleteContentBackward' &&
        digitos === digitosCpf(mascaraAnterior.current) && antesDoCursor > 0) {
      digitos = digitos.slice(0, antesDoCursor - 1) + digitos.slice(antesDoCursor);
      antesDoCursor--;
    }
    const formatado = formatarCpf(digitos);
    campo.value = formatado;
    mascaraAnterior.current = formatado;
    let posicao = 0;
    while (posicao < formatado.length && antesDoCursor > 0) {
      if (/\d/.test(formatado[posicao])) antesDoCursor--;
      posicao++;
    }
    while (posicao < formatado.length && /[.-]/.test(formatado[posicao])) posicao++;
    campo.setSelectionRange(posicao, posicao);
    campo.setCustomValidity(digitos && !validarCpf(digitos)
      ? (digitos.length === 11 ? 'CPF inválido. Confira os dígitos.' : 'Informe os 11 dígitos do CPF.')
      : '');
    setCpf(digitos);
  }

  return (
    <>
      <label>
        Nome completo
        <input name='nomeCompleto' autoComplete='name' defaultValue={nome} maxLength={150} required />
      </label>
      <label>
        <span id={dicaCpf + '-rotulo'}>CPF</span>
        <input name='cpf' inputMode='numeric' autoComplete='off' placeholder='000.000.000-00'
          aria-labelledby={dicaCpf + '-rotulo'} aria-describedby={dicaCpf}
          aria-invalid={erroCpf ? true : undefined}
          onChange={atualizarCpf} onBlur={() => setSaiuDoCampo(true)} required />
        <small id={dicaCpf} aria-live='polite'>
          {erroCpf || (cpf.length === 11 ? 'CPF válido.' : 'Digite ou cole os 11 dígitos.')}
        </small>
      </label>
      <label>
        Data de nascimento
        <input name='dataNascimento' type='date' max={hojeEmSaoPaulo()} autoComplete='bday' required />
      </label>
    </>
  );
}
