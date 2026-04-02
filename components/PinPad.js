'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const PINS = {
  '0000': 'jason',
  '3264': 'daniel',
  '2222': 'michael',
  '1234': 'brandon',
}

const PIN_LENGTH = 4

export default function PinPad() {
  const router = useRouter()
  const [digits, setDigits] = useState([])
  const [shaking, setShaking] = useState(false)
  const [error, setError] = useState(false)

  const handleSubmit = useCallback((pin) => {
    const user = PINS[pin]
    if (user) {
      localStorage.setItem('bosslog_user', user)
      router.push(`/${user}`)
    } else {
      setShaking(true)
      setError(true)
      setTimeout(() => {
        setShaking(false)
        setError(false)
        setDigits([])
      }, 600)
    }
  }, [router])

  const handleDigit = useCallback((digit) => {
    if (shaking) return
    setDigits((prev) => {
      const next = [...prev, digit]
      if (next.length === PIN_LENGTH) {
        setTimeout(() => handleSubmit(next.join('')), 80)
      }
      return next
    })
  }, [shaking, handleSubmit])

  const handleBackspace = useCallback(() => {
    if (shaking) return
    setDigits((prev) => prev.slice(0, -1))
  }, [shaking])

  // Keyboard support
  useEffect(() => {
    const onKey = (e) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key)
      if (e.key === 'Backspace') handleBackspace()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleDigit, handleBackspace])

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', null, '0', 'back']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '32px' }}>
      {/* Dot indicators */}
      <div style={{ position: 'relative' }}>
        <div
          style={{
            display: 'flex',
            gap: '20px',
            animation: shaking ? 'shake 0.5s ease' : 'none',
          }}
        >
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <div
              key={i}
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                border: `2px solid ${digits[i] !== undefined ? '#f59e0b' : '#444444'}`,
                backgroundColor: digits[i] !== undefined ? '#f59e0b' : 'transparent',
                transition: 'all 0.15s ease',
              }}
            />
          ))}
        </div>
        {error && (
          <p style={{
            position: 'absolute',
            top: '28px',
            left: '50%',
            transform: 'translateX(-50%)',
            whiteSpace: 'nowrap',
            fontSize: '12px',
            color: '#ef4444',
            margin: 0,
          }}>
            Invalid PIN
          </p>
        )}
      </div>

      {/* Number pad */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 72px)',
        gap: '12px',
      }}>
        {keys.map((key, i) => {
          if (key === null) {
            return <div key={i} /> // empty spacer (* slot)
          }
          if (key === 'back') {
            return (
              <KeyButton key={i} onPress={handleBackspace} disabled={shaking}>
                ⌫
              </KeyButton>
            )
          }
          return (
            <KeyButton key={i} onPress={() => handleDigit(key)} disabled={shaking || digits.length >= PIN_LENGTH}>
              {key}
            </KeyButton>
          )
        })}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          15% { transform: translateX(-8px); }
          30% { transform: translateX(8px); }
          45% { transform: translateX(-6px); }
          60% { transform: translateX(6px); }
          75% { transform: translateX(-4px); }
          90% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  )
}

function KeyButton({ children, onPress, disabled }) {
  const [pressed, setPressed] = useState(false)

  const handlePress = () => {
    if (disabled) return
    setPressed(true)
    onPress()
    setTimeout(() => setPressed(false), 150)
  }

  return (
    <button
      onClick={handlePress}
      disabled={disabled}
      style={{
        width: '72px',
        height: '72px',
        borderRadius: '50%',
        border: '2px solid #333333',
        backgroundColor: pressed ? '#f59e0b22' : '#1a1a1a',
        color: '#ffffff',
        fontSize: '22px',
        fontFamily: '"Courier New", Courier, monospace',
        cursor: disabled ? 'default' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: pressed ? 'scale(0.92)' : 'scale(1)',
        transition: 'transform 0.1s ease, background-color 0.1s ease',
        outline: 'none',
        WebkitTapHighlightColor: 'transparent',
        userSelect: 'none',
      }}
    >
      {children}
    </button>
  )
}
