import { NextResponse } from "next/server";

let cachedModel = null;

function extractJSON(rawText) {
  const cleaned = rawText.replace(/```json|```/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI ne valid JSON return nahi kiya.");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function getAvailableModels(apiKey) {
  const res = await fetch("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error?.message || "Groq API key check karein.");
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
    throw new Error("Aapke Groq account mein koi active chat model nahi mila.");
  }

  return chatModels.slice(0, 6);
}

async function callAI(prompt) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY missing hai. Vercel Environment Variables mein key add karke redeploy karein."
    );
  }

  const candidates = cachedModel
    ? [cachedModel]
    : await getAvailableModels(apiKey);

  let lastError = "Groq AI error aa gaya.";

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
            temperature: 0.7,
            messages: [
              {
                role: "system",
                content:
                  "You are an expert technical interviewer. Respond ONLY with a valid JSON object. Do not include markdown, explanations, or extra text outside the JSON.",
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
      history = [],
      questionNumber = 1,
      totalQuestions = 5,
    } = body;

    if (action === "next_question") {
      const historyText = history.length
        ? history
            .map(
              (item, idx) =>
                `Q${idx + 1}: ${item.question}\nCandidate Answer: ${item.answer}`
            )
            .join("\n\n")
        : "No previous questions yet.";

      const prompt = `
You are an expert technical interviewer conducting a live mock interview.
Role: ${role}
Experience Level: ${level}
Candidate Skills/Background: ${skills || "General for this role"}
Current Progress: Question ${questionNumber} of ${totalQuestions}

Previous Q&A:
${historyText}

Instructions:
1. Ask ONE crisp, realistic, role-specific interview question (do not repeat previous questions).
2. Keep the question clear and practical (1-2 sentences max).
3. If there is a previous answer, provide a short 1-sentence constructive feedback on the candidate's last answer in "lastFeedback". Otherwise set "lastFeedback" to "".
4. Provide a short 1-word or 2-word topic badge in "topic" (e.g., "System Design", "Problem Solving", "Core Concepts").

Return STRICT JSON in this exact format:
{
  "question": "Your interview question here",
  "topic": "Topic Name",
  "lastFeedback": "Brief feedback on previous answer or empty string"
}
`;

      const result = await callAI(prompt);
      return NextResponse.json(result);
    }

    if (action === "evaluate") {
      const transcript = history
        .map(
          (item, idx) =>
            `Q${idx + 1}: ${item.question}\nCandidate Answer: ${item.answer}`
        )
        .join("\n\n");

      const prompt = `
You are a senior hiring manager evaluating a completed mock interview.
Role: ${role}
Experience Level: ${level}
Candidate Skills/Background: ${skills || "Not provided"}

Full Interview Transcript:
${transcript}

Evaluate honestly and fairly. If answers are very short, blank, or irrelevant, give realistically low scores.
Return STRICT JSON in this exact format:
{
  "overallScore": 78,
  "verdict": "Strong Hire | Hire | Borderline | Needs Improvement",
  "summary": "2-3 sentence professional overall evaluation.",
  "metrics": {
    "technical": 80,
    "clarity": 75,
    "confidence": 79
  },
  "strengths": ["Point 1", "Point 2", "Point 3"],
  "improvements": ["Point 1", "Point 2", "Point 3"],
  "questionReviews": [
    {
      "question": "Exact question text",
      "score": 8,
      "feedback": "Short critique of the candidate's answer.",
      "betterAnswer": "Concise ideal key points they should have mentioned."
    }
  ]
}
`;

      const result = await callAI(prompt);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server par koi masla aa gaya." },
      { status: 500 }
    );
  }
}
