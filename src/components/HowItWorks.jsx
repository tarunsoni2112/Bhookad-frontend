import React from 'react'
import { Search, MapPin, ShoppingBag } from 'lucide-react'
import ScrollFloat from './ScrollFloat'
import './HowItWorks.css'

const HowItWorks = () => {
  const steps = [
    {
      icon: <Search size={40} />,
      title: "Discover",
      description: "Browse through trending street food vendors in your area"
    },
    {
      icon: <MapPin size={40} />,
      title: "Locate",
      description: "Find the exact location of your favorite food vendors"
    },
    {
      icon: <ShoppingBag size={40} />,
      title: "Enjoy",
      description: "Visit and enjoy authentic street food experiences"
    }
  ]

  return (
    <section className="how-it-works section" id="how-it-works">
      <div className="container">
        <ScrollFloat
          animationDuration={1}
          ease='back.inOut(2)'
          scrollStart='center bottom+=50%'
          scrollEnd='bottom bottom-=40%'
          stagger={0.03}
          containerClassName="how-it-works-title"
        >
          How Bhookad Works
        </ScrollFloat>
        <div className="steps-grid">
          {steps.map((step, index) => (
            <div key={index} className="step-card stagger-item hover-lift card-animate">
              <div className="step-number pulse">{index + 1}</div>
              <div className="step-icon float">{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
