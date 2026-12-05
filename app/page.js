"use client";

import { useState, useRef, useEffect } from "react";

const PRESET_ROLES = [
  "Embedded Systems Engineer",
  "Machine Learning Engineer",
  "Full-Stack Software Engineer",
  "Cybersecurity Analyst",
  "Data & Analytics Engineer",
  "Product & SEO Strategist",
];

const LEVELS = ["Intern / Graduate", "Junior (1–2 yrs)", "Mid-Level", "Senior"];

const PANELISTS = [
  {
    id: "ayesha",
    name: "Ayesha Tariq",
    role: "Staff Systems Lead",
    company: "Ex-Careem • Systems & Architecture",
    gender: "female",
    initials: "AT",
    avatarBg: "bg-stone-800",
    photo:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80",
  },
  {
    id: "daniel",
    name: "Daniel Mercer",
    role: "Principal Engineering Manager",
    company: "12+ yrs • Core Infrastructure",
    gender: "male",
    initials: "DM",
    avatarBg: "bg-amber-900",
    photo:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=500&q=80",
  },
];

function RadarChart({ metrics }) {
  const axes = [
    { key: "technical", label: "Technical" },
    { key: "problemSolving", label: "Problem Solving" },
    { key: "clarity", label: "Clarity" },
    { key: "structure", label: "Structure" },
    { key: "confidence", label: "Depth" },
  ];

  const size = 250;
  const center = size / 2;
  const maxRadius = 82;
  const levels = [0.25, 0.5, 0.75, 1];

  const getPoint = (index, valueRatio) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    return {
      x: center + maxRadius * valueRatio * Math.cos(angle),
      y: center + maxRadius * valueRatio * Math.sin(angle),
    };
  };

  const dataPoints = axes
    .map((axis, i) => {
      const val = Math.max(10, Math.min(100, metrics?.[axis.key] ?? 60)) / 100;
      const pt = getPoint(i, val);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");

  return (
    <div className="flex flex-col items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-60 h-60 overflow-visible">
        {/* Web Grid Rings */}
        {levels.map((lvl, idx) => {
          const ringPoints = axes
            .map((_, i) => {
              const pt = getPoint(i, lvl);
              return `${pt.x},${pt.y}`;
            })
            .join(" ");
          return (
            <polygon
              key={idx}
              points={ringPoints}
              fill="none"
              stroke="#E7E5E4"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis Spokes */}
        {axes.map((axis, i) => {
          const endPt = getPoint(i, 1);
          const labelPt = getPoint(i, 1.24);
          return (
            <g key={axis.key}>
              <line
                x1={center}
                y1={center}
                x2={endPt.x}
                y2={endPt.y}
                stroke="#E7E5E4"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-stone-600 text-[10px] font-medium"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Candidate Polygon */}
        <polygon
          points={dataPoints}
          fill="rgba(180, 83, 9, 0.16)"
          stroke="#B45309"
          strokeWidth="2"
        />

        {/* Vertex Dots */}
        {axes.map((axis, i) => {
          const val = Math.max(10, Math.min(100, metrics?.[axis.key] ?? 60)) / 100;
          const pt = getPoint(i, val);
          return (
            <circle
              key={axis.key}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="#B45309"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
    </div>
  );
}

export default function Home() {
  const [step, setStep] = useState("setup"); // setup | interview | scorecard
  const [panelist, setPanelist] = useState(PANELISTS[0]);
  const [imgError, setImgError] = useState(false);

  const [role, setRole] = useState("Embedded Systems Engineer");
  const [level, setLevel] = useState("Intern / Graduate");
  const [skills, setSkills] = useState("");
  const [totalQuestions, setTotalQuestions] = useState(3);

  const [currentQNum, setCurrentQNum] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentTopic, setCurrentTopic] = useState("");
  const [lastFeedback, setLastFeedback] = useState("");
  const [answer, setAnswer] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [showCodePad, setShowCodePad] = useState(false);
  const [history, setHistory] = useState([]);

  const [scorecard, setScorecard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [error, setError] = useState("");

  // Live Media & Telemetry
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [totalSessionSeconds, setTotalSessionSeconds] = useState(0);

  const recognitionRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Call timer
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

  // Manage live webcam stream when in interview room
  useEffect(() => {
    let active = true;

    async function manageCamera() {
      if (step === "interview" && cameraOn) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 320, height: 240, facingMode: "user" },
            audio: false,
          });
          if (!active) {
            stream.getTracks().forEach((t) => t.stop());
            return;
          }
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch {
          setCameraOn(false);
        }
      } else {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      }
    }

    manageCamera();
    return () => {
      active = false;
    };
  }, [step, cameraOn]);

  // Cleanup speech & camera on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const formatDuration = (secs) => {
    const mins = String(Math.floor(secs / 60)).padStart(2, "0");
    const rem = String(secs % 60).padStart(2, "0");
    return `${mins}:${rem}`;
  };

  const speakText = (text, activePanelist = panelist) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    if (!voiceEnabled || !text) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      const match =
        activePanelist.gender === "female"
          ? voices.find((v) =>
              /female|zira|samantha|victoria|google us english/i.test(v.name)
            )
          : voices.find((v) =>
              /male|david|daniel|alex|google uk english male/i.test(v.name)
            );
      if (match) utterance.voice = match;
    }

    utterance.rate = 0.98;
    utterance.pitch = activePanelist.gender === "female" ? 1.05 : 0.95;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleMute = () => {
    if (voiceEnabled) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      setVoiceEnabled(false);
    } else {
      setVoiceEnabled(true);
      if (currentQuestion) {
        setTimeout(() => speakText(currentQuestion, panelist), 50);
      }
    }
  };

  const toggleMic = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Live voice transcription requires Google Chrome or Microsoft Edge.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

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

  const startSession = async () => {
    if (!role.trim()) {
      setError("Please select or enter a target position.");
      return;
    }

    setError("");
    setLoading(true);
    setLoadingText(`Connecting to ${panelist.name}'s interview room...`);

    try {
      const res = await fetch("/api/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "next_question",
          role,
          level,
          skills,
          interviewerName: panelist.name,
          history: [],
          questionNumber: 1,
          totalQuestions,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to initialize session.");

      setHistory([]);
      setCurrentQNum(1);
      setCurrentQuestion(data.question);
      setCurrentTopic(data.topic || "Core Competency");
      setLastFeedback("");
      setAnswer("");
      setCodeSnippet("");
      setShowCodePad(false);
      setCameraOn(true);
      setStep("interview");

      speakText(data.question, panelist);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitTurn = async () => {
    if (!answer.trim() && !codeSnippet.trim()) {
      setError("Please provide a spoken/written response or code note before continuing.");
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
      {
        question: currentQuestion,
        topic: currentTopic,
        answer: answer.trim() || "(Submitted via Code/Architecture Scratchpad)",
        code: codeSnippet.trim(),
      },
    ];
    setHistory(updatedHistory);

    if (currentQNum < totalQuestions) {
      setLoading(true);
      setLoadingText(`${panelist.name} is reviewing your response...`);

      try {
        const res = await fetch("/api/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "next_question",
            role,
            level,
            skills,
            interviewerName: panelist.name,
            history: updatedHistory,
            questionNumber: currentQNum + 1,
            totalQuestions,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load next question.");

        setCurrentQNum(currentQNum + 1);
        setCurrentQuestion(data.question);
        setCurrentTopic(data.topic || "Technical Depth");
        setLastFeedback(data.lastFeedback || "");
        setAnswer("");
        setCodeSnippet("");

        speakText(data.question, panelist);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    } else {
      setTotalSessionSeconds(callSeconds || 45);
      setLoading(true);
      setLoadingText("Compiling Hiring Committee Dossier...");

      try {
        const res = await fetch("/api/interview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "evaluate",
            role,
            level,
            skills,
            interviewerName: panelist.name,
            history: updatedHistory,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Evaluation failed.");

        setCameraOn(false);
        setScorecard(data);
        setStep("scorecard");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const resetSession = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsListening(false);
    setCameraOn(false);
    setStep("setup");
    setScorecard(null);
    setHistory([]);
    setAnswer("");
    setCodeSnippet("");
    setLastFeedback("");
    setError("");
  };

  // Speech analytics calculations
  const totalWords = history.reduce(
    (sum, item) => sum + (item.answer ? item.answer.trim().split(/\s+/).length : 0),
    0
  );
  const wpm =
    totalSessionSeconds > 0
      ? Math.round((totalWords / totalSessionSeconds) * 60)
      : 0;

  return (
    <main className="min-h-screen bg-[#FAF9F6] text-stone-900 font-sans selection:bg-amber-800/15">
      {/* Precision Editorial Top Bar */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-stone-200 sticky top-0 z-20 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-8 h-8 rounded-md bg-stone-900 text-[#FAF9F6] flex items-center justify-center font-serif font-bold text-base tracking-tight">
              M
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-semibold text-base tracking-tight text-stone-900">
                Mockify
              </span>
              <span className="text-xs text-stone-400 font-mono">
                / STUDIO ASSESSMENT
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-stone-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              Audio & Video Ready
            </span>

            {step !== "setup" && (
              <button
                onClick={resetSession}
                className="text-xs font-medium px-3.5 py-1.5 rounded-md border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 transition cursor-pointer"
              >
                Leave Room
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-900 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="text-xs font-semibold underline ml-4 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ============================================================
            STEP 1: ASYMMETRIC EDITORIAL SETUP LOBBY
        ============================================================ */}
        {step === "setup" && (
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Editorial Positioning & Live Preview Card */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-stone-300 bg-white text-[11px] font-mono uppercase tracking-wider text-stone-600">
                  Technical Hiring Simulation
                </div>
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900 leading-[1.15]">
                  Realistic 1-on-1 engineering interviews, graded like a real hiring bar.
                </h1>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Step into a live video assessment room with an engineering lead.
                  Speak your reasoning aloud, sketch code in real time, and receive a
                  5-axis hiring committee dossier.
                </p>
              </div>

              {/* Preview Card of Selected Panelist */}
              <div className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400">
                    Assigned Interviewer
                  </span>
                  <span className="text-xs font-medium text-amber-800">
                    Live Voice + Cross-Questioning
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-stone-200 shrink-0 bg-stone-800 flex items-center justify-center text-white font-semibold">
                    {!imgError ? (
                      <img
                        src={panelist.photo}
                        alt={panelist.name}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{panelist.initials}</span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-base text-stone-900">
                      {panelist.name}
                    </h3>
                    <p className="text-xs font-medium text-stone-700">
                      {panelist.role}
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {panelist.company}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-100 text-center">
                  <div className="p-2 rounded bg-[#FAF9F6]">
                    <div className="text-xs font-bold text-stone-900">Live Cam</div>
                    <div className="text-[11px] text-stone-500">PiP Feed</div>
                  </div>
                  <div className="p-2 rounded bg-[#FAF9F6]">
                    <div className="text-xs font-bold text-stone-900">Code Pad</div>
                    <div className="text-[11px] text-stone-500">In-Call Editor</div>
                  </div>
                  <div className="p-2 rounded bg-[#FAF9F6]">
                    <div className="text-xs font-bold text-stone-900">5-Axis</div>
                    <div className="text-[11px] text-stone-500">Radar Audit</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Configuration Console */}
            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="border-b border-stone-100 pb-4">
                <h2 className="text-lg font-semibold text-stone-900">
                  Session Configuration
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Customize your interviewer, target role, and evaluation depth
                </p>
              </div>

              {/* 1. Panelist Choice */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  01. Choose Panelist
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {PANELISTS.map((person) => {
                    const selected = panelist.id === person.id;
                    return (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => {
                          setImgError(false);
                          setPanelist(person);
                        }}
                        className={`flex items-center gap-3 p-3 rounded-lg border text-left transition cursor-pointer ${
                          selected
                            ? "border-stone-900 bg-stone-900 text-white"
                            : "border-stone-200 bg-[#FAF9F6] text-stone-900 hover:border-stone-400"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            selected
                              ? "bg-amber-600 text-white"
                              : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {person.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">
                            {person.name}
                          </div>
                          <div
                            className={`text-xs truncate ${
                              selected ? "text-stone-300" : "text-stone-500"
                            }`}
                          >
                            {person.role}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Target Role */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  02. Target Role
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_ROLES.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRole(preset)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border transition cursor-pointer ${
                        role === preset
                          ? "bg-amber-800 border-amber-800 text-white"
                          : "bg-white border-stone-200 text-stone-700 hover:border-stone-400"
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
                  placeholder="Or type any specialized role title..."
                  className="w-full rounded-lg bg-[#FAF9F6] border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* 3. Level & Length */}
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                    03. Seniority Bar
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        className={`px-2.5 py-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                          level === lvl
                            ? "bg-stone-900 border-stone-900 text-white"
                            : "bg-white border-stone-200 text-stone-600 hover:border-stone-400"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                    04. Assessment Length
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { count: 3, label: "3 Rounds (Quick)" },
                      { count: 5, label: "5 Rounds (Deep)" },
                    ].map((opt) => (
                      <button
                        key={opt.count}
                        type="button"
                        onClick={() => setTotalQuestions(opt.count)}
                        className={`px-2.5 py-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                          totalQuestions === opt.count
                            ? "bg-stone-900 border-stone-900 text-white"
                            : "bg-white border-stone-200 text-stone-600 hover:border-stone-400"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. Stack / Focus */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500">
                  05. Technical Stack / Resume Highlights{" "}
                  <span className="text-stone-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. C++, RTOS, ESP32, Python, PyTorch, Next.js, Linux..."
                  className="w-full rounded-lg bg-[#FAF9F6] border border-stone-300 px-3.5 py-2 text-sm text-stone-900 focus:outline-none focus:border-stone-900 resize-none"
                />
              </div>

              <button
                onClick={startSession}
                disabled={loading}
                className="w-full py-3.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm transition disabled:opacity-50 cursor-pointer"
              >
                {loading
                  ? loadingText
                  : `Enter Live Interview Room with ${panelist.name} →`}
              </button>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 2: CINEMA-GRADE 1-ON-1 VIDEO INTERVIEW STUDIO
        ============================================================ */}
        {step === "interview" && (
          <div className="space-y-4">
            {/* Top Telemetry Bar */}
            <div className="bg-white border border-stone-200 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-red-700">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                  REC • {formatDuration(callSeconds)}
                </span>
                <span className="text-stone-300">|</span>
                <span className="font-medium text-stone-800">{role}</span>
                <span className="hidden sm:inline text-stone-400">({level})</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded bg-stone-100 text-stone-700 font-mono text-[11px]">
                  ROUND {currentQNum} OF {totalQuestions}
                </span>
              </div>
            </div>

            {/* Main Studio Workspace */}
            <div className="grid lg:grid-cols-12 gap-5 items-stretch">
              {/* LEFT: Video Conferencing Stage */}
              <div className="lg:col-span-6 bg-[#141413] text-stone-100 rounded-xl p-5 flex flex-col justify-between min-h-[450px] relative overflow-hidden border border-stone-800 shadow-md">
                {/* Top Call Controls */}
                <div className="flex items-center justify-between z-10">
                  <span className="px-2.5 py-1 rounded bg-white/10 text-[11px] font-mono text-stone-300">
                    {currentTopic}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => speakText(currentQuestion, panelist)}
                      className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[11px] font-medium text-stone-200 transition cursor-pointer"
                    >
                      Replay Audio
                    </button>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                        voiceEnabled
                          ? "bg-amber-700/40 text-amber-200 border border-amber-600/40"
                          : "bg-red-900/50 text-red-200 border border-red-700/40"
                      }`}
                    >
                      {voiceEnabled ? "Speaker On" : "Muted"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraOn((prev) => !prev)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium transition cursor-pointer ${
                        cameraOn
                          ? "bg-emerald-800/40 text-emerald-200 border border-emerald-600/40"
                          : "bg-white/10 text-stone-300"
                      }`}
                    >
                      {cameraOn ? "Cam On" : "Cam Off"}
                    </button>
                  </div>
                </div>

                {/* Center Presenter Stage */}
                <div className="my-6 flex flex-col items-center justify-center z-10">
                  <div className="relative">
                    {/* Animated Voice Ring when Presenter Speaks */}
                    {isSpeaking && (
                      <span className="absolute -inset-2 rounded-full border-2 border-amber-500/70 animate-ping" />
                    )}
                    <div
                      className={`w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden border-2 transition-all duration-300 flex items-center justify-center bg-stone-800 ${
                        isSpeaking
                          ? "border-amber-500 shadow-[0_0_35px_rgba(245,158,11,0.28)] scale-[1.02]"
                          : "border-stone-700"
                      }`}
                    >
                      {!imgError ? (
                        <img
                          src={panelist.photo}
                          alt={panelist.name}
                          onError={() => setImgError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-3xl font-bold text-stone-300">
                          {panelist.initials}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Live Voice Equalizer Bars */}
                  <div className="h-5 flex items-end gap-1 mt-3">
                    {[12, 20, 15, 22, 14, 18, 10].map((h, i) => (
                      <span
                        key={i}
                        className={`w-1 rounded-full transition-all duration-150 ${
                          isSpeaking
                            ? "bg-amber-400 animate-pulse"
                            : isListening
                            ? "bg-emerald-400 animate-pulse"
                            : "bg-stone-700"
                        }`}
                        style={{
                          height:
                            isSpeaking || isListening ? `${h}px` : "4px",
                          animationDelay: `${i * 90}ms`,
                        }}
                      />
                    ))}
                  </div>

                  <div className="mt-1.5 text-center">
                    <div className="text-sm font-semibold text-white">
                      {panelist.name}
                    </div>
                    <div className="text-[11px] text-stone-400">
                      {panelist.role}
                    </div>
                  </div>
                </div>

                {/* Live Candidate Webcam PiP (Bottom-Right Corner) */}
                {cameraOn && (
                  <div className="hidden sm:block absolute bottom-28 right-4 w-28 h-20 rounded-lg overflow-hidden border border-stone-600 bg-black shadow-lg z-20">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <span className="absolute bottom-1 left-1.5 text-[9px] font-mono bg-black/70 px-1 rounded text-stone-200">
                      YOU
                    </span>
                  </div>
                )}

                {/* Closed Captions / Question Subtitle Strip */}
                <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-lg p-3.5 z-10">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-amber-400 mb-1">
                    {isSpeaking
                      ? "Presenter Speaking"
                      : isListening
                      ? "Microphone Active — Listening"
                      : "Question Transcript"}
                  </div>
                  <p className="text-sm text-stone-100 leading-relaxed">
                    “{currentQuestion}”
                  </p>
                </div>
              </div>

              {/* RIGHT: Candidate Response & Code Scratchpad */}
              <div className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between shadow-sm space-y-4">
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                    <div>
                      <h3 className="font-semibold text-sm text-stone-900">
                        Your Response
                      </h3>
                      <p className="text-xs text-stone-500">
                        Answer verbally via mic or type structured notes
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowCodePad((s) => !s)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium border transition cursor-pointer ${
                          showCodePad
                            ? "bg-stone-900 border-stone-900 text-white"
                            : "bg-[#FAF9F6] border-stone-300 text-stone-700 hover:bg-stone-100"
                        }`}
                      >
                        {showCodePad ? "Hide Code Pad" : "</> Code Pad"}
                      </button>

                      <button
                        type="button"
                        onClick={toggleMic}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition cursor-pointer ${
                          isListening
                            ? "bg-red-600 text-white animate-pulse"
                            : "bg-amber-800 hover:bg-amber-900 text-white"
                        }`}
                      >
                        {isListening ? "Stop Mic" : "Speak Answer"}
                      </button>
                    </div>
                  </div>

                  {lastFeedback && (
                    <div className="p-3 rounded-lg bg-[#FAF9F6] border-l-2 border-amber-700 text-xs text-stone-700">
                      <span className="font-semibold text-stone-900">
                        Panelist Note:{" "}
                      </span>
                      {lastFeedback}
                    </div>
                  )}

                  <textarea
                    rows={showCodePad ? 5 : 9}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    disabled={loading}
                    placeholder="Click 'Speak Answer' to talk or type your explanation here..."
                    className="w-full rounded-lg bg-[#FAF9F6] border border-stone-300 p-3.5 text-sm text-stone-900 focus:outline-none focus:border-stone-900"
                  />

                  {showCodePad && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-stone-500">
                        Code / System Architecture Scratchpad
                      </label>
                      <textarea
                        rows={5}
                        value={codeSnippet}
                        onChange={(e) => setCodeSnippet(e.target.value)}
                        disabled={loading}
                        placeholder="// Write code snippet, pseudocode, or architecture flow here..."
                        className="w-full rounded-lg bg-[#18181B] text-stone-100 font-mono text-xs p-3.5 border border-stone-700 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                  <span className="text-xs font-mono text-stone-400">
                    {answer.trim() ? answer.trim().split(/\s+/).length : 0} words
                  </span>

                  <button
                    onClick={submitTurn}
                    disabled={loading}
                    className="px-5 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm transition disabled:opacity-50 cursor-pointer"
                  >
                    {loading
                      ? loadingText
                      : currentQNum < totalQuestions
                      ? "Submit & Continue →"
                      : "Complete & Generate Dossier"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            STEP 3: EXECUTIVE HIRING COMMITTEE DOSSIER
        ============================================================ */}
        {step === "scorecard" && scorecard && (
          <div className="space-y-6">
            {/* Dossier Header */}
            <div className="bg-white border border-stone-200 rounded-xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-stone-100 pb-6">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-stone-500">
                    Hiring Committee Dossier • Panelist: {panelist.name}
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">
                    Recommendation: {scorecard.verdict}
                  </h2>
                  <p className="text-sm text-stone-600 max-w-2xl leading-relaxed">
                    {scorecard.summary}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="px-5 py-4 rounded-xl bg-[#FAF9F6] border border-stone-200 text-center">
                    <div className="text-3xl font-bold text-stone-900">
                      {scorecard.overallScore}
                      <span className="text-base text-stone-400">/100</span>
                    </div>
                    <div className="text-[11px] font-mono uppercase text-stone-500 mt-0.5">
                      Composite Bar
                    </div>
                  </div>
                </div>
              </div>

              {/* Radar Chart + Telemetry Grid */}
              <div className="grid md:grid-cols-12 gap-6 pt-6 items-center">
                <div className="md:col-span-5 flex justify-center">
                  <RadarChart metrics={scorecard.metrics} />
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                      <div className="text-[11px] font-mono text-stone-500">
                        DURATION
                      </div>
                      <div className="text-lg font-bold text-stone-900 mt-0.5">
                        {formatDuration(totalSessionSeconds)}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                      <div className="text-[11px] font-mono text-stone-500">
                        SPEAKING PACE
                      </div>
                      <div className="text-lg font-bold text-stone-900 mt-0.5">
                        {wpm > 0 ? `${wpm} WPM` : "Typed"}
                      </div>
                    </div>
                    <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-stone-200">
                      <div className="text-[11px] font-mono text-stone-500">
                        TOTAL WORDS
                      </div>
                      <div className="text-lg font-bold text-stone-900 mt-0.5">
                        {totalWords}
                      </div>
                    </div>
                  </div>

                  {/* Individual Axis Breakdown */}
                  <div className="space-y-2.5 pt-1">
                    {[
                      {
                        label: "Technical Depth",
                        val: scorecard.metrics?.technical ?? 0,
                      },
                      {
                        label: "Problem Solving",
                        val: scorecard.metrics?.problemSolving ?? 0,
                      },
                      {
                        label: "Communication Clarity",
                        val: scorecard.metrics?.clarity ?? 0,
                      },
                      {
                        label: "Answer Structure",
                        val: scorecard.metrics?.structure ?? 0,
                      },
                      {
                        label: "Confidence & Ownership",
                        val: scorecard.metrics?.confidence ?? 0,
                      },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-stone-700">
                            {row.label}
                          </span>
                          <span className="font-mono font-semibold text-stone-900">
                            {row.val}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-800 rounded-full"
                            style={{ width: `${row.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Strengths & Gaps */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-stone-900">
                  Demonstrated Strengths
                </h3>
                <ul className="space-y-2 text-sm text-stone-700 list-disc list-inside">
                  {(scorecard.strengths || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-amber-900">
                  Development Areas
                </h3>
                <ul className="space-y-2 text-sm text-stone-700 list-disc list-inside">
                  {(scorecard.improvements || []).map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Side-by-Side Question Audit */}
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-stone-900">
                Round-by-Round Transcript & Benchmark Comparison
              </h3>

              <div className="space-y-4">
                {(scorecard.questionReviews || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 sm:p-5 rounded-lg bg-[#FAF9F6] border border-stone-200 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-semibold text-sm text-stone-900">
                        Round {idx + 1}: {item.question}
                      </p>
                      <span className="shrink-0 px-2.5 py-0.5 rounded bg-white border border-stone-300 font-mono text-xs font-bold text-stone-900">
                        {item.score}/10
                      </span>
                    </div>

                    <div className="grid md:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded bg-white border border-stone-200 space-y-1">
                        <div className="font-mono uppercase text-[10px] text-stone-400">
                          Your Submitted Response
                        </div>
                        <p className="text-stone-700 leading-relaxed">
                          {history[idx]?.answer || "—"}
                        </p>
                      </div>

                      <div className="p-3 rounded bg-white border border-amber-200 space-y-1">
                        <div className="font-mono uppercase text-[10px] text-amber-800">
                          Top 1% Benchmark Answer
                        </div>
                        <p className="text-stone-800 leading-relaxed">
                          {item.betterAnswer}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-stone-600">
                      <strong className="text-stone-900">Panel Critique: </strong>
                      {item.feedback}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-end print:hidden">
              <button
                onClick={() => window.print()}
                className="px-5 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-sm font-medium text-stone-800 transition cursor-pointer"
              >
                Print / Save PDF Dossier
              </button>
              <button
                onClick={resetSession}
                className="px-6 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-sm font-semibold text-white transition cursor-pointer"
              >
                Start New Assessment
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
