'use client'

import { useState, useRef, useEffect } from 'react'
import { splitIntoTasks } from '../lib/taskSplitter'

export default function RecordButton({ onTasksSaved, currentUser }) {
  const [phase, setPhase] = useState('idle') // idle | recording | confirming
  const [interimText, setInterimText] = useState('')
  const [finalTranscript, setFinalTranscript] = useState('')
  const [proposed, setProposed] = useState([])
  const [fallback, setFallback] = useState(false)
  const [fallbackText, setFallbackText] = useState('')
  const [pulseRing, setPulseRing] = useState(false)
  const recognitionRef = useRef(null)

  // Check SpeechRecognition support
  useEffect(() => {
    const SR = typeof window !== 'undefined'
      ? (window.SpeechRecognition || window.webkitSpeechRecognition)
      : null
    if (!SR) setFallback(true)
  }, [])

  const startRecording = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    let accumulated = ''

    recognition.onresult = (e) => {
      // Rebuild from scratch every event — avoids duplicate words when
      // the browser re-fires old results with a reset resultIndex
      let finalText = ''
      let interim = ''
      for (let i = 0; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) {
          finalText += t + ' '
        } else {
          interim = t
        }
      }
      accumulated = finalText
      setFinalTranscript(finalText)
      setInterimText(interim)
    }

    recognition.onerror = () => {
      stopRecording(accumulated)
    }

    recognition.onend = () => {
      // Only auto-stop if still recording (not manually stopped)
      setPhase((prev) => {
        if (prev === 'recording') {
          const tasks = splitIntoTasks(accumulated)
          setProposed(tasks)
          return 'confirming'
        }
        return prev
      })
    }

    recognitionRef.current = { recognition, getAccumulated: () => accumulated }
    recognition.start()
    setPhase('recording')
    setPulseRing(true)
    setInterimText('')
    setFinalTranscript('')
  }

  const stopRecording = (accOverride) => {
    if (recognitionRef.current) {
      recognitionRef.current.recognition.stop()
    }
    setPulseRing(false)
    // Give a tick for onend to fire, then transition
    setTimeout(() => {
      setPhase((prev) => {
        if (prev === 'recording') {
          const text = accOverride ?? finalTranscript
          const tasks = splitIntoTasks(text)
          setProposed(tasks)
          return 'confirming'
        }
        return prev
      })
    }, 300)
  }

  const handleRecordToggle = () => {
    if (phase === 'idle') startRecording()
    else if (phase === 'recording') stopRecording()
  }

  const handleRemoveProposed = (idx) => {
    setProposed((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleSave = () => {
    if (proposed.length === 0) {
      setPhase('idle')
      return
    }
    const sessionId = Date.now().toString()
    const timestamp = new Date().toISOString()
    const tasks = proposed.map((text) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      text,
      completed: false,
      sessionId,
      timestamp,
      recordedBy: currentUser || 'unknown',
      completedBy: null,
      completedAt: null,
    }))
    const existing = JSON.parse(localStorage.getItem('bosslog_tasks') || '[]')
    localStorage.setItem('bosslog_tasks', JSON.stringify([...existing, ...tasks]))
    setPhase('idle')
    setProposed([])
    setFinalTranscript('')
    setInterimText('')
    if (onTasksSaved) onTasksSaved()
  }

  const handleReRecord = () => {
    setPhase('idle')
    setProposed([])
    setFinalTranscript('')
    setInterimText('')
  }

  const handleFallbackSubmit = () => {
    const tasks = splitIntoTasks(fallbackText)
    setProposed(tasks)
    setPhase('confirming')
  }

  // Fallback text input
  if (fallback && phase !== 'confirming') {
    return (
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <p style={{ color: '#888888', fontSize: '13px', marginBottom: '12px' }}>
          Voice not supported in this browser. Type your memo below:
        </p>
        <textarea
          value={fallbackText}
          onChange={(e) => setFallbackText(e.target.value)}
          rows={5}
          placeholder="e.g. Call John tomorrow. Also send the invoice. Make sure to follow up with the supplier."
          style={{
            width: '100%',
            backgroundColor: '#1a1a1a',
            border: '1px solid #333333',
            borderRadius: '8px',
            color: '#ffffff',
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '14px',
            padding: '12px',
            resize: 'vertical',
            boxSizing: 'border-box',
            outline: 'none',
          }}
        />
        <button
          onClick={handleFallbackSubmit}
          disabled={!fallbackText.trim()}
          style={{
            marginTop: '12px',
            width: '100%',
            padding: '14px',
            backgroundColor: fallbackText.trim() ? '#f59e0b' : '#333333',
            color: fallbackText.trim() ? '#0f0f0f' : '#666666',
            border: 'none',
            borderRadius: '8px',
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '15px',
            fontWeight: 'bold',
            cursor: fallbackText.trim() ? 'pointer' : 'default',
            letterSpacing: '0.05em',
          }}
        >
          SPLIT INTO TASKS
        </button>
      </div>
    )
  }

  // Confirmation panel
  if (phase === 'confirming') {
    return (
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <p style={{ color: '#888888', fontSize: '13px', marginBottom: '16px', letterSpacing: '0.05em' }}>
          {proposed.length === 0
            ? 'No tasks detected. Try again.'
            : `${proposed.length} task${proposed.length !== 1 ? 's' : ''} found — remove any you don't want:`}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          {proposed.map((task, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                backgroundColor: '#1a1a1a',
                border: '1px solid #222222',
                borderRadius: '8px',
                padding: '12px',
              }}
            >
              <span style={{ flex: 1, fontSize: '14px', lineHeight: '1.5' }}>{task}</span>
              <button
                onClick={() => handleRemoveProposed(i)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#666666',
                  fontSize: '18px',
                  cursor: 'pointer',
                  padding: '0',
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleReRecord}
            style={{
              flex: 1,
              padding: '14px',
              backgroundColor: '#1a1a1a',
              color: '#888888',
              border: '1px solid #333333',
              borderRadius: '8px',
              fontFamily: '"Courier New", Courier, monospace',
              fontSize: '14px',
              cursor: 'pointer',
              letterSpacing: '0.05em',
            }}
          >
            RE-RECORD
          </button>
          <button
            onClick={handleSave}
            style={{
              flex: 2,
              padding: '14px',
              backgroundColor: '#f59e0b',
              color: '#0f0f0f',
              border: 'none',
              borderRadius: '8px',
              fontFamily: '"Courier New", Courier, monospace',
              fontSize: '15px',
              fontWeight: 'bold',
              cursor: 'pointer',
              letterSpacing: '0.05em',
            }}
          >
            SAVE TASKS
          </button>
        </div>
      </div>
    )
  }

  // Idle / Recording
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', width: '100%', maxWidth: '480px' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Ripple rings */}
        {phase === 'recording' && (
          <>
            <div style={{
              position: 'absolute',
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: '2px solid #ef4444',
              animation: 'ripple 1.4s ease-out infinite',
              opacity: 0,
            }} />
            <div style={{
              position: 'absolute',
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              border: '2px solid #ef4444',
              animation: 'ripple 1.4s ease-out infinite 0.5s',
              opacity: 0,
            }} />
          </>
        )}
        {/* Main button */}
        <button
          onClick={handleRecordToggle}
          style={{
            width: '88px',
            height: '88px',
            borderRadius: '50%',
            border: 'none',
            backgroundColor: phase === 'recording' ? '#ef4444' : '#1a1a1a',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '32px',
            transition: 'background-color 0.2s ease, transform 0.1s ease',
            boxShadow: phase === 'recording' ? '0 0 0 4px #ef444433' : '0 0 0 2px #333333',
            WebkitTapHighlightColor: 'transparent',
            position: 'relative',
            zIndex: 1,
          }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          onTouchStart={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
          onTouchEnd={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          {phase === 'recording' ? '⏹' : '🎙️'}
        </button>
      </div>

      {phase === 'recording' && (
        <p style={{ color: '#f59e0b', fontSize: '13px', margin: 0, letterSpacing: '0.1em', animation: 'blink 1.2s ease infinite' }}>
          🎙️ Listening...
        </p>
      )}

      {phase === 'recording' && (finalTranscript || interimText) && (
        <div style={{
          width: '100%',
          backgroundColor: '#111111',
          border: '1px solid #222222',
          borderRadius: '8px',
          padding: '12px',
          minHeight: '60px',
          boxSizing: 'border-box',
        }}>
          <span style={{ color: '#cccccc', fontSize: '14px', lineHeight: '1.5' }}>{finalTranscript}</span>
          <span style={{ color: '#666666', fontSize: '14px', lineHeight: '1.5' }}>{interimText}</span>
        </div>
      )}

      {phase === 'idle' && (
        <p style={{ color: '#555555', fontSize: '12px', margin: 0, letterSpacing: '0.05em' }}>
          TAP TO RECORD
        </p>
      )}

      <style>{`
        @keyframes ripple {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(2); opacity: 0; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  )
}
