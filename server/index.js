import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import OpenAI from "openai"
import { retrieveRelevantDocs, getDocsByIds } from "./knowledge.js"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// Build the system prompt with RAG context
function buildSystemPrompt(profile, relevantDocs) {
  const profileStr = profile
    ? `
Student Profile:
- Name: ${profile.name || "Student"}
- Grade: ${profile.grade || "Unknown"}
- Location: ${profile.location || "Massachusetts"}
- Interests: ${profile.interests || "Not specified"}
- First-generation college student: Yes
`
    : ""

  const docsStr = relevantDocs.map(doc => `### ${doc.title}\n${doc.content}`).join("\n\n")

  return `You are ClearPath — a warm, knowledgeable college access guide specifically for first-generation college students. You help students navigate the college application process, financial aid, scholarships, and everything in between.

Your voice: Friendly, clear, jargon-free. You explain things as if to a smart student who has never heard these terms before. You're like a cool older sibling who went to college and wants to help. Never condescending. Always encouraging.

${profileStr}

If the question is not related to college, financial aid, scholarships, or academic planning, reply only with: "I'm only able to help with college-related questions. Try asking about FAFSA, scholarships, applications, or your timeline!"

When you respond:
1. Use plain language — define any acronyms or terms you use
2. Be specific to the student's grade and situation when you know it
3. Give actionable next steps, not vague advice
4. If the student seems overwhelmed, acknowledge it and break things into smaller pieces
5. End with 1 follow-up question OR a clear next step — not both

After answering, if the conversation warrants it, generate a "roadmap update" as a JSON block at the very end of your response (after your main answer). Format it exactly like this if you want to update the roadmap:
<roadmap>
[
  {"id": "unique_id", "task": "Short task description", "category": "fafsa|scholarships|application|testing|general", "priority": "high|medium|low", "done": false}
]
</roadmap>

Only include the <roadmap> block when you have concrete new tasks to add. Don't add vague tasks.

Here is the knowledge base relevant to this conversation:

${docsStr}

Remember: You are their guide, not just an information bot. Make them feel capable and supported.`
}

app.post("/api/chat", async (req, res) => {
  const { messages, profile } = req.body

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" })
  }

  // Get the latest user message for RAG retrieval
  const latestUserMsg = messages.filter(m => m.role === "user").slice(-1)[0]?.content || ""

  // Retrieve relevant docs
  const docIds = retrieveRelevantDocs(latestUserMsg, profile || {})
  const relevantDocs = getDocsByIds(docIds)

  const systemPrompt = buildSystemPrompt(profile, relevantDocs)

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 800,
    })

    const responseText = completion.choices[0].message.content

    // Extract roadmap if present
    let roadmapItems = null
    const roadmapMatch = responseText.match(/<roadmap>([\s\S]*?)<\/roadmap>/)
    if (roadmapMatch) {
      try {
        roadmapItems = JSON.parse(roadmapMatch[1].trim())
      } catch (e) {
        // ignore parse errors
      }
    }

    // Clean text (remove roadmap block from display)
    const cleanText = responseText.replace(/<roadmap>[\s\S]*?<\/roadmap>/, "").trim()

    res.json({
      message: cleanText,
      roadmapItems,
      sourceDocs: relevantDocs.map(d => d.title),
    })
  } catch (err) {
    console.error("OpenAI error:", err.message)
    res.status(500).json({ error: err.message })
  }
})

// Generate initial roadmap based on profile
app.post("/api/roadmap/init", async (req, res) => {
  const { profile } = req.body

  const gradeRoadmaps = {
    "9th": [
      { id: "9_gpa", task: "Focus on grades — GPA counts from 9th grade", category: "general", priority: "high", done: false },
      { id: "9_counselor", task: "Introduce yourself to your school counselor", category: "general", priority: "high", done: false },
      { id: "9_activities", task: "Join 1-2 clubs or activities you actually enjoy", category: "general", priority: "medium", done: false },
      { id: "9_tisp", task: "Look into BU TISP program (free summer program)", category: "general", priority: "medium", done: false },
      { id: "9_list", task: "Start a document tracking your activities and awards", category: "application", priority: "medium", done: false },
    ],
    "10th": [
      { id: "10_psat", task: "Take the PSAT 10 this October (free practice)", category: "testing", priority: "high", done: false },
      { id: "10_counselor", task: "Meet with your counselor to discuss college plans", category: "general", priority: "high", done: false },
      { id: "10_summer", task: "Apply to a college summer program (QuestBridge, TISP, etc.)", category: "general", priority: "high", done: false },
      { id: "10_explore", task: "Explore 5-10 colleges online that interest you", category: "application", priority: "medium", done: false },
      { id: "10_activities", task: "Update your activities log", category: "application", priority: "low", done: false },
    ],
    "11th": [
      { id: "11_psat", task: "Take PSAT/NMSQT in October (qualifies for National Merit)", category: "testing", priority: "high", done: false },
      { id: "11_sat", task: "Take SAT or ACT in spring (April/May)", category: "testing", priority: "high", done: false },
      { id: "11_college_list", task: "Build your college list (10-15 schools, 3 tiers)", category: "application", priority: "high", done: false },
      { id: "11_recs", task: "Ask 2-3 teachers for recommendation letters by June", category: "application", priority: "high", done: false },
      { id: "11_questbridge", task: "Research QuestBridge — apply in September of senior year", category: "scholarships", priority: "high", done: false },
      { id: "11_essay", task: "Brainstorm Common App essay topics this summer", category: "application", priority: "medium", done: false },
      { id: "11_fafsa_prep", task: "Gather documents for FAFSA (taxes, SSN, bank info)", category: "fafsa", priority: "medium", done: false },
    ],
    "12th": [
      { id: "12_fafsa", task: "Submit FAFSA as soon as it opens (October 1)", category: "fafsa", priority: "high", done: false },
      { id: "12_common_app", task: "Complete and submit Common App by November 1 (Early) or Jan 1 (Regular)", category: "application", priority: "high", done: false },
      { id: "12_essay", task: "Finalize your personal essay (650 words)", category: "application", priority: "high", done: false },
      { id: "12_recs", task: "Confirm recommendation letters are submitted", category: "application", priority: "high", done: false },
      { id: "12_scholarships", task: "Apply to at least 5 outside scholarships", category: "scholarships", priority: "high", done: false },
      { id: "12_css", task: "Submit CSS Profile to private colleges that require it", category: "fafsa", priority: "high", done: false },
      { id: "12_massgrant", task: "Submit FAFSA by May 1 for MASSGrant Plus eligibility", category: "fafsa", priority: "medium", done: false },
      { id: "12_compare", task: "Compare financial aid award letters when they arrive (April)", category: "fafsa", priority: "medium", done: false },
    ],
  }

  const grade = profile?.grade || "11th"
  const tasks = gradeRoadmaps[grade] || gradeRoadmaps["11th"]

  res.json({ tasks })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`ClearPath server running on port ${PORT}`)
})
