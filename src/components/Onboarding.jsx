import { useState } from 'react'
import styles from './Onboarding.module.css'

const STEPS = [
  {
    id: 'name',
    question: "First, what's your name?",
    sub: "We'll use this to personalize your experience.",
    type: 'text',
    placeholder: 'Your first name',
    key: 'name',
  },
  {
    id: 'grade',
    question: (name) => `Nice to meet you, ${name}! What grade are you in?`,
    sub: "This helps us show you the right next steps.",
    type: 'choice',
    key: 'grade',
    options: [
      { value: '9th', label: '9th Grade', emoji: '🌱' },
      { value: '10th', label: '10th Grade', emoji: '📚' },
      { value: '11th', label: '11th Grade', emoji: '🎯' },
      { value: '12th', label: '12th Grade', emoji: '🚀' },
    ],
  },
  {
    id: 'interests',
    question: (name, grade) => `What are you interested in studying?`,
    sub: "Just a rough idea is fine — you don't have to commit to anything.",
    type: 'choice',
    key: 'interests',
    options: [
      { value: 'STEM', label: 'Science / Tech / Math', emoji: '🔬' },
      { value: 'Arts & Humanities', label: 'Arts & Humanities', emoji: '🎨' },
      { value: 'Business', label: 'Business / Entrepreneurship', emoji: '💼' },
      { value: 'Healthcare', label: 'Healthcare / Medicine', emoji: '🏥' },
      { value: 'Social Sciences', label: 'Social Sciences / Law', emoji: '⚖️' },
      { value: "Not sure yet", label: "Not sure yet — exploring", emoji: '🌟' },
    ],
  },
]

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState({ name: '', grade: '', interests: '', location: 'Boston, MA' })
  const [inputVal, setInputVal] = useState('')

  const current = STEPS[step]
  const question = typeof current.question === 'function'
    ? current.question(profile.name, profile.grade)
    : current.question

  function handleTextNext() {
    if (!inputVal.trim()) return
    const updated = { ...profile, [current.key]: inputVal.trim() }
    setProfile(updated)
    setInputVal('')
    if (step + 1 >= STEPS.length) {
      onComplete(updated)
    } else {
      setStep(step + 1)
    }
  }

  function handleChoice(val) {
    const updated = { ...profile, [current.key]: val }
    setProfile(updated)
    if (step + 1 >= STEPS.length) {
      onComplete(updated)
    } else {
      setStep(step + 1)
    }
  }

  const progress = ((step) / STEPS.length) * 100

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🧭</span>
          <span className={styles.logoText}>ClearPath</span>
        </div>

        {/* Progress bar */}
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${progress}%` }} />
        </div>
        <p className={styles.progressLabel}>Step {step + 1} of {STEPS.length}</p>

        {/* Question */}
        <div className={styles.questionBlock}>
          <h2 className={styles.question}>{question}</h2>
          <p className={styles.sub}>{current.sub}</p>
        </div>

        {/* Input */}
        {current.type === 'text' && (
          <div className={styles.textInput}>
            <input
              autoFocus
              type="text"
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleTextNext()}
              placeholder={current.placeholder}
              className={styles.input}
            />
            <button
              className={styles.nextBtn}
              onClick={handleTextNext}
              disabled={!inputVal.trim()}
            >
              Continue →
            </button>
          </div>
        )}

        {current.type === 'choice' && (
          <div className={styles.choices}>
            {current.options.map(opt => (
              <button
                key={opt.value}
                className={styles.choiceBtn}
                onClick={() => handleChoice(opt.value)}
              >
                <span className={styles.choiceEmoji}>{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        )}

        <p className={styles.tagline}>Your personal guide through the college journey — no family playbook required.</p>
      </div>
    </div>
  )
}
