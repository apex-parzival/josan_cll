import './WhyUs.css'
import { site } from '../../content'
import Lines from '../Lines'

const WHY = site.home.whyUs

export default function WhyUs() {
  return (
    <section className="why-us" id="why" data-edit-scope="site:home.whyUs">
      <div className="why-bg" />
      <div className="container">
        
        <div className="section-header reveal up">
          <div className="section-label">{WHY.label}</div>
          <h2 className="section-title light"><Lines text={WHY.title} /></h2>
        </div>

        <div className="why-grid">
          {WHY.cards.map((card, idx) => (
            <div key={idx} className={`why-card reveal up d${(idx % 3) + 1}`}>
              <div className="why-icon-wrap">
                <span className="why-icon" role="img" aria-label={card.title}>{card.icon}</span>
              </div>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
