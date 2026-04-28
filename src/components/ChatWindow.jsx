import { useState, useRef, useEffect } from 'react'
import Message from './Message.jsx'
import styles from './ChatWindow.module.css'

const QUICK_PROMPTS = [
  "What is FAFSA and how do I start?",
  "What scholarships can I apply for right now?",
  "How do I write a college essay?",
  "What's the difference between a grant and a loan?",
  "Walk me through my college application timeline",
  "What is the Common App?",
]

export default function ChatWindow({ messages, onSend, loading, profile }) {
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function handleSend() {
    const trimmed = input.trim()
    if (!trimmed || loading) return
    onSend(trimmed)
    setInput('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleTextareaChange(e) {
    setInput(e.target.value)
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = Math.min(ta.scrollHeight, 140) + 'px'
    }
  }

  const showQuickPrompts = messages.length <= 1

  return (
    <div className={styles.window}>
      {/* Messages */}
      <div className={styles.messages}>
        {messages.map((msg, i) => (
          <Message key={i} message={msg} profile={profile} />
        ))}

        {loading && (
          <div className={styles.typingIndicator}>
            <div className={styles.typingDot} />
            <div className={styles.typingDot} />
            <div className={styles.typingDot} />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {showQuickPrompts && (
        <div className={styles.quickPrompts}>
          {QUICK_PROMPTS.map(p => (
            <button key={p} className={styles.quickBtn} onClick={() => onSend(p)}>
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className={styles.inputRow}>
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={input}
          onChange={handleTextareaChange}
          onKeyDown={handleKey}
          placeholder="Ask anything about college, FAFSA, scholarships..."
          rows={1}
          disabled={loading}
        />
        <button
          className={styles.sendBtn}
          onClick={handleSend}
          disabled={!input.trim() || loading}
          title="Send (Enter)"
        >
          ↑
        </button>
      </div>
    </div>
  )
}
