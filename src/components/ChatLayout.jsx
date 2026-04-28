import { useState, useEffect } from 'react'
import ChatWindow from './ChatWindow.jsx'
import Roadmap from './Roadmap.jsx'
import styles from './ChatLayout.module.css'
import { getDefaultTasks } from '../data/defaultRoadmap.js'

const WELCOME_MESSAGE = (profile) => ({
  role: 'assistant',
  content: `Hey ${profile.name}! 👋 I'm ClearPath — your personal college guide.

I know the college process can feel like a maze, especially when you're figuring it out without a family roadmap. That's exactly what I'm here for.

You're in **${profile.grade} grade**, interested in **${profile.interests}** — I've already set up a personalized checklist on the right based on where you are now.

What's on your mind? You can ask me things like:
- *"What even is FAFSA and do I need it?"*
- *"What scholarships can I apply for right now?"*
- *"How do I write a college essay when nothing 'impressive' has happened to me?"*
- *"Walk me through applying to colleges step by step"*

No question is too basic. Let's figure this out together.`
})

// Pre-written answers for the quick prompt buttons — saves tokens, instant response
const QUICK_ANSWERS = {
  "What is FAFSA and how do I start?": `**FAFSA** stands for Free Application for Federal Student Aid. It's a form you fill out online that tells the government — and colleges — how much financial help your family needs. Almost every type of college money (grants, loans, work-study) requires it.

Here's the most important thing: **it's completely free to fill out.** Never pay anyone to do it for you.

**How to start:**
- Go to **studentaid.gov** and create a free account
- FAFSA opens every **October 1st** for the following school year — submit as early as possible, aid is first-come first-served
- You'll need: your Social Security Number, your parent or guardian's tax info (from the previous year), and bank account balances
- If your family didn't file taxes, you can still submit — just select "will not file"

After you submit, you'll get a number called your **Student Aid Index (SAI)**. Colleges use that number to figure out your aid package. Lower number = more help.

**Your next step:** Go to studentaid.gov right now and create your account so you're ready when October 1st hits. Do you want me to walk you through what documents to gather first?`,

  "What scholarships can I apply for right now?": `Here are real scholarships you can apply to — most first-gen students don't know about half of these:

**Massachusetts-specific (free money for MA residents):**
- **MASSGrant Plus** — up to $1,900/year just for being an MA resident at an MA college. You apply automatically through FAFSA.
- **John & Abigail Adams Scholarship** — free tuition at any MA public college if you scored "Advanced" on MCAS. Check if you qualify!
- **MassEdCo Scholarships** — multiple awards, apply at massedco.org

**National scholarships worth knowing:**
- **QuestBridge** (questbridge.org) — full-ride scholarships to 50+ top colleges for high-achieving, low-income students. Apply in 10th or 11th grade.
- **Posse Foundation** (posse.org) — full-tuition leadership scholarships, Boston cohort. Highly competitive but life-changing.
- **Gates Scholarship** — covers full cost of attendance for minority students with strong records
- **Dell Scholars Program** — for students from low-income backgrounds who show "need, merit, and determination"
- **Coca-Cola Scholars** — $20,000 for 150 seniors nationally

**Pro tip:** Also search for *local* scholarships from community foundations, churches, and local businesses near you. Less competition = better odds.

What grade are you in? I can tell you exactly which ones to prioritize right now.`,

  "How do I write a college essay?": `The college essay is 650 words and it's your chance to show colleges who you actually are — not just your grades and activities.

**The most important thing:** Don't try to sound impressive. Admissions officers read thousands of essays about winning championships and mission trips. The essays that stand out feel *real*.

**What actually works:**
- A small, specific moment that reveals something true about you
- Something you've never told anyone but it shaped how you see the world
- A challenge you dealt with at home, in your neighborhood, or just in your own head
- Being first-gen *is* a story — the weight of being the first, what you've figured out on your own, what drives you

**The structure that works:**
1. Open with a scene — put the reader *in* a moment, don't summarize
2. Zoom out — what does this moment mean? what did you learn or realize?
3. Connect to who you are now and where you're going

**Common mistakes to avoid:**
- Starting with "I have always been passionate about..."
- Writing about a sports win or injury (way overdone)
- Trying to cover your whole life in 650 words
- Using words you'd never say out loud

**Your next step:** Write down 3 moments from the last 2 years that changed how you think — doesn't have to be dramatic. Pick the one that surprises you most and start there.

Want me to help you brainstorm based on your specific experiences?`,

  "What's the difference between a grant and a loan?": `This is one of the most important things to understand before college. Here's the simple version:

**Grant = free money. You never pay it back.**
**Loan = borrowed money. You pay it back with interest.**

**Types of grants:**
- **Pell Grant** — federal grant, up to $7,395/year if your family has financial need. Apply through FAFSA.
- **MASSGrant Plus** — Massachusetts state grant, up to $1,900/year for MA residents
- **Institutional grants** — money colleges give you from their own budget, often called a "scholarship" in your award letter

**Types of loans (if you need them):**
- **Subsidized loans** — the government pays the interest while you're in school. Best option if you need to borrow.
- **Unsubsidized loans** — interest builds up starting immediately, even while you're in school
- **Parent PLUS loans** — your parents borrow, not you. Higher interest rate.
- **Private loans** — from banks. Usually worst terms — avoid if you can.

**The golden rule:** Always use grants and scholarships first. Then work-study. Then federal loans. Private loans are a last resort.

When colleges send you an **award letter**, look carefully — they sometimes list loans *alongside* grants in a way that makes it look like all of it is "free." Subtract the loans out to see your real net price.

Want me to help you understand how to read a financial aid award letter when you get one?`,

  "Walk me through my college application timeline": `Here's exactly what to do and when — broken down by what's actually urgent:

## If you're in 11th grade right now:
- **Now → Spring:** Take SAT or ACT (aim for April or May). Khan Academy has free SAT prep at khanacademy.org/sat
- **October:** Take the PSAT/NMSQT — this qualifies you for National Merit Scholarships
- **Now:** Start building your college list (10-15 schools: some reach, some match, some safety)
- **By June:** Ask 2-3 teachers you're close with for recommendation letters — don't wait
- **Summer:** Draft your Common App essay. Create your account at commonapp.org.

## If you're in 12th grade right now:
- **October 1st:** FAFSA opens — submit it THE SAME DAY. This is the most important deadline.
- **November 1st:** Early Decision/Early Action applications due (if applying early)
- **December-January:** Regular Decision applications due (most are Jan 1 or Jan 15)
- **February-March:** CSS Profile due for private colleges that require it
- **April:** Most college decisions released. Compare financial aid packages carefully.
- **May 1st:** National Decision Day — you commit to your school

**The single most important thing:** Submit FAFSA as early as possible. Some aid is first-come, first-served and runs out.

What grade are you in? I can zoom in on exactly what you should be doing this month.`,

  "What is the Common App?": `The **Common Application** (commonapp.org) is one application that works for 1,000+ colleges — so instead of filling out a different form for each school, you fill it out once and send it to all of them.

**What's in it:**
- Your basic personal info
- A list of up to 10 activities (jobs, clubs, sports, family responsibilities — all count)
- Your personal essay (650 words, one of 7 prompts)
- School-specific supplements (short essays some colleges ask for)
- Recommendation letters from teachers and your counselor

**What it costs:**
- Free to create your account
- Most colleges charge $50-$85 to submit — **but fee waivers exist.** If your family qualifies for free/reduced lunch or you're low income, you can waive every fee automatically. Ask your counselor.

**First-gen tip:** There's a checkbox in the Common App that asks if you're a first-generation college student. **Check it.** Many colleges specifically recruit and support first-gen students — it helps your application and unlocks extra resources once you're admitted.

**Deadlines to know:**
- Early Decision/Action: usually **November 1st or November 15th**
- Regular Decision: usually **January 1st or January 15th**

**Your next step:** Go to commonapp.org and create your free account today — even if applications aren't open yet. Start filling in your activities list so you're not rushing later.

Want help figuring out what to put in your activities list?`,
}

