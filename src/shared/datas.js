const fusoIAgora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function hojeEmSaoPaulo(agora = new Date()) {
  const partes = Object.fromEntries(
    fusoIAgora.formatToParts(agora).map(({ type, value }) => [type, value])
  );
  return [partes.year, partes.month, partes.day].join('-');
}

export function normalizarData(entrada) {
  const texto = entrada?.trim() ?? '';
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  const separada = /^(\d{2})([./-])(\d{2})\2(\d{4})$/.exec(texto);
  const compacta = /^(\d{2})(\d{2})(\d{4})$/.exec(texto);
  const partes = iso ? iso.slice(1) : separada
    ? [separada[4], separada[3], separada[1]]
    : compacta ? compacta.slice(1).reverse() : null;
  if (!partes) return null;

  const [ano, mes, dia] = partes.map(Number);
  const bissexto = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0);
  const dias = [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return ano >= 1 && mes >= 1 && mes <= 12 && dia >= 1 && dia <= dias[mes - 1]
    ? partes.join('-') : null;
}

export function dataParaCampo(iso) {
  return normalizarData(iso)?.split('-').reverse().join('/') ?? '';
}
