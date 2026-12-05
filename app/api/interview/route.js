import { NextResponse } from "next/server";

let cachedModel = null;

function extractJSON(rawText) {
  const cleaned = rawText.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("Invalid response format received from evaluation engine.");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function getAvailableModels(apiKey) {
  const res = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error?.message || "API key verification failed.");
  }

  const excluded =
    /whisper|tts|audio|speech|guard|safeguard|moderation|embed|rerank|playai|orpheus|transcri/i;

  const chatModels = (data.data || [])
    .filter((m) => m.id && m.active !== false && !excluded.test(m.id))
    .map((m) => m.id);

  const priority = [
    "llama-4",
    "llama-3.3",
    "qwen",
    "gpt-oss",
    "llama",
    "kimi",
    "gemma",
    "deepseek",
    "mixtral",
  ];

  chatModels.sort((a, b) => {
    const pa = priority.findIndex((p) => a.toLowerCase().includes(p));
    const pb = priority.findIndex((p) => b.toLowerCase().includes(p));
    return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
  });

  if (!chatModels.length) {
    throw new Error("No active language models available.");
  }

  return chatModels.slice(0, 6);
}

async function callAI(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is missing. Add it to your environment variables."
    );
  }

  const candidates = cachedModel
    ? [cachedModel]
    : await getAvailableModels(apiKey);

  let lastError = "Service temporarily unavailable.";

  for (const model of candidates) {
    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.65,
            messages: [
              {
                role: "system",
                content:
                  "You are a principal engineering interviewer at a top technology firm. Respond ONLY with a valid JSON object. No markdown fences or extra commentary.",
              },
              { role: "user", content: prompt },
            ],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        lastError = data?.error?.message || lastError;
        if (cachedModel === model) cachedModel = null;
        continue;
      }

      const rawText = data?.choices?.[0]?.message?.content || "";
      const parsed = extractJSON(rawText);
      cachedModel = model;
      return parsed;
    } catch (err) {
      lastError = err.message || lastError;
      if (cachedModel === model) cachedModel = null;
    }
  }

  throw new Error(lastError);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      action,
      role,
      level,
      skills,
      interviewerName = "Sarah Jenkins",
      history = [],
      questionNumber = 1,
      totalQuestions = 5,
    } = body;

    if (action === "next_question") {
      const historyText = history.length
        ? history
            .map(
              (item, idx) =>
                `Q${idx + 1} [${item.topic}]: ${item.question}\nCandidate Verbal/Text Answer: ${item.answer}${
                  item.code ? `\nCandidate Code/Notes:\n${item.code}` : ""
                }`
            )
            .join("\n\n")
        : "Session just started. No previous questions.";

      const prompt = `
You are ${interviewerName}, conducting a realistic 1-on-1 technical interview.
Target Position: ${role}
Seniority Level: ${level}
Candidate Focus Areas: ${skills || "Standard core competencies for this role"}
Current Round: Question ${questionNumber} of ${totalQuestions}

Conversation Transcript So Far:
${historyText}

Instructions:
1. Ask ONE sharp, natural, spoken-style interview question (max 2 sentences). Sound like a real human engineering leader—avoid robotic phrasing.
2. Adaptive Follow-Up Rule: If the candidate's previous answer was vague, overly brief, or missed an edge case, ask a natural follow-up cross-question probing their previous answer. Otherwise, move to a fresh core competency.
3. In "lastFeedback", write a concise 1-sentence internal panelist observation on their previous answer (or "" if Question 1).
4. In "topic", provide a crisp 2-word competency tag (e.g., "System Architecture", "Core Fundamentals", "Edge Cases", "Production Tradeoffs").

Return STRICT JSON:
{
  "question": "Your spoken interview question",
  "topic": "Competency Tag",
  "lastFeedback": "Brief observation or empty string"
}
`;

      const result = await callAI(prompt);
      return NextResponse.json(result);
    }

    if (action === "evaluate") {
      const transcript = history
        .map(
          (item, idx) =>
            `Q${idx + 1} [${item.topic}]: ${item.question}\nCandidate Answer: ${item.answer}${
              item.code ? `\nCandidate Code/Scratchpad:\n${item.code}` : ""
            }`
        )
        .join("\n\n");

      const prompt = `
You are the Hiring Committee Chair reviewing the completed interview transcript for ${role} (${level}).
Candidate Focus Areas: ${skills || "Not specified"}

Transcript:
${transcript}

Grade strictly and realistically like a real hiring committee. Short, generic, or incorrect answers must receive low scores (20-50). Strong, structured answers with concrete tradeoffs receive 80-95.

Return STRICT JSON:
{
  "overallScore": 76,
  "verdict": "Strong Hire | Hire | Lean Hire | No Hire",
  "summary": "2-3 sentence executive hiring committee summary.",
  "metrics": {
    "technical": 78,
    "problemSolving": 74,
    "clarity": 80,
    "structure": 72,
    "confidence": 77
  },
  "strengths": ["Concrete strength 1", "Concrete strength 2", "Concrete strength 3"],
  "improvements": ["Actionable gap 1", "Actionable gap 2", "Actionable gap 3"],
  "questionReviews": [
    {
      "question": "Exact question asked",
      "score": 8,
      "feedback": "Specific critique of what worked and what was missing.",
      "betterAnswer": "How a top 1% candidate structures the ideal answer."
    }
  ]
}
`;

      const result = await callAI(prompt);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid request action." }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Unexpected server error." },
      { status: 500 }
    );
  }
}
