import styles from './Message.module.css'

// Very lightweight markdown renderer — bold, italic, bullet lists, line breaks
function renderMarkdown(text) {
  const lines = text.split('\n')
  const elements = []
  let inList = false
  let listItems = []

  function flushList() {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className={styles.list}>
          {listItems.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
          ))}
        </ul>
      )
      listItems = []
      inList = false
    }
  }

  lines.forEach((line, i) => {
    const trimmed = line.trim()

    if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      inList = true
      listItems.push(trimmed.slice(2))
    } else {
      flushList()
      if (trimmed === '') {
        elements.push(<br key={`br-${i}`} />)
      } else if (trimmed.startsWith('### ')) {
        elements.push(<h4 key={i} className={styles.h4}>{trimmed.slice(4)}</h4>)
      } else if (trimmed.startsWith('## ')) {
        elements.push(<h3 key={i} className={styles.h3}>{trimmed.slice(3)}</h3>)
      } else {
        elements.push(
          <p key={i} className={styles.para} dangerouslySetInnerHTML={{ __html: inlineFormat(trimmed) }} />
        )
      }
    }
  })

  flushList()
  return elements
}

function inlineFormat(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/_(.+?)_/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
}

export default function Message({ message, profile }) {
  const isUser = message.role === 'user'

  return (
    <div className={`${styles.wrapper} ${isUser ? styles.user : styles.assistant}`}>
      {!isUser && (
        <div className={styles.avatar} title="ClearPath">🧭</div>
      )}
      <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.assistantBubble}`}>
        {isUser
          ? <p>{message.content}</p>
          : renderMarkdown(message.content)
        }
      </div>
      {isUser && (
        <div className={styles.avatar} title={profile?.name}>
          {profile?.name?.[0]?.toUpperCase() || 'U'}
        </div>
      )}
    </div>
  )
}
