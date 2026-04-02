'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import RecordButton from '../../components/RecordButton'
import TaskList from '../../components/TaskList'

const FILTERS = ['all', 'pending', 'completed']

export default function AdminPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [mounted, setMounted] = useState(false)
  const importRef = useRef(null)

  useEffect(() => {
    const user = localStorage.getItem('bosslog_user')
    if (user !== 'admin') {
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

  const saveTasks = (updated) => {
    localStorage.setItem('bosslog_tasks', JSON.stringify(updated))
    setTasks(updated)
  }

  const handleToggle = (id) => {
    saveTasks(tasks.map((t) => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  const handleEdit = (id, newText) => {
    saveTasks(tasks.map((t) => t.id === id ? { ...t, text: newText } : t))
  }

  const handleDelete = (id) => {
    saveTasks(tasks.filter((t) => t.id !== id))
  }

  const handleLogout = () => {
    localStorage.removeItem('bosslog_user')
    router.push('/')
  }

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `boss-log-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target.result)
        if (!Array.isArray(imported)) throw new Error('Invalid format')
        // Merge: add imported tasks, skip any with duplicate IDs
        const existingIds = new Set(tasks.map((t) => t.id))
        const newTasks = imported.filter((t) => !existingIds.has(t.id))
        saveTasks([...tasks, ...newTasks])
        alert(`Imported ${newTasks.length} new task(s). ${imported.length - newTasks.length} duplicate(s) skipped.`)
      } catch {
        alert('Invalid JSON file. Please use a Boss Log export file.')
      }
      e.target.value = ''
    }
    reader.readAsText(file)
  }

  if (!mounted) return null

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const done = tasks.filter((t) => t.completed).length
  const total = tasks.length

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
          Boss Log <span style={{ color: '#444444', fontSize: '12px' }}>/ admin</span>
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
        padding: '32px 20px 60px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '32px',
      }}>
        {/* Record */}
        <RecordButton onTasksSaved={loadTasks} />

        {/* Stats + Filter */}
        {total > 0 && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ margin: 0, color: '#555555', fontSize: '12px', letterSpacing: '0.08em', textAlign: 'center' }}>
              {done} of {total} task{total !== 1 ? 's' : ''} done
            </p>

            {/* Filter tabs */}
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '6px',
                    border: `1px solid ${filter === f ? '#f59e0b' : '#333333'}`,
                    backgroundColor: filter === f ? '#f59e0b22' : 'transparent',
                    color: filter === f ? '#f59e0b' : '#666666',
                    fontFamily: '"Courier New", Courier, monospace',
                    fontSize: '11px',
                    letterSpacing: '0.08em',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Export / Import */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={handleExport}
                style={toolBtnStyle}
              >
                ↓ EXPORT JSON
              </button>
              <button
                onClick={() => importRef.current.click()}
                style={toolBtnStyle}
              >
                ↑ IMPORT JSON
              </button>
              <input
                ref={importRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                style={{ display: 'none' }}
              />
            </div>
          </div>
        )}

        {/* Task list */}
        <TaskList
          tasks={filteredTasks}
          isAdmin={true}
          onToggle={handleToggle}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {/* Export/Import when no tasks yet */}
        {total === 0 && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button onClick={handleExport} style={toolBtnStyle}>↓ EXPORT JSON</button>
            <button onClick={() => importRef.current.click()} style={toolBtnStyle}>↑ IMPORT JSON</button>
            <input ref={importRef} type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </div>
        )}
      </div>
    </div>
  )
}

const toolBtnStyle = {
  flex: 1,
  padding: '8px 0',
  backgroundColor: '#1a1a1a',
  color: '#888888',
  border: '1px solid #333333',
  borderRadius: '6px',
  fontFamily: '"Courier New", Courier, monospace',
  fontSize: '11px',
  letterSpacing: '0.06em',
  cursor: 'pointer',
  transition: 'color 0.15s ease, border-color 0.15s ease',
}
