import { hojeEmSaoPaulo } from '../../../shared/datas';

export default function CamposDadosPessoais({ nome = '' }) {
  return (
    <>
      <label>
        Nome completo
        <input name='nomeCompleto' autoComplete='name' defaultValue={nome} maxLength={150} required />
      </label>
      <label>
        CPF
        <input name='cpf' inputMode='numeric' autoComplete='off' maxLength={14}
          pattern='[0-9]{11}|[0-9]{3}[.][0-9]{3}[.][0-9]{3}-[0-9]{2}'
          title='Use 11 dígitos, com ou sem pontuação.' required />
      </label>
      <label>
        Data de nascimento
        <input name='dataNascimento' type='date' max={hojeEmSaoPaulo()} autoComplete='bday' required />
      </label>
    </>
  );
}
