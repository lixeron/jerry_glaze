import { motion } from 'framer-motion';

// Generate an array of 25 random drips
const DRIPS = Array.from({ length: 25 }).map((_, i) => ({
  id: i,
  width: 15 + Math.random() * 30, // 15px to 45px wide
  minHeight: 15 + Math.random() * 20, // Initial base height
  maxHeight: 45 + Math.random() * 80, // How far it oozes down
  duration: 2.5 + Math.random() * 3, // Animation cycle duration
  delay: Math.random() * 2, // Staggered start times
  marginTop: Math.random() * 5 // Slight offset for organic look
}));

export default function HoneyDrip() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      width: '100%',
      height: '150px',
      zIndex: 50, // Keep above the main content
      pointerEvents: 'none', // Critical: allow clicks to pass through to buttons below
      display: 'flex',
      alignItems: 'flex-start'
    }}>
      {/* Solid top sticky bar to connect the drips */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '15px',
        backgroundColor: 'var(--honey-gold)',
        boxShadow: '0 4px 10px rgba(245, 176, 65, 0.4)',
      }}></div>
      
      {/* Individual oozing drips */}
      <div style={{ 
        display: 'flex', 
        width: '100%', 
        justifyContent: 'space-between', 
        padding: '0 2%',
        boxSizing: 'border-box'
      }}>
          {DRIPS.map((drip) => (
            <motion.div
              key={drip.id}
              style={{
                width: `${drip.width}px`,
                backgroundColor: 'var(--honey-gold)',
                borderBottomLeftRadius: '50px',
                borderBottomRightRadius: '50px',
                boxShadow: '0 4px 10px rgba(245, 176, 65, 0.3)',
                transformOrigin: 'top center',
                marginTop: `${drip.marginTop}px`
              }}
              initial={{ height: drip.minHeight }}
              animate={{ height: [drip.minHeight, drip.maxHeight, drip.minHeight] }}
              transition={{
                duration: drip.duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: drip.delay
              }}
            />
          ))}
      </div>
    </div>
  );
}
