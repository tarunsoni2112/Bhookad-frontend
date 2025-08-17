import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import CircularGallery from './CircularGallery'
import './Hero.css'

// Count Up Animation Component
const CountUp = ({ end, duration = 2000 }) => {
  const [count, setCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) return

    let startTime
    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime
      const progress = Math.min((currentTime - startTime) / duration, 1)

      setCount(Math.floor(progress * end))

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
  }, [isVisible, end, duration])

  return <span ref={ref}>{count}</span>
}

const Hero = () => {
  return (
    <section className="hero" id="home">
      {/* Food Emoji Rain Animation */}
      <div className="food-rain">
        <div className="emoji">🍕</div>
        <div className="emoji">🍜</div>
        <div className="emoji">🌮</div>
        <div className="emoji">🍔</div>
        <div className="emoji">🥟</div>
        <div className="emoji">🍛</div>
        <div className="emoji">🥘</div>
        <div className="emoji">🍝</div>
        <div className="emoji">🍲</div>
        <div className="emoji">🥙</div>
        <div className="emoji">🌯</div>
        <div className="emoji">🍳</div>
        <div className="emoji">🥞</div>
        <div className="emoji">🧆</div>
        <div className="emoji">🍢</div>
        <div className="emoji">🍡</div>
        <div className="emoji">🥠</div>
        <div className="emoji">🍘</div>
        <div className="emoji">🍙</div>
        <div className="emoji">🍚</div>
      </div>

      <div className="container">
        <div className="hero-content">
          <div className="hero-text">
            <div className="hero-tagline-badge">India's #1 Street Food Promotion Platform</div>
            <h1 className="hero-title">
              <span className="gradient-text">Connecting thelas</span><br />
              <span className="black-text">to trending plates!</span>
            </h1>
            <p className="hero-description">
              Where street food <span className="vendor-text">vendors</span> meet digital <span className="vlogger-text">vloggers</span> to create<br />
              viral food content!
            </p>
          </div>

          {/* Sign Up Button */}
          <div className="hero-cta">
            <Link to="/register" className="signup-btn-hero">
              <span>Join Bhookad Today</span>
              <div className="btn-shine"></div>
            </Link>
          </div>
        </div>



        {/* Stats Section */}
        <div className="stats-section-new">
          <div className="stats-container-new">
            <div className="stat-item-new">
              <div className="stat-number-new">
                <CountUp end={200} duration={2500} />+
              </div>
              <div className="stat-label-new">Happy Customers</div>
            </div>
            <div className="stat-item-new">
              <div className="stat-number-new">
                <CountUp end={150} duration={2800} />+
              </div>
              <div className="stat-label-new">Street Food Vendors</div>
            </div>
            <div className="stat-item-new">
              <div className="stat-number-new">
                <CountUp end={50} duration={2200} />+
              </div>
              <div className="stat-label-new">Food Vloggers</div>
            </div>
            <div className="stat-item-new">
              <div className="stat-number-new">
                <CountUp end={25} duration={2000} />+
              </div>
              <div className="stat-label-new">Cities Covered</div>
            </div>
          </div>
        </div>

        {/* Beautiful Circular Gallery */}
        <div style={{
          height: '600px',
          position: 'relative',
          width: '100vw',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)'
        }}>
          <CircularGallery bend={3} textColor="transparent" borderRadius={0.05} scrollEase={0.02}/>
        </div>
      </div>
    </section>
  )
}

export default Hero
