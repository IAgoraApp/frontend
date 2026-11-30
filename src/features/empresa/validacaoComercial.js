const formatoCnpj = /^(?:[0-9A-Z]{12}[0-9]{2}|[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/[0-9A-Z]{4}-[0-9]{2})$/;
const formatoTelefone = /^(?:\+55\s*)?(?:\([0-9]{2}\)|[0-9]{2})\s*[0-9]{4,5}[- ]?[0-9]{4}$/;
const telefoneNacional = /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])([2-5][0-9]{7}|9[0-9]{8})$/;

function digitoCnpj(base) {
  const soma = [...base].reduce(
    (total, caractere, indice) =>
      total + (caractere.charCodeAt(0) - 48) * (2 + (base.length - 1 - indice) % 8),
    0
  );
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}

export function validarCnpj(entrada) {
  const valor = String(entrada ?? '').trim().toUpperCase();
  const cnpj = valor.replace(/[./-]/g, '');
  if (!formatoCnpj.test(valor) || /^([0-9])\1{13}$/.test(cnpj)
    || digitoCnpj(cnpj.slice(0, 12)) !== Number(cnpj[12])
    || digitoCnpj(cnpj.slice(0, 13)) !== Number(cnpj[13]))
    throw new Error('Informe um CNPJ válido.');
  return cnpj;
}

export function validarTelefoneComercial(entrada) {
  const valor = String(entrada ?? '').trim();
  let telefone = valor.replace(/[^0-9]/g, '');
  if (valor.startsWith('+55')) telefone = telefone.slice(2);
  const partes = telefoneNacional.exec(telefone);
  if (!formatoTelefone.test(valor) || !partes || /^([0-9])\1+$/.test(partes[2]))
    throw new Error('Informe um telefone comercial válido com DDD.');
  return telefone;
}
