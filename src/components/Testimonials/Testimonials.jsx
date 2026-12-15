import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Testimonials.css'
import { site } from '../../content'
import { WRITTEN_REVIEWS } from '../../seo/reviews'
import Lines from '../Lines'

const T = site.home.testimonials
const VIDEO_TESTIMONIALS = T.videos
// Written reviews are shared with the /reviews page (src/content/reviews.json)
const WRITTEN_TESTIMONIALS = WRITTEN_REVIEWS

export default function Testimonials() {
  const navigate = useNavigate()
  const videoTrackRef = useRef(null)

  function scrollVideoCarousel(direction) {
    if (!videoTrackRef.current) return
    const amount = direction === 'left' ? -390 : 390
    videoTrackRef.current.scrollBy({ left: amount, behavior: 'smooth' })
  }

  return (
    <section className="testimonials" id="testimonials" data-edit-scope="site:home.testimonials reviews">
      <div className="container">

        <div className="section-header reveal up visible">
          <div className="section-label">{T.label}</div>
          <h2 className="section-title"><Lines text={T.title} /></h2>
          <p className="section-subtitle">{T.subtitle}</p>
        </div>

        {/* Video Testimonials Section */}
        <div className="testimonials-video-section" style={{ marginBottom: '56px' }}>
          <div className="testimonials-sub-header">
            <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.5rem', color: 'var(--dark-2)', margin: 0 }}>
              {T.videosHeading}
            </h3>
            <div className="carousel-arrows" style={{ display: 'flex', gap: '8px' }}>
              <button className="carousel-arrow" onClick={() => scrollVideoCarousel('left')} aria-label="Previous Video">←</button>
              <button className="carousel-arrow" onClick={() => scrollVideoCarousel('right')} aria-label="Next Video">→</button>
            </div>
          </div>

          <div className="testimonials-video-track" ref={videoTrackRef} style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '16px', scrollSnapType: 'x mandatory' }}>
            {VIDEO_TESTIMONIALS.map((v, i) => (
              <div key={i} className="testimonial-video-card" style={{ flex: '0 0 340px', background: '#fff', borderRadius: '16px', border: '1px solid var(--gray-2)', overflow: 'hidden', boxShadow: 'var(--sh-sm)', scrollSnapAlign: 'start' }}>
                <div style={{ position: 'relative', width: '100%', height: '220px', background: '#000' }}>
                  <video
                    src={v.video}
                    controls
                    playsInline
                    preload="metadata"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ background: '#e6f4e6', color: 'var(--g700)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>{v.service}</span>
                    <span style={{ color: '#f59e0b' }}>{v.stars}</span>
                  </div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--dark-2)', marginBottom: '6px' }}>{v.title}</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--gray-6)', lineHeight: '1.5', marginBottom: '14px' }}>{v.text}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'var(--g700)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>{v.author.substring(0, 2)}</div>
                    <div>
                      <strong style={{ display: 'block', fontSize: '0.85rem', color: 'var(--dark-2)' }}>{v.author}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--gray-5)' }}>{v.location}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Written Reviews Header */}
        <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.5rem', color: 'var(--dark-2)', marginBottom: '20px' }}>
          {T.writtenHeading}
        </h3>

        {/* Written Reviews Grid */}
        <div className="testimonials-grid">
          {WRITTEN_TESTIMONIALS.map((t, i) => (
            <div key={i} className="testimonial-card-item written-only">
              <div className="testimonial-body">
                <div className="testimonial-stars">{t.stars}</div>
                <span className="service-tag-inline">{t.service}</span>
                <h3 className="testimonial-title" style={{ marginTop: '8px' }}>{t.title}</h3>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="author-avatar">{t.author.substring(0, 2)}</div>
                  <div className="author-info">
                    <strong>{t.author}</strong>
                    <span>{t.loc}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA to Reviews Page */}
        <div className="testimonials-cta reveal up" style={{ textAlign: 'center', marginTop: '48px' }}>
          <p style={{ color: 'var(--gray-5)', marginBottom: '16px', fontSize: '0.95rem' }}>
            {T.ctaText}
          </p>
          <a
            href="/reviews"
            className="btn btn-primary"
            onClick={e => { e.preventDefault(); navigate('/reviews'); window.scrollTo({ top: 0, behavior: 'instant' }) }}
          >
            <span>{T.ctaButton}</span>
          </a>
        </div>

      </div>
    </section>
  )
}
