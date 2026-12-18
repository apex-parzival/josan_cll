import { useNavigate } from 'react-router-dom'
import './Marquee.css'
import { site } from '../../content'

export default function Marquee() {
  const navigate = useNavigate()
  const ITEMS = site.home.marquee.map(m => ({ text: m.text, id: m.service }))
  const doubled = [...ITEMS, ...ITEMS, ...ITEMS]

  function handleClick(id) {
    if (id) {
      navigate(`/services/${id}`)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }

  return (
    <div className="marquee-strip" aria-label="Services Ticker" data-edit-scope="site:home.marquee">
      <div className="marquee-track">
        {doubled.map((item, i) => (
          <a key={i} href={`/services/${item.id}`} onClick={e => { e.preventDefault(); handleClick(item.id) }} className="marquee-item" tabIndex={i < ITEMS.length ? 0 : -1} aria-hidden={i >= ITEMS.length ? 'true' : undefined}>
            {item.text}
          </a>
        ))}
      </div>
    </div>
  )
}
