"use client";

import { useState, useRef, useEffect } from "react";

const PRESET_ROLES = [
  "Embedded Systems Engineer",
  "AI / Machine Learning Engineer",
  "Full-Stack Web Developer",
  "Cybersecurity Analyst",
  "SEO & Content Strategist",
  "Data Analyst",
];

const LEVELS = ["Intern / Fresher", "Junior (1-2 yrs)", "Mid-Level", "Senior"];

const INTERVIEWERS = [
  {
    id: "sarah",
    name: "Sarah Jenkins",
    title: "Senior Engineering Lead",
    gender: "female",
    accentColor: "#065F46",
    suitColor: "#1E293B",
    hairColor: "#271811",
    skinColor: "#F2C6A0",
  },
  {
    id: "david",
    name: "David Vance",
    title: "Principal Systems Architect",
    gender: "male",
    accentColor: "#1E3A8A",
    suitColor: "#18181B",
    hairColor: "#1F2937",
    skinColor: "#E8B892",
  },
];

function InterviewerAvatar({ persona, isSpeaking, isListening }) {
  const [mouthStep, setMouthStep] = useState(0);
  const [isBlinking, setIsBlinking] = useState(false);

  // Natural eye blinking
  useEffect(() => {
    const blinkTimer = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 3400);
    return () => clearInterval(blinkTimer);
  }, []);

  // Dynamic lip-sync mouth movement while speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthStep(0);
      return;
    }
    const talkTimer = setInterval(() => {
      setMouthStep((prev) => (prev + 1) % 4);
    }, 125);
    return () => clearInterval(talkTimer);
  }, [isSpeaking]);

  const mouthHeights = [2, 8, 5, 11];
  const mouthWidths = [16, 13, 18, 12];
  const currentMouthH = isSpeaking ? mouthHeights[mouthStep] : 2;
  const currentMouthW = isSpeaking ? mouthWidths[mouthStep] : 16;

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Subtle audio-reactive ring */}
      <div
        className={`relative w-44 h-44 sm:w-52 sm:h-52 rounded-full flex items-center justify-center transition-all duration-300 ${
          isSpeaking
            ? "ring-4 ring-emerald-400/70 shadow-[0_0_40px_rgba(16,185,129,0.28)] scale-[1.02]"
            : isListening
            ? "ring-4 ring-amber-400/70 shadow-[0_0_30px_rgba(251,191,36,0.2)]"
            : "ring-2 ring-white/15"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 35%, #2B3340 0%, #161B22 100%)",
        }}
      >
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full rounded-full overflow-hidden"
        >
          {/* Studio Backdrop Subtle Light */}
          <circle cx="100" cy="85" r="72" fill="#334155" opacity="0.35" />

          {/* Back Hair for Female Persona */}
          {persona.gender === "female" && (
            <path
              d="M52 82 C48 135, 52 168, 66 180 L134 180 C148 168, 152 135, 148 82 Z"
              fill={persona.hairColor}
            />
          )}

          {/* Shoulders / Suit Jacket */}
          <path
            d="M32 200 C36 156, 62 144, 100 144 C138 144, 164 156, 168 200 Z"
            fill={persona.suitColor}
          />

          {/* Inner Crisp White Shirt */}
          <path d="M82 144 L100 176 L118 144 Z" fill="#F8FAFC" />

          {/* Tie for Male Persona */}
          {persona.gender === "male" && (
            <path d="M96 152 L104 152 L106 185 L100 192 L94 185 Z" fill="#065F46" />
          )}

          {/* Neck */}
          <rect
            x="88"
            y="122"
            width="24"
            height="28"
            rx="10"
            fill={persona.skinColor}
          />
          <path
            d="M88 128 Q100 137 112 128 L112 136 Q100 144 88 136 Z"
            fill="#000000"
            opacity="0.1"
          />

          {/* Ears */}
          <ellipse cx="64" cy="96" rx="6" ry="10" fill={persona.skinColor} />
          <ellipse cx="136" cy="96" rx="6" ry="10" fill={persona.skinColor} />

          {/* Head / Face */}
          <path
            d="M66 78 C66 48, 134 48, 134 78 C134 114, 120 132, 100 132 C80 132, 66 114, 66 78 Z"
            fill={persona.skinColor}
          />

          {/* Front Hair */}
          {persona.gender === "female" ? (
            <path
              d="M64 82 C62 44, 138 44, 136 82 C130 62, 112 58, 96 64 C80 70, 68 72, 64 82 Z"
              fill={persona.hairColor}
            />
          ) : (
            <path
              d="M65 76 C64 42, 136 42, 135 76 C132 58, 118 52, 100 52 C82 52, 68 58, 65 76 Z"
              fill={persona.hairColor}
            />
          )}

          {/* Eyebrows (slight lift when speaking) */}
          <path
            d={`M76 ${isSpeaking ? 76 : 78} Q84 ${isSpeaking ? 73 : 75} 92 ${
              isSpeaking ? 76 : 78
            }`}
            stroke={persona.hairColor}
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M108 ${isSpeaking ? 76 : 78} Q116 ${isSpeaking ? 73 : 75} 124 ${
              isSpeaking ? 76 : 78
            }`}
            stroke={persona.hairColor}
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Eyes */}
          {isBlinking ? (
            <>
              <line
                x1="78"
                y1="88"
                x2="90"
                y2="88"
                stroke="#1E293B"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <line
                x1="110"
                y1="88"
                x2="122"
                y2="88"
                stroke="#1E293B"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="84" cy="88" r="4.2" fill="#1E293B" />
              <circle cx="85.3" cy="86.7" r="1.3" fill="#FFFFFF" />
              <circle cx="116" cy="88" r="4.2" fill="#1E293B" />
              <circle cx="117.3" cy="86.7" r="1.3" fill="#FFFFFF" />
            </>
          )}

          {/* Glasses for David Persona */}
          {persona.gender === "male" && (
            <g stroke="#334155" strokeWidth="2" fill="none">
              <rect x="73" y="81" width="22" height="14" rx="4" />
              <rect x="105" y="81" width="22" height="14" rx="4" />
              <line x1="95" y1="87" x2="105" y2="87" />
            </g>
          )}

          {/* Nose */}
          <path
            d="M100 89 L97 102 L103 103"
            stroke="#C6946E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />

          {/* Animated Mouth */}
          {isSpeaking ? (
            <ellipse
              cx="100"
              cy="115"
              rx={currentMouthW / 2}
              ry={currentMouthH / 2}
              fill="#7F1D1D"
            />
          ) : (
            <path
              d="M91 114 Q100 120 109 114"
              stroke="#9A5B4A"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </svg>
      </div>
    </div>
  );
}

