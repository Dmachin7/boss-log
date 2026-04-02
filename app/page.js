'use client'

import PinPad from '../components/PinPad'

export default function HomePage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#0f0f0f',
      padding: '20px',
    }}>
      <h1 style={{
        fontSize: '22px',
        fontWeight: 'normal',
        letterSpacing: '0.15em',
        color: '#f59e0b',
        marginBottom: '8px',
        textTransform: 'uppercase',
      }}>
        Boss Log
      </h1>
      <p style={{
        fontSize: '13px',
        color: '#888888',
        marginBottom: '48px',
        letterSpacing: '0.05em',
      }}>
        Enter your PIN to continue
      </p>
      <PinPad />
    </div>
  )
}
