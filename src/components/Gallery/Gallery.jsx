import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import './Gallery.css'
import { site } from '../../content'
import Lines from '../Lines'

const GALLERY = site.home.gallery

export default function Gallery() {
  const navigate = useNavigate()
  const [activeImg, setActiveImg] = useState(null)

  // Listen to Escape key to close lightbox
  useEffect(() => {
    if (!activeImg) return
    function handleEsc(e) {
      if (e.key === 'Escape') setActiveImg(null)
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [activeImg])

  return (
    <section className="gallery" id="gallery" data-edit-scope="site:home.gallery">
      <div className="container">
        
        <div className="section-header reveal up">
          <div className="section-label">{GALLERY.label}</div>
          <h2 className="section-title"><Lines text={GALLERY.title} /></h2>
        </div>

        <div className="gallery-grid reveal up">
          {GALLERY.items.map((item, idx) => (
            <div
              key={idx}
              className={`gallery-item gallery-item--${item.size}`}
              onClick={() => setActiveImg(item.image)}
            >
              <img src={item.image} alt={item.title} loading="lazy" />
              <div className="gallery-overlay">
                <span>{item.title}</span>
              </div>
            </div>
          ))}
        </div>

        {/* View Full Gallery CTA */}
        <div className="gallery-cta reveal up" style={{ textAlign: 'center', marginTop: '40px' }}>
          <p style={{ color: 'var(--gray-5)', marginBottom: '16px', fontSize: '0.95rem' }}>
            {GALLERY.ctaText}
          </p>
          <a
            href="/gallery"
            className="btn btn-primary"
            onClick={e => { e.preventDefault(); navigate('/gallery'); window.scrollTo({ top: 0, behavior: 'instant' }) }}
          >
            <span>{GALLERY.ctaButton}</span>
          </a>
        </div>

      </div>

      {/* Lightbox Modal */}
      {activeImg && (
        <div className="lightbox-modal" onClick={() => setActiveImg(null)}>
          <div className="lightbox-content">
            <img src={activeImg} alt="Enlarged gallery project" />
            <button className="lightbox-close" onClick={() => setActiveImg(null)}>✕</button>
          </div>
        </div>
      )}
    </section>
  )
}
