"use client";
import { useState, useRef } from "react";

const PRESET_ROLES = [
  "Embedded Systems Engineer",
  "AI / Machine Learning Engineer",
  "Full-Stack Web Developer",
  "Cybersecurity Analyst",
  "SEO & Content Strategist",
  "Data Analyst",
];

const LEVELS = ["Intern / Fresher", "Junior (1-2 yrs)", "Mid-Level", "Senior"];

export default function Home() {
  const [step, setStep] = useState("setup"); // setup | interview | scorecard
  const [role, setRole] = useState("AI / Machine Learning Engineer");
  const [level, setLevel] = useState("Intern / Fresher");
  const [skills, setSkills] = useState("");
  const [totalQuestions, setTotalQuestions] = useState(3);

  const [currentQNum, setCurrentQNum] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentTopic, setCurrentTopic] = useState("");
  const [lastFeedback, setLastFeedback] = useState("");
  const [answer, setAnswer] = useState("");
  const [history, setHistory] = useState([]);

  const [scorecard, setScorecard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [error, setError] = useState("");
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef(null);

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice input sirf Google Chrome ya Microsoft Edge mein chalta hai.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    setError("");
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setAnswer((prev) => (prev ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()));
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const startInterview = async () => {
    if (!role.trim()) {
      setError("Please pehle koi Job Role select ya type karein.");
      return;
    }

    setError("");
    setLoading(true);
    setLoadingText("AI Interviewer aapke liye pehla sawal tayyar kar raha hai...");

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "next_question",
          role,
          level,
          skills,
          history: [],
          questionNumber: 1,
          totalQuestions,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start interview");

      setHistory([]);
      setCurrentQNum(1);
      setCurrentQuestion(data.question);
      setCurrentTopic(data.topic || "Interview");
      setLastFeedback("");
      setAnswer("");
      setStep("interview");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNextOrFinish = async () => {
    if (!answer.trim()) {
      setError("Please jawab type karein ya Mic button se bolein.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    setError("");
    const updatedHistory = [
      ...history,
      { question: currentQuestion, topic: currentTopic, answer: answer.trim() },
    ];
    setHistory(updatedHistory);

    if (currentQNum < totalQuestions) {
      setLoading(true);
      setLoadingText("Jawab check ho raha hai aur agla sawal aa raha hai...");

      try {
        const res = await fetch("/api/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "next_question",
            role,
            level,
            skills,
            history: updatedHistory,
            questionNumber: currentQNum + 1,
            totalQuestions,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Next question error");

        setCurrentQNum(currentQNum + 1);
        setCurrentQuestion(data.question);
        setCurrentTopic(data.topic || "Technical");
        setLastFeedback(data.lastFeedback || "");
        setAnswer("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      setLoadingText("Aapka Live Executive Scorecard generate ho raha hai...");

      try {
        const res = await fetch("/api/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "evaluate",
            role,
            level,
            skills,
            history: updatedHistory,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Evaluation failed");

        setScorecard(data);
        setStep("scorecard");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const resetAll = () => {
    setStep("setup");
    setScorecard(null);
    setHistory([]);
    setAnswer("");
    setLastFeedback("");
    setError("");
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-emerald-400 border-emerald-500/40 bg-emerald-500/10";
    if (score >= 60) return "text-amber-400 border-amber-500/40 bg-amber-500/10";
    return "text-rose-400 border-rose-500/40 bg-rose-500/10";
  };

  const getBarColor = (score) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 60) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500/30">
      {/* Top Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur sticky top-0 z-10 print:hidden">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center font-bold text-slate-950 shadow-lg shadow-indigo-500/20">
              AI
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight leading-none">
                Mockify<span className="text-indigo-400">AI</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Interactive AI Mock Interviewer & Scorecard
              </p>
            </div>
          </div>

          {step !== "setup" && (
            <button
              onClick={resetAll}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition cursor-pointer"
            >
              Restart
            </button>
          )}
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* STEP 1: SETUP SCREEN */}
        {step === "setup" && (
          <div className="space-y-8">
            <div className="text-center space-y-3">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                Powered by Gemini AI
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-indigo-100 to-cyan-300 bg-clip-text text-transparent">
                Practice Your Next Interview Live
              </h2>
              <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
                Job role select karein, text ya voice se jawab dein, aur foran apna technical,
                clarity, aur confidence scorecard haasil karein.
              </p>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
              {/* Role Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-200">
                  1. Target Job Role
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_ROLES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRole(preset)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        role === preset
                          ? "bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-500/20"
                          : "bg-slate-800/70 border-slate-700 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Ya koi bhi custom role likhein (e.g. React Developer)..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Level & Question Count */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2.5">
                  <label className="block text-sm font-semibold text-slate-200">
                    2. Experience Level
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                          level === lvl
                            ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                            : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="block text-sm font-semibold text-slate-200">
                    3. Interview Length
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { count: 3, label: "3 Questions (Quick Demo)" },
                      { count: 5, label: "5 Questions (Full Test)" },
                    ].map((opt) => (
                      <button
                        key={opt.count}
                        type="button"
                        onClick={() => setTotalQuestions(opt.count)}
                        className={`px-3 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                          totalQuestions === opt.count
                            ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                            : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Skills / CV Summary */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-200">
                  4. Skills ya CV Summary <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. C++, Python, ESP32, Machine Learning, Next.js, Linux..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <button
                onClick={startInterview}
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? loadingText : "Start AI Interview →"}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: INTERVIEW SCREEN */}
        {step === "interview" && (
          <div className="space-y-6">
            {/* Progress Header */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Role: <strong className="text-slate-200">{role}</strong> ({level})
              </span>
              <span className="font-semibold text-indigo-300">
                Question {currentQNum} of {totalQuestions}
              </span>
            </div>

            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${(currentQNum / totalQuestions) * 100}%` }}
              />
            </div>

            {/* Instant Feedback on Previous Answer */}
            {lastFeedback && (
              <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-200 text-sm">
                <span className="font-semibold text-indigo-300">Previous Answer Note: </span>
                {lastFeedback}
              </div>
            )}

            {/* Question Card */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  {currentTopic}
                </span>
                <span className="text-xs text-slate-500">AI Interviewer</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold text-white leading-relaxed">
                {currentQuestion}
              </h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-slate-400">
                    Your Answer
                  </label>
                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      isListening
                        ? "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
                        : "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    <span>{isListening ? "● Listening... (Stop)" : "🎙 Speak Answer"}</span>
                  </button>
                </div>

                <textarea
                  rows={5}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={loading}
                  placeholder="Apna jawab yahan likhein ya 'Speak Answer' par click karke bolein..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 p-4 text-sm text-white focus:outline-none focus:border-indigo-500"
                />

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-slate-500">
                    Words: {answer.trim() ? answer.trim().split(/\s+/).length : 0}
                  </span>

                  <button
                    onClick={handleNextOrFinish}
                    disabled={loading}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition disabled:opacity-50 cursor-pointer"
                  >
                    {loading
                      ? loadingText
                      : currentQNum < totalQuestions
                      ? "Submit & Next Question →"
                      : "Finish & View Scorecard ★"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: LIVE SCORECARD */}
        {step === "scorecard" && scorecard && (
          <div className="space-y-6">
            {/* Hero Score Banner */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
              <div className="space-y-2 text-center sm:text-left">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Final Interview Evaluation • {role}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {scorecard.verdict}
                </h2>
                <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
                  {scorecard.summary}
                </p>
              </div>

              <div
                className={`w-32 h-32 shrink-0 rounded-full border-4 flex flex-col items-center justify-center ${getScoreColor(
                  scorecard.overallScore
                )}`}
              >
                <span className="text-4xl font-extrabold">{scorecard.overallScore}</span>
                <span className="text-xs opacity-80">out of 100</span>
              </div>
            </div>

            {/* 3 Metrics Bars */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: "Technical Accuracy", value: scorecard.metrics?.technical ?? 0 },
                { label: "Communication Clarity", value: scorecard.metrics?.clarity ?? 0 },
                { label: "Confidence & Depth", value: scorecard.metrics?.confidence ?? 0 },
              ].map((m) => (
                <div
                  key={m.label}
                  className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300 font-medium">{m.label}</span>
                    <span className="font-bold text-white">{m.value}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getBarColor(m.value)}`}
                      style={{ width: `${m.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Strengths & Improvements */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-emerald-500/5 border border-emerald-500/25 rounded-xl p-5 space-y-3">
                <h3 className="font-bold text-emerald-400 text-sm uppercase tracking-wide">
                  ✓ Key Strengths
                </h3>
                <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
                  {(scorecard.strengths || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-amber-500/5 border border-amber-500/25 rounded-xl p-5 space-y-3">
                <h3 className="font-bold text-amber-400 text-sm uppercase tracking-wide">
                  ⚡ Areas to Improve
                </h3>
                <ul className="space-y-2 text-sm text-slate-200 list-disc list-inside">
                  {(scorecard.improvements || []).map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Question-by-Question Review */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
              <h3 className="font-bold text-lg text-white">Question-by-Question Breakdown</h3>
              <div className="space-y-4">
                {(scorecard.questionReviews || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-semibold text-sm text-white">
                        Q{idx + 1}. {item.question}
                      </p>
                      <span className="shrink-0 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {item.score}/10
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      <strong className="text-slate-300">Feedback:</strong> {item.feedback}
                    </p>
                    <p className="text-xs text-cyan-300/90">
                      <strong>Pro Tip:</strong> {item.betterAnswer}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 justify-end print:hidden">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-sm font-medium text-slate-200 transition cursor-pointer"
              >
                Save / Print Report (PDF)
              </button>
              <button
                onClick={resetAll}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-sm font-semibold text-white transition cursor-pointer"
              >
                Start New Interview
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}