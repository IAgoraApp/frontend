import { CalendarDays } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { dataParaCampo, normalizarData } from '../datas';
import './entradaData.css';

export function EntradaData({
  id, name, value, defaultValue, onChange, onBlur, disabled, readOnly,
  required, min, max, className, placeholder = 'DD/MM/AAAA', ...propriedades
}) {
  const [interno, setInterno] = useState(defaultValue ?? '');
  const [edicao, setEdicao] = useState(null);
  const [tocada, setTocada] = useState(false);
  const [calendarioVisivel, setCalendarioVisivel] = useState(false);
  const texto = useRef(null);
  const calendario = useRef(null);
  const idErro = useId();
  const valor = value ?? interno;
  const exibido = edicao?.valor === valor ? edicao.texto : dataParaCampo(valor) || valor;
  const iso = normalizarData(exibido);
  const erro = !exibido.trim() ? '' : !iso ? 'Informe uma data válida.'
    : min && iso < min ? 'Informe uma data a partir de ' + dataParaCampo(min) + '.'
    : max && iso > max ? 'Informe uma data até ' + dataParaCampo(max) + '.' : '';

  useEffect(() => {
    texto.current.setCustomValidity(erro);
  }, [erro]);

  function atualizar(entrada) {
    const normalizada = normalizarData(entrada) ?? entrada.trim();
    setEdicao({ texto: entrada, valor: normalizada });
    if (value == null) setInterno(normalizada);
    const campo = { id, name, value: normalizada };
    onChange?.({ target: campo, currentTarget: campo });
  }

  function abrirCalendario() {
    try {
      calendario.current.showPicker();
    } catch {
      setCalendarioVisivel(true);
      requestAnimationFrame(() => calendario.current?.focus());
    }
  }

  return (
    <span className='entrada-data'>
      <input
        {...propriedades}
        ref={texto}
        id={id}
        type='text'
        className={className}
        autoComplete='off'
        inputMode='numeric'
        placeholder={placeholder}
        maxLength={10}
        value={exibido}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={propriedades['aria-invalid'] || Boolean(tocada && erro) || undefined}
        aria-describedby={[propriedades['aria-describedby'], tocada && erro ? idErro : null].filter(Boolean).join(' ') || undefined}
        onChange={evento => atualizar(evento.target.value)}
        onBlur={evento => {
          setTocada(true);
          if (iso && !erro) setEdicao(null);
          onBlur?.(evento);
        }}
      />
      <input type='hidden' name={name} value={iso ?? ''} disabled={disabled} />
      <button
        className='entrada-data-botao'
        type='button'
        aria-label='Abrir calendário'
        disabled={disabled || readOnly}
        onClick={abrirCalendario}
      >
        <CalendarDays aria-hidden='true' size={18} />
      </button>
      <input
        ref={calendario}
        className='entrada-data-nativa'
        data-visivel={calendarioVisivel}
        type='date'
        min={min}
        max={max}
        value={iso ?? ''}
        aria-hidden={calendarioVisivel ? undefined : true}
        aria-label='Escolher data no calendário'
        tabIndex={calendarioVisivel ? 0 : -1}
        disabled={disabled || readOnly}
        onChange={evento => {
          const escolhida = evento.target.value;
          atualizar(dataParaCampo(escolhida));
          setTocada(true);
          setCalendarioVisivel(false);
        }}
      />
      {tocada && erro && <span id={idErro} role='alert' className='entrada-data-erro'>{erro}</span>}
    </span>
  );
}
