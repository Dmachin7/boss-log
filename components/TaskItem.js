'use client'

import { useState } from 'react'

function capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function formatCompletedAt(iso) {
  const date = new Date(iso)
  const day = date.toLocaleDateString('en-US', { weekday: 'short' })
  const mon = date.toLocaleDateString('en-US', { month: 'short' })
  const num = date.getDate()
  const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return `${day} ${mon} ${num} at ${time}`
}

export default function TaskItem({ task, canEdit, onToggle, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(task.text)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleSaveEdit = () => {
    if (editText.trim()) {
      onEdit(task.id, editText.trim())
    }
    setEditing(false)
  }

  const handleCancelEdit = () => {
    setEditText(task.text)
    setEditing(false)
  }

  const handleDeleteClick = () => {
    if (confirmDelete) {
      onDelete(task.id)
    } else {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
    }
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '12px',
      padding: '12px 0',
      borderBottom: '1px solid #1a1a1a',
    }}>
      {/* Checkbox (admin only) */}
      {canEdit && (
        <button
          onClick={() => onToggle(task.id)}
          style={{
            width: '20px',
            height: '20px',
            borderRadius: '4px',
            border: `2px solid ${task.completed ? '#f59e0b' : '#444444'}`,
            backgroundColor: task.completed ? '#f59e0b' : 'transparent',
            cursor: 'pointer',
            flexShrink: 0,
            marginTop: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            transition: 'all 0.2s ease',
          }}
        >
          {task.completed && (
            <span style={{ color: '#0f0f0f', fontSize: '12px', fontWeight: 'bold', lineHeight: 1 }}>✓</span>
          )}
        </button>
      )}

      {/* Task text / edit input */}
      <div style={{ flex: 1 }}>
        {editing ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <input
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveEdit()
                if (e.key === 'Escape') handleCancelEdit()
              }}
              style={{
                backgroundColor: '#1a1a1a',
                border: '1px solid #f59e0b',
                borderRadius: '6px',
                color: '#ffffff',
                fontFamily: '"Courier New", Courier, monospace',
                fontSize: '14px',
                padding: '8px 10px',
                outline: 'none',
                width: '100%',
                boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={handleSaveEdit} style={smallBtnStyle('#f59e0b', '#0f0f0f')}>SAVE</button>
              <button onClick={handleCancelEdit} style={smallBtnStyle('#333333', '#888888')}>CANCEL</button>
            </div>
          </div>
        ) : (
          <div>
            <span style={{
              fontSize: '14px',
              lineHeight: '1.5',
              color: task.completed ? '#555555' : '#ffffff',
              textDecoration: task.completed ? 'line-through' : 'none',
              transition: 'all 0.2s ease',
              display: 'block',
            }}>
              {task.text}
            </span>
            {task.completed && task.completedBy && (
              <span style={{
                display: 'block',
                marginTop: '4px',
                fontSize: '11px',
                color: '#f59e0b',
                letterSpacing: '0.04em',
              }}>
                ✓ {capitalize(task.completedBy)} checked this off{task.completedAt ? ` · ${formatCompletedAt(task.completedAt)}` : ''}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Edit / Delete buttons (admin only) */}
      {canEdit && !editing && (
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <button
            onClick={() => setEditing(true)}
            title="Edit"
            style={{
              background: 'none',
              border: 'none',
              color: '#555555',
              fontSize: '14px',
              cursor: 'pointer',
              padding: '2px 4px',
              borderRadius: '4px',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#f59e0b'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#555555'}
          >
            ✎
          </button>
          <button
            onClick={handleDeleteClick}
            title={confirmDelete ? 'Tap again to confirm delete' : 'Delete'}
            style={{
              background: 'none',
              border: 'none',
              color: confirmDelete ? '#ef4444' : '#555555',
              fontSize: '14px',
              cursor: 'pointer',
              padding: '2px 4px',
              borderRadius: '4px',
              transition: 'color 0.15s ease',
            }}
          >
            {confirmDelete ? '✕?' : '✕'}
          </button>
        </div>
      )}
    </div>
  )
}

function smallBtnStyle(bg, color) {
  return {
    padding: '4px 10px',
    backgroundColor: bg,
    color,
    border: 'none',
    borderRadius: '4px',
    fontFamily: '"Courier New", Courier, monospace',
    fontSize: '11px',
    cursor: 'pointer',
    letterSpacing: '0.05em',
  }
}
