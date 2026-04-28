// Vercel serverless function — /api/chat
import OpenAI from "openai"
import { retrieveRelevantDocs, getDocsByIds } from "../server/knowledge.js"

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

function buildSystemPrompt(profile, relevantDocs) {
  const profileStr = profile ? `
Student Profile:
- Name: ${profile.name || "Student"}
- Grade: ${profile.grade || "Unknown"}
- Location: ${profile.location || "Massachusetts"}
- Interests: ${profile.interests || "Not specified"}
- First-generation college student: Yes
` : ""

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

After answering, if you have concrete tasks to add, include this JSON block at the very end:
<roadmap>
[
  {"id": "unique_id", "task": "Short task description", "category": "fafsa|scholarships|application|testing|general", "priority": "high|medium|low", "done": false}
]
</roadmap>

Only include <roadmap> when you have specific new tasks. Don't add vague tasks.

Knowledge base:
${docsStr}

Remember: You are their guide, not just an information bot. Make them feel capable and supported.`
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" })
  }

  const { messages, profile } = req.body

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "messages array required" })
  }

  const latestUserMsg = messages.filter(m => m.role === "user").slice(-1)[0]?.content || ""
  const docIds = retrieveRelevantDocs(latestUserMsg, profile || {})
  const relevantDocs = getDocsByIds(docIds)
  const systemPrompt = buildSystemPrompt(profile, relevantDocs)

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "system", content: systemPrompt }, ...messages],
      temperature: 0.7,
      max_tokens: 800,
    })

    const responseText = completion.choices[0].message.content
    let roadmapItems = null
    const roadmapMatch = responseText.match(/<roadmap>([\s\S]*?)<\/roadmap>/)
    if (roadmapMatch) {
      try { roadmapItems = JSON.parse(roadmapMatch[1].trim()) } catch (e) { }
    }

    const cleanText = responseText.replace(/<roadmap>[\s\S]*?<\/roadmap>/, "").trim()
    res.json({ message: cleanText, roadmapItems, sourceDocs: relevantDocs.map(d => d.title) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
