import { useState } from 'react';

export default function Landing({ onStart }) {
  const [name, setName] = useState('');

  return (
    <div className="landing-container" style={{ 
      textAlign: 'center', 
      backgroundImage: 'url(/glazeme.gif)', 
      backgroundSize: 'cover', 
      backgroundPosition: 'center',
      minHeight: '100vh',
      width: '100vw',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px',
      boxSizing: 'border-box'
    }}>
      <div style={{ 
        backgroundColor: 'rgba(255, 255, 255, 0.8)', 
        padding: '40px', 
        borderRadius: '20px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        backdropFilter: 'blur(4px)'
      }}>
        <h1 style={{ color: 'var(--honey-gold)', margin: '0 0 10px 0' }}>The Honey Glazer</h1>
        <p style={{ marginBottom: '20px', fontWeight: 'bold' }}>Enter your name to initialize your glaze profile.</p>
        
        <input 
          type="text" 
          placeholder="Your Name" 
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ 
            padding: '12px', 
            borderRadius: '8px', 
            border: '2px solid var(--honey-gold)', 
            marginRight: '10px',
            outline: 'none',
            fontSize: '16px'
          }}
        />
        
        <button 
          onClick={() => onStart(name)}
          style={{ 
            padding: '12px 24px', 
            backgroundColor: 'var(--honey-gold)', 
            color: 'white',
            border: 'none', 
            borderRadius: '8px', 
            cursor: 'pointer', 
            fontWeight: 'bold',
            fontSize: '16px',
            transition: 'transform 0.1s'
          }}
          onMouseDown={(e) => e.target.style.transform = 'scale(0.95)'}
          onMouseUp={(e) => e.target.style.transform = 'scale(1)'}
        >
          Start Glazing
        </button>
      </div>
    </div>
  );
}