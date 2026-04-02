'use client'

import SessionGroup from './SessionGroup'

export default function TaskList({ tasks, canManage, onToggle, onEdit, onDelete }) {
  if (!tasks || tasks.length === 0) {
    return (
      <p style={{ color: '#444444', fontSize: '13px', textAlign: 'center', marginTop: '40px', letterSpacing: '0.05em' }}>
        No tasks yet. Tap the mic to get started.
      </p>
    )
  }

  // Group by sessionId, preserve insertion order
  const sessionMap = new Map()
  for (const task of tasks) {
    if (!sessionMap.has(task.sessionId)) {
      sessionMap.set(task.sessionId, [])
    }
    sessionMap.get(task.sessionId).push(task)
  }

  const sessions = Array.from(sessionMap.entries())

  return (
    <div style={{ width: '100%' }}>
      {sessions.map(([sessionId, sessionTasks]) => (
        <SessionGroup
          key={sessionId}
          sessionId={sessionId}
          tasks={sessionTasks}
          canManage={canManage}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
