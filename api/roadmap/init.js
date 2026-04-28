// Vercel serverless function — /api/roadmap/init
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" })
  }

  const { profile } = req.body

  const gradeRoadmaps = {
    "9th": [
      { id: "9_gpa",        task: "Focus on grades — GPA counts from 9th grade",         category: "general",      priority: "high",   done: false },
      { id: "9_counselor",  task: "Introduce yourself to your school counselor",          category: "general",      priority: "high",   done: false },
      { id: "9_activities", task: "Join 1-2 clubs or activities you actually enjoy",      category: "general",      priority: "medium", done: false },
      { id: "9_tisp",       task: "Look into BU TISP — free summer college-prep program", category: "general",      priority: "medium", done: false },
      { id: "9_list",       task: "Start a doc tracking your activities and awards",      category: "application",  priority: "medium", done: false },
    ],
    "10th": [
      { id: "10_psat",       task: "Take the PSAT 10 this October (free practice)",           category: "testing",     priority: "high",   done: false },
      { id: "10_counselor",  task: "Meet with counselor to discuss early college plans",      category: "general",     priority: "high",   done: false },
      { id: "10_summer",     task: "Apply to a college summer program (TISP, QuestBridge…)",  category: "general",     priority: "high",   done: false },
      { id: "10_explore",    task: "Explore 5-10 colleges online that interest you",          category: "application", priority: "medium", done: false },
      { id: "10_activities", task: "Update your activities log",                              category: "application", priority: "low",    done: false },
    ],
    "11th": [
      { id: "11_psat",        task: "Take PSAT/NMSQT in October (National Merit qualifier)",   category: "testing",      priority: "high",   done: false },
      { id: "11_sat",         task: "Take SAT or ACT in spring — aim for April or May",        category: "testing",      priority: "high",   done: false },
      { id: "11_college_list",task: "Build your college list — 10-15 schools across 3 tiers",  category: "application",  priority: "high",   done: false },
      { id: "11_recs",        task: "Ask 2-3 teachers for recommendation letters by June",     category: "application",  priority: "high",   done: false },
      { id: "11_questbridge", task: "Research QuestBridge — apply in September of senior yr",  category: "scholarships", priority: "high",   done: false },
      { id: "11_essay",       task: "Brainstorm Common App essay topics this summer",          category: "application",  priority: "medium", done: false },
      { id: "11_fafsa_prep",  task: "Gather FAFSA documents: taxes, SSN, bank info",          category: "fafsa",        priority: "medium", done: false },
    ],
    "12th": [
      { id: "12_fafsa",       task: "Submit FAFSA on Oct 1 when it opens — do it first",     category: "fafsa",        priority: "high",   done: false },
      { id: "12_essay",       task: "Finalize your personal essay (650 words max)",           category: "application",  priority: "high",   done: false },
      { id: "12_common_app",  task: "Submit Common App — Nov 1 Early or Jan 1 Regular",      category: "application",  priority: "high",   done: false },
      { id: "12_recs",        task: "Confirm all recommendation letters are submitted",       category: "application",  priority: "high",   done: false },
      { id: "12_scholarships",task: "Apply to at least 5 outside scholarships",              category: "scholarships", priority: "high",   done: false },
      { id: "12_css",         task: "Submit CSS Profile to private colleges that require it", category: "fafsa",        priority: "high",   done: false },
      { id: "12_massgrant",   task: "Submit FAFSA by May 1 for MA MASSGrant Plus",           category: "fafsa",        priority: "medium", done: false },
      { id: "12_compare",     task: "Compare financial aid award letters when they arrive",   category: "fafsa",        priority: "medium", done: false },
    ],
  }

  const grade = profile?.grade || "11th"
  const tasks = gradeRoadmaps[grade] || gradeRoadmaps["11th"]
  res.json({ tasks })
}
