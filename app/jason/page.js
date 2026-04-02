'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import RecordButton from '../../components/RecordButton'
import TaskList from '../../components/TaskList'

export default function JasonPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const user = localStorage.getItem('bosslog_user')
    if (user !== 'jason') {
      router.replace('/')
      return
    }
    setMounted(true)
    loadTasks()
  }, [router])

  const loadTasks = useCallback(() => {
    const stored = JSON.parse(localStorage.getItem('bosslog_tasks') || '[]')
    setTasks(stored)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('bosslog_user')
    router.push('/')
  }

  if (!mounted) return null

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0f0f0f',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}>
      {/* Header */}
      <div style={{
        width: '100%',
        maxWidth: '480px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 20px 0',
        boxSizing: 'border-box',
      }}>
        <span style={{ color: '#f59e0b', fontSize: '16px', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          Boss Log
        </span>
        <button
          onClick={handleLogout}
          style={{
            background: 'none',
            border: '1px solid #333333',
            color: '#666666',
            fontFamily: '"Courier New", Courier, monospace',
            fontSize: '12px',
            padding: '6px 12px',
            borderRadius: '6px',
            cursor: 'pointer',
            letterSpacing: '0.05em',
            transition: 'color 0.2s ease, border-color 0.2s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; e.currentTarget.style.borderColor = '#666666' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#666666'; e.currentTarget.style.borderColor = '#333333' }}
        >
          LOGOUT
        </button>
      </div>

      {/* Main content */}
      <div style={{
        width: '100%',
        maxWidth: '480px',
        padding: '32px 20px 40px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '40px',
      }}>
        <RecordButton onTasksSaved={loadTasks} currentUser="jason" />
        <TaskList tasks={tasks} canManage={false} />
      </div>
    </div>
  )
}
