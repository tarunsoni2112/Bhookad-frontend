import React from 'react'

function App() {
  return (
    <div style={{ 
      padding: '40px', 
      textAlign: 'center',
      fontFamily: 'Arial, sans-serif',
      background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
      minHeight: '100vh',
      color: 'white'
    }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>
        🍽️ Bhookad Platform
      </h1>
      <p style={{ fontSize: '1.2rem', marginBottom: '30px' }}>
        Platform is working perfectly! ✅
      </p>
      
      <div style={{ 
        background: 'rgba(255,255,255,0.1)', 
        padding: '30px', 
        borderRadius: '15px',
        marginBottom: '30px'
      }}>
        <h2>🎉 All Systems Working!</h2>
        <p>React ✅ | Vite ✅ | Components ✅</p>
      </div>

      <div style={{ marginTop: '30px' }}>
        <button style={{ 
          background: 'white', 
          color: '#ff6b35', 
          padding: '15px 30px', 
          border: 'none', 
          borderRadius: '8px',
          margin: '10px',
          fontSize: '1rem',
          fontWeight: '600',
          cursor: 'pointer'
        }}>
          Test Button 1
        </button>
        
        <button style={{ 
          background: 'transparent', 
          color: 'white', 
          padding: '15px 30px', 
          border: '2px solid white', 
          borderRadius: '8px',
          margin: '10px',
          fontSize: '1rem',
          fontWeight: '600',
          cursor: 'pointer'
        }}>
          Test Button 2
        </button>
      </div>

      <div style={{ marginTop: '40px', fontSize: '0.9rem', opacity: '0.8' }}>
        <p>If you can see this, the platform is working correctly! 🚀</p>
      </div>
    </div>
  )
}

export default App
