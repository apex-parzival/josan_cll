import './Vision.css'
import { site } from '../../content'
import Lines from '../Lines'

const VISION = site.home.vision

export default function Vision() {
  function scrollTo(id) {
    const el = document.getElementById(id)
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' })
  }

  return (
    <section className="vision" id="vision" data-edit-scope="site:home.vision">
      <div className="vision-bg">
        <img src={VISION.backgroundImage.image} alt={VISION.backgroundImage.alt} loading="lazy" />
        <div className="vision-overlay" />
      </div>
      <div className="container">
        <div className="vision-grid">
          
          <div className="vision-content reveal up">
            <div className="section-label light">{VISION.label}</div>
            <h2 className="section-title light"><Lines text={VISION.title} /></h2>
            <p className="vision-text">{VISION.text}</p>
            <button className="btn btn-primary" onClick={() => scrollTo('services')}>
              <span>{VISION.button}</span>
            </button>
          </div>

          <div className="vision-img-block reveal right">
            <img src={VISION.sideImage.image} alt={VISION.sideImage.alt} loading="lazy" />
          </div>

        </div>
      </div>
    </section>
  )
}
