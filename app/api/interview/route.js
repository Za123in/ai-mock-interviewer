import { NextResponse } from "next/server";
async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY missing hai. .env.local file mein key add karke server restart karein.");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: "application/json",
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "Gemini API error aa gaya.");
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = rawText.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { action, role, level, skills, history = [], questionNumber = 1, totalQuestions = 5 } = body;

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

      const result = await callGemini(prompt);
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

      const result = await callGemini(prompt);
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
