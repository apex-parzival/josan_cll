import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Services.css'
import { site } from '../../content'
import Lines from '../Lines'

const SERVICES = site.home.services
const SERVICE_ITEMS = SERVICES.cards

export default function Services() {
  const navigate = useNavigate()
  const [showAll, setShowAll] = useState(false)

  function handleCardClick(pageId) {
    if (pageId) {
      navigate('/services/' + pageId)
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else {
      const el = document.getElementById('contact')
      if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' })
    }
  }

  const visibleItems = showAll ? SERVICE_ITEMS : SERVICE_ITEMS.slice(0, Number(SERVICES.initiallyShown) || 8)

  return (
    <section className="services" id="services" data-edit-scope="site:home.services">
      <div className="container">
        
        <div className="section-header reveal up">
          <div className="section-label">{SERVICES.label}</div>
          <h2 className="section-title"><Lines text={SERVICES.title} /></h2>
          <p className="section-subtitle">{SERVICES.subtitle}</p>
        </div>

        <div className="services-grid">
          {visibleItems.map((s, idx) => (
            <div key={idx} className={`service-card reveal up d${(idx % 3) + 1}`}>
              <div className="service-card-img-badge">
                <img src={s.image} alt={s.title} className="service-thumb-img" loading="lazy" />
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <a href={`/services/${s.service}`} className="service-btn" onClick={e => { e.preventDefault(); handleCardClick(s.service) }}>
                Learn More<span className="sr-only"> about {s.title}</span> →
              </a>
            </div>
          ))}
        </div>

        <div className="services-more reveal up">
          <p>{SERVICES.moreText}</p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '20px', flexWrap: 'wrap' }}>
            {!showAll ? (
              <button className="btn btn-primary" onClick={() => setShowAll(true)}>
                <span>Show All Services</span>
              </button>
            ) : (
              <button className="btn btn-outline dark" onClick={() => setShowAll(false)}>
                Show Less
              </button>
            )}
            <button className="btn btn-outline dark" onClick={() => {
              const el = document.getElementById('contact')
              if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' })
            }}>
              Get a Quote
            </button>
          </div>
        </div>

      </div>
    </section>
  )
}