export default function Home() {
  const [step, setStep] = useState("setup"); // setup | interview | scorecard
  const [selectedInterviewer, setSelectedInterviewer] = useState(INTERVIEWERS[0]);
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

  // Voice & Call states
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [callSeconds, setCallSeconds] = useState(0);

  const recognitionRef = useRef(null);

  // Live call duration timer during interview
  useEffect(() => {
    if (step !== "interview") {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  // Stop speech when leaving interview or unmounting
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const formatDuration = (secs) => {
    const mins = String(Math.floor(secs / 60)).padStart(2, "0");
    const rem = String(secs % 60).padStart(2, "0");
    return `${mins}:${rem}`;
  };

  const speakQuestion = (textToSpeak, persona = selectedInterviewer) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    if (!voiceEnabled || !textToSpeak) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      const preferred =
        persona.gender === "female"
          ? voices.find((v) =>
              /female|zira|samantha|victoria|google us english/i.test(v.name)
            )
          : voices.find((v) =>
              /male|david|daniel|alex|google uk english male/i.test(v.name)
            );
      if (preferred) utterance.voice = preferred;
    }

    utterance.rate = 0.98;
    utterance.pitch = persona.gender === "female" ? 1.06 : 0.94;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleAudioMute = () => {
    if (voiceEnabled) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
      if (currentQuestion) {
        setTimeout(() => {
          const utterance = new SpeechSynthesisUtterance(currentQuestion);
          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
        }, 50);
      }
    }
  };

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice mic sirf Google Chrome ya Microsoft Edge mein chalta hai.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    // Stop avatar speaking if user starts talking
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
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
      setAnswer((prev) =>
        prev ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()
      );
    };

    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const startInterview = async () => {
    if (!role.trim()) {
      setError("Please pehle koi Target Job Role select ya type karein.");
      return;
    }

    setError("");
    setLoading(true);
    setLoadingText(`${selectedInterviewer.name} interview room join kar rahe hain...`);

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
      setCurrentTopic(data.topic || "Core Assessment");
      setLastFeedback("");
      setAnswer("");
      setStep("interview");

      speakQuestion(data.question, selectedInterviewer);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNextOrFinish = async () => {
    if (!answer.trim()) {
      setError("Please jawab type karein ya Mic button par click karke bolein.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    setError("");
    const updatedHistory = [
      ...history,
      { question: currentQuestion, topic: currentTopic, answer: answer.trim() },
    ];
    setHistory(updatedHistory);

    if (currentQNum < totalQuestions) {
      setLoading(true);
      setLoadingText(`${selectedInterviewer.name} aapka jawab note kar rahe hain...`);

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

        speakQuestion(data.question, selectedInterviewer);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      setLoadingText("Panel evaluation aur hiring scorecard tayyar ho raha hai...");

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
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsListening(false);
    setStep("setup");
    setScorecard(null);
    setHistory([]);
    setAnswer("");
    setLastFeedback("");
    setError("");
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return "text-emerald-800 bg-emerald-50 border-emerald-200";
    if (score >= 60) return "text-amber-800 bg-amber-50 border-amber-200";
    return "text-rose-800 bg-rose-50 border-rose-200";
  };

  const getBarColor = (score) => {
    if (score >= 80) return "bg-emerald-700";
    if (score >= 60) return "bg-amber-600";
    return "bg-rose-600";
  };

  return (
    <main className="min-h-screen bg-[#F7F7F5] text-zinc-900 selection:bg-emerald-800/15">
      {/* Executive Light Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10 print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold text-sm tracking-tight shadow-xs">
              M.
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg tracking-tight text-zinc-900 leading-none">
                  Mockify Studio
                </h1>
                <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-100 text-zinc-600 border border-zinc-200">
                  Live Avatar Assessment
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                1-on-1 Virtual Technical Interview Simulator
              </p>
            </div>
          </div>

          {step !== "setup" && (
            <button
              onClick={resetAll}
              className="text-xs font-medium px-3.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 transition cursor-pointer"
            >
              End & Exit Room
            </button>
          )}
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
            <strong>Notice:</strong> {error}
          </div>
        )}

        {/* STEP 1: INTERVIEW STUDIO SETUP */}
        {step === "setup" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Candidate Assessment Portal
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">
                Configure Your 1-on-1 Live Avatar Interview
              </h2>
              <p className="text-sm text-zinc-600">
                Apna interviewer panelist chunein, role set karein, aur live audio-visual
                interview session join karein.
              </p>
            </div>

            <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
              {/* Select Interviewer Avatar */}
              <div className="space-y-2.5">
                <label className="block text-sm font-semibold text-zinc-800">
                  1. Select Your Interviewer Avatar
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {INTERVIEWERS.map((person) => {
                    const active = selectedInterviewer.id === person.id;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => setSelectedInterviewer(person)}
                        className={`flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? "border-emerald-800 bg-emerald-50/60 ring-1 ring-emerald-800"
                            : "border-zinc-200 bg-zinc-50/50 hover:border-zinc-300"
                        }`}
                      >
                        <div
                          className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                          style={{ backgroundColor: person.accentColor }}
                        >
                          {person.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <div className="font-semibold text-sm text-zinc-900">
                            {person.name}
                          </div>
                          <div className="text-xs text-zinc-500">{person.title}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Role */}
              <div className="space-y-2.5">
                <label className="block text-sm font-semibold text-zinc-800">
                  2. Target Position
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_ROLES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRole(preset)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                        role === preset
                          ? "bg-emerald-800 border-emerald-800 text-white"
                          : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400"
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
                  placeholder="Custom role title likhein..."
                  className="w-full rounded-xl bg-white border border-zinc-300 px-4 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-emerald-800"
                />
              </div>

              {/* Level & Questions */}
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-zinc-800">
                    3. Seniority Level
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                          level === lvl
                            ? "bg-zinc-900 border-zinc-900 text-white"
                            : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-400"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-zinc-800">
                    4. Session Rounds
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { count: 3, label: "3 Questions (Express)" },
                      { count: 5, label: "5 Questions (Standard)" },
                    ].map((opt) => (
                      <button
                        key={opt.count}
                        type="button"
                        onClick={() => setTotalQuestions(opt.count)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition cursor-pointer ${
                          totalQuestions === opt.count
                            ? "bg-zinc-900 border-zinc-900 text-white"
                            : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-400"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Focus Skills */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-800">
                  5. Candidate Focus Areas{" "}
                  <span className="text-zinc-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. Embedded C++, ESP32, Next.js, System Architecture..."
                  className="w-full rounded-xl bg-white border border-zinc-300 px-4 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-emerald-800 resize-none"
                />
              </div>

              <button
                onClick={startInterview}
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-sm shadow-xs transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? loadingText : `Join Video Room with ${selectedInterviewer.name} →`}
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: 1-ON-1 VIDEO CALL AVATAR ROOM */}
        {step === "interview" && (
          <div className="space-y-5">
            {/* Session Status Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-zinc-200 rounded-xl px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  LIVE INTERVIEW ROOM
                </span>
                <span className="text-zinc-300">|</span>
                <span className="text-zinc-600 font-medium">{role}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-zinc-500">
                  {formatDuration(callSeconds)}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-zinc-100 text-zinc-800 font-semibold border border-zinc-200">
                  Question {currentQNum} / {totalQuestions}
                </span>
              </div>
            </div>

            {/* Split-Screen Studio Grid */}
            <div className="grid lg:grid-cols-12 gap-5 items-stretch">
              {/* LEFT: Video Call Avatar Stage */}
              <div className="lg:col-span-6 bg-[#181C23] text-white rounded-2xl p-5 flex flex-col justify-between min-h-[390px] shadow-sm border border-zinc-800 relative overflow-hidden">
                {/* Top Video Controls */}
                <div className="flex items-center justify-between z-10">
                  <span className="px-2.5 py-1 rounded-md bg-white/10 text-[11px] font-medium text-zinc-200">
                    Topic: {currentTopic}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakQuestion(currentQuestion)}
                      title="Replay Question Voice"
                      className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-medium text-zinc-100 transition cursor-pointer"
                    >
                      ↻ Replay Voice
                    </button>
                    <button
                      type="button"
                      onClick={toggleAudioMute}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                        voiceEnabled
                          ? "bg-emerald-600/30 text-emerald-200 border border-emerald-500/40"
                          : "bg-rose-600/30 text-rose-200 border border-rose-500/40"
                      }`}
                    >
                      {voiceEnabled ? "🔊 Voice On" : "🔇 Muted"}
                    </button>
                  </div>
                </div>

                {/* Center Animated Avatar */}
                <div className="my-4 flex flex-col items-center justify-center z-10">
                  <InterviewerAvatar
                    persona={selectedInterviewer}
                    isSpeaking={isSpeaking}
                    isListening={isListening}
                  />

                  <div className="mt-3 text-center">
                    <div className="font-semibold text-sm text-white">
                      {selectedInterviewer.name}
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      {selectedInterviewer.title}
                    </div>
                  </div>
                </div>

                {/* Bottom Captions / Subtitle Box */}
                <div className="bg-black/45 backdrop-blur-xs border border-white/10 rounded-xl p-3.5 z-10">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-400">
                      {isSpeaking
                        ? "● Speaking Question..."
                        : isListening
                        ? "● Listening to Candidate..."
                        : "Live Transcript"}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-100 leading-relaxed">
                    “{currentQuestion}”
                  </p>
                </div>
              </div>

              {/* RIGHT: Candidate Response Desk */}
              <div className="lg:col-span-6 bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xs space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-zinc-900">
                        Candidate Response Desk
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Speak via microphone or type your structured response
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={toggleVoiceInput}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        isListening
                          ? "bg-rose-600 border-rose-600 text-white animate-pulse"
                          : "bg-zinc-900 border-zinc-900 text-white hover:bg-zinc-800"
                      }`}
                    >
                      {isListening ? "● Stop Mic" : "🎙 Speak Answer"}
                    </button>
                  </div>

                  {lastFeedback && (
                    <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 text-xs leading-relaxed">
                      <strong>Interviewer Note:</strong> {lastFeedback}
                    </div>
                  )}

                  <textarea
                    rows={8}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    disabled={loading}
                    placeholder="Apna jawab yahan likhein ya upar 'Speak Answer' par click karke bolein..."
                    className="w-full rounded-xl bg-[#FAFAF9] border border-zinc-300 p-3.5 text-sm text-zinc-900 focus:outline-none focus:border-emerald-800"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                  <span className="text-xs text-zinc-500">
                    Word count: {answer.trim() ? answer.trim().split(/\s+/).length : 0}
                  </span>

                  <button
                    onClick={handleNextOrFinish}
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-semibold text-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {loading
                      ? loadingText
                      : currentQNum < totalQuestions
                      ? "Submit & Next Question →"
                      : "Finish Interview & Get Report"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: EXECUTIVE HIRING SCORECARD */}
        {step === "scorecard" && scorecard && (
          <div className="space-y-6">
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
              <div className="space-y-2 text-center sm:text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Official Evaluation Report • Interviewed by {selectedInterviewer.name}
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
                  Decision: {scorecard.verdict}
                </h2>
                <p className="text-sm text-zinc-600 max-w-xl leading-relaxed">
                  {scorecard.summary}
                </p>
              </div>

              <div
                className={`w-28 h-28 shrink-0 rounded-2xl border-2 flex flex-col items-center justify-center ${getScoreBadge(
                  scorecard.overallScore
                )}`}
              >
                <span className="text-3xl font-extrabold">
                  {scorecard.overallScore}%
                </span>
                <span className="text-[11px] font-medium opacity-80">
                  Overall Score
                </span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                {
                  label: "Technical Accuracy",
                  value: scorecard.metrics?.technical ?? 0,
                },
                {
                  label: "Communication Clarity",
                  value: scorecard.metrics?.clarity ?? 0,
                },
                {
                  label: "Confidence & Depth",
                  value: scorecard.metrics?.confidence ?? 0,
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="bg-white border border-zinc-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-700 font-medium">{m.label}</span>
                    <span className="font-bold text-zinc-900">{m.value}%</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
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
              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-2.5">
                <h3 className="font-bold text-emerald-800 text-xs uppercase tracking-wider">
                  Key Candidate Strengths
                </h3>
                <ul className="space-y-2 text-sm text-zinc-700 list-disc list-inside">
                  {(scorecard.strengths || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-zinc-200 rounded-xl p-5 space-y-2.5">
                <h3 className="font-bold text-amber-800 text-xs uppercase tracking-wider">
                  Recommended Improvements
                </h3>
                <ul className="space-y-2 text-sm text-zinc-700 list-disc list-inside">
                  {(scorecard.improvements || []).map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Question Breakdown */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-bold text-base text-zinc-900">
                Question-by-Question Panel Notes
              </h3>
              <div className="space-y-3">
                {(scorecard.questionReviews || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[#FAFAF9] border border-zinc-200 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-semibold text-sm text-zinc-900">
                        Q{idx + 1}. {item.question}
                      </p>
                      <span className="shrink-0 px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {item.score}/10
                      </span>
                    </div>
                    <p className="text-xs text-zinc-600">
                      <strong className="text-zinc-800">Assessment:</strong>{" "}
                      {item.feedback}
                    </p>
                    <p className="text-xs text-emerald-900">
                      <strong>Benchmark Answer:</strong> {item.betterAnswer}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-end print:hidden">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-medium text-zinc-800 transition cursor-pointer"
              >
                Export PDF Report
              </button>
              <button
                onClick={resetAll}
                className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-sm font-semibold text-white transition cursor-pointer"
              >
                New Interview Session
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
