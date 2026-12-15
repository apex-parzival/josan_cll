import './About.css'
import { site } from '../../content'
import Lines from '../Lines'

const ABOUT = site.home.about

export default function About() {
  function scrollTo(id) {
    const el = document.getElementById(id)
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' })
  }

  return (
    <section className="about" id="about" data-edit-scope="site:home.about site:business">
      <div className="container">
        <div className="about-grid">
          
          {/* Images Grid */}
          <div className="about-images reveal left">
            <div className="about-img-main">
              <img src={ABOUT.mainImage.image} alt={ABOUT.mainImage.alt} loading="lazy" />
            </div>
            <div className="about-img-grid">
              {ABOUT.gridImages.map((img, i) => (
                <img key={i} src={img.image} alt={img.alt} loading="lazy" />
              ))}
            </div>
            <div className="about-badge-float">
              <div className="float-badge">
                <span className="float-num">{ABOUT.badgeNumber}</span>
                <span className="float-text"><Lines text={ABOUT.badgeText} /></span>
              </div>
            </div>
          </div>

          {/* About Content */}
          <div className="about-content reveal right">
            <div className="section-label">{ABOUT.label}</div>
            <h2 className="section-title"><Lines text={ABOUT.title} /></h2>
            {ABOUT.paragraphs.map((p, i) => (
              <p key={i} className="about-description">{p}</p>
            ))}

            <div className="about-features">
              {ABOUT.features.map((f, i) => (
                <div key={i} className="feature-item">
                  <div className="feature-icon">{f.icon}</div>
                  <div className="feature-text">
                    <strong>{f.title}</strong>
                    <span>{f.text}</span>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="btn btn-primary" onClick={() => scrollTo('contact')}>
              <span>{ABOUT.button}</span>
            </button>
          </div>

        </div>
      </div>
    </section>
  )
}