export default function ChatLayout({ profile }) {
  const [messages, setMessages] = useState([WELCOME_MESSAGE(profile)])
  // Pre-populate roadmap immediately from local data — no network needed
  const [roadmapTasks, setRoadmapTasks] = useState(() => getDefaultTasks(profile.grade))
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loading, setLoading] = useState(false)

  // Try to refresh from server (may add extra tasks), but local data is already shown
  useEffect(() => {
    fetch('/api/roadmap/init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile })
    })
      .then(r => r.json())
      .then(data => {
        if (data.tasks) setRoadmapTasks(data.tasks)
      })
      .catch(() => { /* silently use local fallback */ })
  }, [profile])

  async function sendMessage(text) {
    const userMsg = { role: 'user', content: text }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)

    // Check for a pre-written answer first — instant, no API call
    const quickAnswer = QUICK_ANSWERS[text]
    if (quickAnswer) {
      setMessages([...newMessages, { role: 'assistant', content: quickAnswer }])
      return
    }

    // Fall through to live API for anything else
    setLoading(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.filter(m => m.role !== 'system'),
          profile
        })
      })

      const data = await res.json()

      if (data.error) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `Hmm, I ran into an issue: ${data.error}. Try again in a moment!`
        }])
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.message }])
        if (data.roadmapItems && data.roadmapItems.length > 0) {
          setRoadmapTasks(prev => {
            const existingIds = new Set(prev.map(t => t.id))
            const newTasks = data.roadmapItems.filter(t => !existingIds.has(t.id))
            return [...prev, ...newTasks]
          })
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I couldn't connect to the server. Make sure the backend is running!"
      }])
    } finally {
      setLoading(false)
    }
  }

  function toggleTask(id) {
    setRoadmapTasks(prev =>
      prev.map(t => t.id === id ? { ...t, done: !t.done } : t)
    )
  }

  return (
    <div className={styles.layout}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>🧭 ClearPath</span>
          <span className={styles.profileBadge}>
            {profile.name} · {profile.grade} grade
          </span>
        </div>
        <button
          className={styles.sidebarToggle}
          onClick={() => setSidebarOpen(o => !o)}
          title="Toggle roadmap"
        >
          {sidebarOpen ? '📋 Hide Roadmap' : '📋 My Roadmap'}
        </button>
      </header>

      {/* Main */}
      <div className={styles.main}>
        <ChatWindow
          messages={messages}
          onSend={sendMessage}
          loading={loading}
          profile={profile}
        />
        {sidebarOpen && (
          <Roadmap
            tasks={roadmapTasks}
            onToggle={toggleTask}
            profile={profile}
          />
        )}
      </div>
    </div>
  )
}
