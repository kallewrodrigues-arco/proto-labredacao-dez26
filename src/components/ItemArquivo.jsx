import { Ico } from './Icons.jsx'
import arquivo from '../assets/icons/arquivo.svg'
import lixeira from '../assets/icons/lixeira.svg'

// Enviar cartões RI-705: item da lista — ícone verde ou vermelho, nome (uma linha), mensagem e lixeira (44×44)
export default function ItemArquivo({ item, onRemover }) {
  return (
    <li className={`env-item env-item--${item.valido ? 'ok' : 'erro'}`}>
      <span className="env-item__icone"><Ico src={arquivo} size={20} /></span>
      <div className="env-item__texto">
        <span className="env-item__nome" title={item.nome}>{item.nome}</span>
        <span className="env-item__msg">{item.mensagem}</span>
      </div>
      <button type="button" className="env-item__lixeira" onClick={onRemover} aria-label={`Remover ${item.nome}`}>
        <Ico src={lixeira} size={20} />
      </button>
    </li>
  )
}
