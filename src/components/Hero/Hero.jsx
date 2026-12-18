import { useState, useEffect, useRef } from 'react'
import './Hero.css'
import { site } from '../../content'

const HERO = site.home.hero
const SLIDES = HERO.slides

function useCounter(target, started) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!started) return
    const duration = 2000
    const start = performance.now()
    const raf = requestAnimationFrame(function update(ts) {
      const p = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(eased * target))
      if (p < 1) requestAnimationFrame(update)
    })
    return () => cancelAnimationFrame(raf)
  }, [started, target])
  return count
}

function StatItem({ target, suffix, label, started, editPath }) {
  const count = useCounter(target, started)
  return (
    <div className="stat-item">
      <div className="stat-num">
        <span className="stat-val" data-edit-path={`${editPath}.number`}>{count}</span>
        <span className="stat-suf" data-edit-path={`${editPath}.suffix`}>{suffix}</span>
      </div>
      <span className="stat-label" data-edit-path={`${editPath}.label`}>{label}</span>
    </div>
  )
}

export default function Hero() {
  const [current, setCurrent] = useState(0)
  const [statsVisible, setStatsVisible] = useState(false)
  const statsRef = useRef(null)
  const intervalRef = useRef(null)

  // Slideshow
  function goTo(i) { setCurrent(i) }
  function nextSlide() { setCurrent(c => (c + 1) % SLIDES.length) }

  useEffect(() => {
    intervalRef.current = setInterval(nextSlide, 5000)
    return () => clearInterval(intervalRef.current)
  }, [])

  function onDotClick(i) {
    clearInterval(intervalRef.current)
    goTo(i)
    intervalRef.current = setInterval(nextSlide, 5000)
  }

  // Counter trigger
  useEffect(() => {
    if (!statsRef.current) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setStatsVisible(true); obs.disconnect() }
    }, { threshold: 0.5 })
    obs.observe(statsRef.current)
    return () => obs.disconnect()
  }, [])

  function scrollTo(id) {
    const el = document.getElementById(id)
    if (el) window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' })
  }

  return (
    <section className="hero" id="home" data-edit-scope="site:home.hero">
      {/* Slides */}
      {SLIDES.map((s, i) => (
        <div
          key={i}
          className={`hero-slide${i === current ? ' active' : ''}`}
          style={{ backgroundImage: `url('${s.image}')` }}
          role="img" aria-label={s.alt}
        />
      ))}
      <div className="hero-overlay" />

      <div className="hero-content">
        <div className="hero-badge reveal up">{HERO.badge}</div>

        <h1 className="hero-title reveal up d1">
          {HERO.titleTop}<br />
          <span className="hero-accent">{HERO.titleAccent}</span><br />
          {HERO.titleBottom}
        </h1>

        <p className="hero-subtitle reveal up d2">{HERO.subtitle}</p>

        <div className="hero-actions reveal up d3">
          <button className="btn btn-primary" onClick={() => scrollTo('contact')}>
            <span>{HERO.primaryButton}</span>
          </button>
          <button className="btn btn-outline light" onClick={() => scrollTo('services')}>
            {HERO.secondaryButton}
          </button>
        </div>

        <div className="hero-stats reveal up d4" ref={statsRef}>
          {HERO.stats.map((s, i) => (
            <div key={i} className="hero-stat-wrap">
              {i > 0 && <div className="stat-divider" />}
              <StatItem target={Number(s.number) || 0} suffix={s.suffix} label={s.label}
                editPath={`site:home.hero.stats.${i}`} started={statsVisible} />
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hero-scroll" aria-hidden="true">
        <span>Scroll</span>
        <div className="scroll-line" />
      </div>

      {/* Dots */}
      <div className="hero-dots">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            className={`dot${i === current ? ' active' : ''}`}
            onClick={() => onDotClick(i)}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  )
}
