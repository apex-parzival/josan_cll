import './CtaBanner.css'
import { site, business, telHref } from '../../content'

const CTA = site.home.ctaBanner

export default function CtaBanner() {
  function scrollTo(id) {
    const el = document.getElementById(id)
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' })
  }

  return (
    <section className="cta-banner" id="ctaBanner" data-edit-scope="site:home.ctaBanner site:business">
      <div className="cta-bg">
        <img src={CTA.backgroundImage.image} alt={CTA.backgroundImage.alt} loading="lazy" />
        <div className="cta-overlay" />
      </div>
      <div className="container">
        <div className="cta-content reveal up">
          <h2>{CTA.title}</h2>
          <p>{CTA.text}</p>
          <div className="cta-actions">
            <a href={telHref(business.phones[0]?.number || '')} className="btn btn-primary btn-lg">
              <span>{CTA.callButton}</span>
            </a>
            <button className="btn btn-outline light btn-lg" onClick={() => scrollTo('contact')}>
              {CTA.quoteButton}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
