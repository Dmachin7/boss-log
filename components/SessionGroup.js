'use client'

import TaskItem from './TaskItem'

function capitalize(str) {
  if (!str) return 'Someone'
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function formatSessionHeader(timestamp, recordedBy) {
  const date = new Date(timestamp)
  const day = date.toLocaleDateString('en-US', { weekday: 'short' })
  const month = date.toLocaleDateString('en-US', { month: 'short' })
  const num = date.getDate()
  const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const name = capitalize(recordedBy)
  return `${name} · ${day} ${month} ${num} at ${timeStr}`
}

export default function SessionGroup({ sessionId, tasks, canManage, onToggle, onEdit, onDelete }) {
  const timestamp = tasks[0]?.timestamp || new Date().toISOString()
  const recordedBy = tasks[0]?.recordedBy

  return (
    <div style={{ marginBottom: '32px' }}>
      {/* Session header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '4px',
      }}>
        <div style={{ flex: 1, height: '1px', backgroundColor: '#222222' }} />
        <span style={{
          fontSize: '11px',
          color: '#555555',
          letterSpacing: '0.08em',
          whiteSpace: 'nowrap',
          textTransform: 'uppercase',
        }}>
          {formatSessionHeader(timestamp, recordedBy)}
        </span>
        <div style={{ flex: 1, height: '1px', backgroundColor: '#222222' }} />
      </div>

      {/* Tasks */}
      <div>
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            canEdit={canManage}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  )
}
