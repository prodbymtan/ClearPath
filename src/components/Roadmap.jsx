import { useState } from 'react'
import styles from './Roadmap.module.css'

const CATEGORY_LABELS = {
  fafsa: { label: 'FAFSA & Aid', color: '#6c63ff', emoji: '💰' },
  scholarships: { label: 'Scholarships', color: '#22c55e', emoji: '🏆' },
  application: { label: 'Applications', color: '#f59e0b', emoji: '📝' },
  testing: { label: 'Testing', color: '#ef4444', emoji: '✏️' },
  general: { label: 'General', color: '#8892a4', emoji: '⭐' },
}

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 }

export default function Roadmap({ tasks, onToggle, profile }) {
  const [filter, setFilter] = useState('all')

  const categories = ['all', ...Object.keys(CATEGORY_LABELS)]

  const filtered = tasks
    .filter(t => filter === 'all' || t.category === filter)
    .sort((a, b) => {
      // done tasks go to bottom
      if (a.done !== b.done) return a.done ? 1 : -1
      return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    })

  const done = tasks.filter(t => t.done).length
  const total = tasks.length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>📋 My Roadmap</h2>
          <span className={styles.badge}>{done}/{total}</span>
        </div>

        {/* Progress */}
        <div className={styles.progress}>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${pct}%` }} />
          </div>
          <span className={styles.pct}>{pct}% done</span>
        </div>
      </div>

      {/* Category filter */}
      <div className={styles.filters}>
        {categories.map(cat => {
          const info = CATEGORY_LABELS[cat]
          return (
            <button
              key={cat}
              className={`${styles.filterBtn} ${filter === cat ? styles.active : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat === 'all' ? '🗂 All' : `${info.emoji} ${info.label}`}
            </button>
          )
        })}
      </div>

      {/* Tasks */}
      <div className={styles.tasks}>
        {filtered.length === 0 && (
          <p className={styles.empty}>No tasks in this category yet. Ask me something and I'll add tasks to your roadmap!</p>
        )}
        {filtered.map(task => {
          const cat = CATEGORY_LABELS[task.category] || CATEGORY_LABELS.general
          return (
            <div
              key={task.id}
              className={`${styles.task} ${task.done ? styles.taskDone : ''}`}
              onClick={() => onToggle(task.id)}
            >
              <div className={`${styles.checkbox} ${task.done ? styles.checked : ''}`}>
                {task.done && <span>✓</span>}
              </div>
              <div className={styles.taskContent}>
                <p className={styles.taskText}>{task.task}</p>
                <div className={styles.taskMeta}>
                  <span className={styles.catTag} style={{ color: cat.color }}>
                    {cat.emoji} {cat.label}
                  </span>
                  {task.priority === 'high' && !task.done && (
                    <span className={styles.priorityHigh}>Urgent</span>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className={styles.hint}>
        💡 Ask me a question — I'll automatically update your roadmap with new tasks.
      </p>
    </div>
  )
}
