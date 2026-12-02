const formatoTelefone = /^(?:\+55\s*)?(?:\([0-9]{2}\)|[0-9]{2})\s*[0-9]{4,5}[- ]?[0-9]{4}$/;
const telefoneNacional = /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])([2-5][0-9]{7}|9[0-9]{8})$/;

export function validarTelefoneComercial(entrada) {
  const valor = String(entrada ?? '').trim();
  let telefone = valor.replace(/[^0-9]/g, '');
  if (valor.startsWith('+55')) telefone = telefone.slice(2);
  const partes = telefoneNacional.exec(telefone);
  if (!formatoTelefone.test(valor) || !partes || /^([0-9])\1+$/.test(partes[2]))
    throw new Error('Informe um telefone comercial válido com DDD.');
  return telefone;
}
