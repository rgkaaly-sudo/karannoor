import { useEffect, useRef, useState } from "react";
import {
  ChapterItem,
  getChapters,
  getSubjectsForClass,
  SITE_CONFIG,
  StageFilter,
  trySolveMath,
} from "./data/karanoorData";

interface AiResult {
  title: string;
  answer: string;
  suggestedClass: number;
  suggestedSubject: string;
}

interface ConfettiPiece {
  id: number;
  left: string;
  background: string;
  duration: string;
  delay: string;
}

type ModalState =
  | { type: "none" }
  | { type: "notes"; chapter: ChapterItem }
  | { type: "video"; chapter: ChapterItem }
  | { type: "quiz"; chapter: ChapterItem }
  | { type: "profile" };

const AI_CHIPS = [
  "Relations and Functions ",
  "Electric field",
  "Polymers",
  "15% of 240",
  "Newton's Laws",
];

const STAGE_TABS: { id: StageFilter; label: string }[] = [
  { id: "all", label: "All Classes (1–12)" },
  { id: "junior", label: "Primary (Class 1–5)" },
  { id: "middle", label: "Middle (Class 6–8)" },
  { id: "boards", label: "Boards (Class 9–10)" },
  { id: "senior", label: "Senior (Class 11–12)" },
];

const CONFETTI_COLORS = ["#5a4bda", "#fbbf24", "#16a34a", "#38bdf8", "#ec4899"];

function matchStage(cls: number, stage: StageFilter): boolean {
  if (stage === "junior") return cls >= 1 && cls <= 5;
  if (stage === "middle") return cls >= 6 && cls <= 8;
  if (stage === "boards") return cls >= 9 && cls <= 10;
  if (stage === "senior") return cls >= 11 && cls <= 12;
  return true;
}

export default function App() {
  const [selectedClass, setSelectedClass] = useState<number>(() => {
    const saved = Number(localStorage.getItem("knClass") || 10);
    return saved >= 1 && saved <= 12 ? saved : 10;
  });
  const [selectedSubject, setSelectedSubject] = useState<string>(() => {
    const saved = Number(localStorage.getItem("knClass") || 10);
    return getSubjectsForClass(saved >= 1 && saved <= 12 ? saved : 10)[0];
  });
  const [currentStage, setCurrentStage] = useState<StageFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [studentScore, setStudentScore] = useState<number>(() =>
    Number(localStorage.getItem("knScore") || 0)
  );
  const [scoreBumping, setScoreBumping] = useState(false);
  const [studentName, setStudentName] = useState<string>(
    () => localStorage.getItem("knName") || ""
  );

  const [draftName, setDraftName] = useState("");
  const [draftClass, setDraftClass] = useState(10);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [modal, setModal] = useState<ModalState>({ type: "none" });
  const [toastMsg, setToastMsg] = useState("+10 Pts! Great job!");
  const [toastVisible, setToastVisible] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  const [aiQuery, setAiQuery] = useState("");
  const [aiCardOpen, setAiCardOpen] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [aiTypedText, setAiTypedText] = useState("");
  const [aiError, setAiError] = useState<string | null>(null);

  const scrollProgressRef = useRef<HTMLDivElement | null>(null);
  const aiInputRef = useRef<HTMLInputElement | null>(null);
  const aiSectionRef = useRef<HTMLDivElement | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.width = `${pct}%`;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const reveals = document.querySelectorAll(".reveal");
    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("revealed");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => observer?.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("revealed"));
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
      abortControllerRef.current?.abort();
    };
  }, []);

  function showToast(message: string) {
    setToastMsg(message);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2400);
  }

  function launchConfetti() {
    const batchId = Date.now();
    const pieces: ConfettiPiece[] = Array.from({ length: 28 }, (_, i) => ({
      id: batchId + i,
      left: `${Math.random() * 100}vw`,
      background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      duration: `${0.9 + Math.random() * 0.8}s`,
      delay: `${Math.random() * 0.2}s`,
    }));
    setConfetti((prev) => [...prev, ...pieces]);
    window.setTimeout(() => {
      setConfetti((prev) => prev.filter((p) => p.id < batchId || p.id >= batchId + 28));
    }, 1900);
  }

  function selectClass(cls: number, preferredSubject?: string) {
    const subjects = getSubjectsForClass(cls);
    const nextSubject =
      preferredSubject && subjects.includes(preferredSubject)
        ? preferredSubject
        : subjects[0];
    setSelectedClass(cls);
    setSelectedSubject(nextSubject);
    localStorage.setItem("knClass", String(cls));
    workspaceRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  function focusAISearch() {
    aiSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => aiInputRef.current?.focus(), 350);
  }

  function closeAICard() {
    if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
    abortControllerRef.current?.abort();
    setAiThinking(false);
    setAiCardOpen(false);
  }

  function startTypingAnimation(fullText: string) {
    if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
    setAiTypedText("");
    const tokens = fullText.split(/(\s+)/);
    let idx = 0;
    typingTimerRef.current = window.setInterval(() => {
      if (idx < tokens.length) {
        const nextToken = tokens[idx];
        idx += 1;
        setAiTypedText((prev) => prev + nextToken);
      } else {
        if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
      }
    }, 16);
  }

  async function askKaranoorAI(overrideQuery?: string) {
    const queryText = (overrideQuery ?? aiQuery).trim();
    if (!queryText) {
      showToast("Type a question or topic first!");
      return;
    }

    if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setAiCardOpen(true);
    setAiThinking(true);
    setAiError(null);
    setAiResult(null);
    setAiTypedText("");

    const mathAns = trySolveMath(queryText);
    if (mathAns) {
      const mathResult: AiResult = {
        title: "Math Solution",
        answer: `Step-by-step Result:\n\n${mathAns}`,
        suggestedClass: 0,
        suggestedSubject: "",
      };
      setAiThinking(false);
      setAiResult(mathResult);
      startTypingAnimation(mathResult.answer);
      return;
    }

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: queryText,
          selectedClass,
          studentName,
        }),
        signal: controller.signal,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Unable to get a response from Karanoor AI.");
      }

      const result: AiResult = {
        title: data.title || "Karanoor AI Tutor",
        answer: data.answer || "",
        suggestedClass: Number(data.suggestedClass || 0),
        suggestedSubject: data.suggestedSubject || "",
      };

      setAiThinking(false);
      setAiResult(result);
      startTypingAnimation(result.answer);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setAiThinking(false);
      setAiError(
        err instanceof Error
          ? err.message
          : "Karanoor AI could not connect right now. Please try again."
      );
    }
  }

  function quickAI(text: string) {
    setAiQuery(text);
    void askKaranoorAI(text);
  }

  function openProfileModal() {
    setDraftName(studentName);
    setDraftClass(selectedClass);
    setModal({ type: "profile" });
  }

  function saveProfile() {
    const trimmed = draftName.trim();
    setStudentName(trimmed);
    localStorage.setItem("knName", trimmed);
    selectClass(draftClass);
    setModal({ type: "none" });
    showToast(trimmed ? `Welcome, ${trimmed}!` : `Switched to Class ${draftClass}`);
  }

  function openQuizModal(ch: ChapterItem) {
    setQuizAnswers({});
    setModal({ type: "quiz", chapter: ch });
  }

  function handleQuizOption(qIdx: number, oIdx: number, correctIdx: number) {
    if (quizAnswers[qIdx] !== undefined) return;
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));

    if (oIdx === correctIdx) {
      setStudentScore((prev) => {
        const next = prev + 10;
        localStorage.setItem("knScore", String(next));
        return next;
      });
      setScoreBumping(false);
      window.requestAnimationFrame(() => setScoreBumping(true));
      window.setTimeout(() => setScoreBumping(false), 500);
      launchConfetti();
      showToast("+10 Pts! Correct Answer 🎉");
    } else {
      showToast("Not quite — check the green answer!");
    }
  }

  const subjects = getSubjectsForClass(selectedClass);
  const activeSubject = subjects.includes(selectedSubject)
    ? selectedSubject
    : subjects[0];
  const chapters = getChapters(selectedClass, activeSubject);
  const normalizedFilter = searchQuery.trim().toLowerCase();
  const filteredChapters = normalizedFilter
    ? chapters.filter(
        (ch) =>
          ch.title.toLowerCase().includes(normalizedFilter) ||
          ch.desc.toLowerCase().includes(normalizedFilter) ||
          activeSubject.toLowerCase().includes(normalizedFilter)
      )
    : chapters;

  const visibleClasses = Array.from({ length: 12 }, (_, idx) => idx + 1).filter(
    (c) => matchStage(c, currentStage)
  );

  const jumpSubject =
    aiResult && aiResult.suggestedClass >= 1 && aiResult.suggestedClass <= 12
      ? (() => {
          const subs = getSubjectsForClass(aiResult.suggestedClass);
          const match = subs.find(
            (s) =>
              s.toLowerCase() === aiResult.suggestedSubject.toLowerCase() ||
              s
                .toLowerCase()
                .includes(aiResult.suggestedSubject.toLowerCase().split(" ")[0])
          );
          return match || subs[0];
        })()
      : null;

  return (
    <>
      <div className="scroll-progress" ref={scrollProgressRef} />

      <header>
        <div className="container navbar">
          <div className="nav-left">
            <a href="#" className="brand">
              <div className="karanoor-logo" aria-label="Karanoor Logo">
                <svg width="44" height="44" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="24" cy="24" r="22" fill="#1B2124" stroke="#5A4BDA" strokeWidth="3" />
                  <line x1="16" y1="14" x2="16" y2="34" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="17.5" y1="24" x2="29.5" y2="14.5" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="19.5" y1="22.5" x2="30.5" y2="34" stroke="#A59BFF" strokeWidth="4.2" strokeLinecap="round" />
                  <circle className="logo-star" cx="33.5" cy="13.5" r="2.3" fill="#FBBF24" />
                </svg>
              </div>
              <div className="brand-text">
                <span className="brand-name">{SITE_CONFIG.name}</span>
                <span className="brand-sub">Class 1 – 12</span>
              </div>
            </a>

            <nav className="nav-links">
              <a href="#classes">All Classes (1–12)</a>
              <a href="#workspace">Free Notes</a>
              <a href="#resources">Study Material</a>
            </nav>
          </div>

          <div className="nav-right">
            <div className="nav-search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                placeholder="Filter chapters..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button className="btn-pw-soft" onClick={focusAISearch}>
              Ask AI ✨
            </button>
            <button className="btn-pw" onClick={openProfileModal}>
              {studentName
                ? `Hi, ${studentName} (Cl. ${selectedClass})`
                : "Login / Class"}
            </button>
          </div>
        </div>
      </header>

      <section className="hero-section">
        <div className="hero-blob one" />
        <div className="hero-blob two" />
        <div className="container hero-grid">
          <div>
            <div className="hero-badge">
              <span className="pulse-dot" />
              Karanoor AI + Class 1–12 Study Hub
            </div>
            <h1 className="hero-title">
              Ask Anything. Learn Faster on <span>Karanoor</span>
            </h1>
            <p className="hero-sub">
              Search any Class 1–12 topic, science concept, or math problem with
              our instant AI Search Bar—plus free notes, videos &amp; quizzes.
            </p>

            <div className="ai-search-wrap" ref={aiSectionRef}>
              <div className="ai-border-glow">
                <div className="ai-bar">
                  <div className="ai-sparkle">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                    </svg>
                  </div>
                  <input
                    ref={aiInputRef}
                    type="text"
                    id="aiQueryInput"
                    placeholder="Ask Karanoor AI: "
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void askKaranoorAI();
                    }}
                  />
                  <button className="ai-ask-btn" onClick={() => void askKaranoorAI()}>
                    <span>Ask AI</span>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="22" y1="2" x2="11" y2="13" />
                      <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="ai-suggestions">
                <span className="ai-sug-label">Try asking:</span>
                {AI_CHIPS.map((chip) => (
                  <button key={chip} className="ai-chip" onClick={() => quickAI(chip)}>
                    {chip.trim()}
                  </button>
                ))}
              </div>

              <div className={`ai-answer-card ${aiCardOpen ? "open" : ""}`}>
                <div className="ai-ans-head">
                  <div className="ai-ans-badge">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                    </svg>
                    Karanoor AI Tutor
                  </div>
                  <button className="close-btn ai-close-btn" onClick={closeAICard} aria-label="Close AI answer">
                    ×
                  </button>
                </div>
                <div>
                  {aiThinking && (
                    <div className="ai-thinking">
                      Karanoor AI is thinking <span />
                      <span />
                      <span />
                    </div>
                  )}

                  {!aiThinking && aiError && (
                    <div>
                      <h4 className="ai-ans-title">Karanoor AI</h4>
                      <div className="ai-ans-text">{aiError}</div>
                    </div>
                  )}

                  {!aiThinking && aiResult && (
                    <div>
                      <h4 className="ai-ans-title">{aiResult.title}</h4>
                      <div className="ai-ans-text">{aiTypedText}</div>
                      {jumpSubject && aiResult.suggestedClass > 0 && (
                        <div className="ai-links-row">
                          <button
                            className="ai-jump-btn"
                            onClick={() => selectClass(aiResult.suggestedClass, jumpSubject)}
                          >
                            {`Open Class ${aiResult.suggestedClass} ${jumpSubject} →`}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="hero-btns">
              <a href="#classes" className="btn-pw hero-btn-link">
                Explore Classes 1–12
              </a>
              <a href="#workspace" className="btn-pw-soft hero-btn-link">
                Browse Free Notes
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card-row">
              <div className="mini-feature">
                <div className="mini-icon mini-icon-purple">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                  </svg>
                </div>
                <div>
                  <strong>Smart AI Study Search</strong>
                  <span>Instant formulas, answers &amp; math solver</span>
                </div>
              </div>
              <div className="mini-feature">
                <div className="mini-icon mini-icon-blue">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                  </svg>
                </div>
                <div>
                  <strong>NCERT &amp; Board Notes</strong>
                  <span>Clear chapter summaries for Class 1–12</span>
                </div>
              </div>
              <div className="mini-feature">
                <div className="mini-icon mini-icon-green">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </div>
                <div>
                  <strong>Interactive Quizzes</strong>
                  <span>Instant feedback + confetti rewards</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container stats-bar-wrap reveal">
        <div className="stats-bar">
          <div className="stat-item">
            <strong>Class 1 – 12</strong>
            <span>All School Grades</span>
          </div>
          <div className="stat-item">
            <strong>AI Tutor</strong>
            <span>Instant Doubt Search</span>
          </div>
          <div className="stat-item">
            <strong>Video + PDF</strong>
            <span>Free Study Material</span>
          </div>
          <div className="stat-item">
            <strong className={scoreBumping ? "bump" : ""}>{studentScore} Pts</strong>
            <span>Your Practice Score</span>
          </div>
        </div>
      </div>

      <section className="section" id="classes">
        <div className="container">
          <div className="sec-title-wrap reveal">
            <h2>Explore Class Categories</h2>
            <p>
              Select your class on Karanoor to view all subjects, free notes,
              video classes &amp; quizzes
            </p>
          </div>

          <div className="stage-tabs reveal">
            {STAGE_TABS.map((tab) => (
              <button
                key={tab.id}
                className={`stage-tab ${currentStage === tab.id ? "active" : ""}`}
                onClick={() => setCurrentStage(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="class-cards-grid">
            {visibleClasses.map((c) => {
              const clsSubjects = getSubjectsForClass(c);
              const themeIdx = (c - 1) % 5;
              return (
                <div
                  key={c}
                  className={`pw-cat-card ${c === selectedClass ? "active" : ""}`}
                  onClick={() => selectClass(c)}
                >
                  <div className="cat-info">
                    <h3>Class {c}</h3>
                    <div className="cat-tags">
                      {clsSubjects.slice(0, 3).map((s) => (
                        <span key={s} className="cat-tag">
                          {s}
                        </span>
                      ))}
                    </div>
                    <div className="cat-explore">
                      Explore Class <span className="cat-arrow">→</span>
                    </div>
                  </div>
                  <div className={`cat-circle circle-theme-${themeIdx}`}>{c}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section-bg" id="workspace" ref={workspaceRef}>
        <div className="container">
          <div className="workspace-header reveal">
            <div>
              <h2>{`Class ${selectedClass} — ${activeSubject}`}</h2>
              <p className="workspace-sub">
                Pick a subject below to read notes, watch lectures, or take a quiz
              </p>
            </div>
            <span className="free-badge free-badge-lg">100% Free Access</span>
          </div>

          <div className="subject-pills reveal">
            {subjects.map((sub) => (
              <button
                key={sub}
                className={`sub-pill ${sub === activeSubject ? "active" : ""}`}
                onClick={() => setSelectedSubject(sub)}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="chapter-grid">
            {filteredChapters.length === 0 ? (
              <p className="empty-chapters-msg">
                No matching chapters found. Clear the search box to see all chapters.
              </p>
            ) : (
              filteredChapters.map((ch, idx) => (
                <div key={ch.title} className="pw-batch-card">
                  <div>
                    <div className="batch-top">
                      <span className="batch-pill">{`Chapter ${idx + 1}`}</span>
                      <span className="free-badge">FREE</span>
                    </div>
                    <h3>{ch.title}</h3>
                    <p>{ch.desc}</p>
                  </div>
                  <div className="batch-actions">
                    <button className="b-btn b-btn-notes" onClick={() => setModal({ type: "notes", chapter: ch })}>
                      Read Notes
                    </button>
                    <button className="b-btn b-btn-video" onClick={() => setModal({ type: "video", chapter: ch })}>
                      Watch Video
                    </button>
                    <button className="b-btn b-btn-quiz" onClick={() => openQuizModal(ch)}>
                      Take Quiz
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="section" id="resources">
        <div className="container">
          <div className="sec-title-wrap reveal">
            <h2>Karanoor Study Resources</h2>
            <p>Everything students need for school &amp; board exam success</p>
          </div>

          <div className="resource-grid reveal">
            <div className="res-card res-card-blue" onClick={() => workspaceRef.current?.scrollIntoView({ behavior: "smooth" })}>
              <h3>Chapter Notes &amp; PDFs</h3>
              <p>Easy-to-revise summaries, definitions, and NCERT key points.</p>
              <span>Explore Notes →</span>
            </div>
            <div className="res-card res-card-amber" onClick={() => workspaceRef.current?.scrollIntoView({ behavior: "smooth" })}>
              <h3>Video Lectures</h3>
              <p>Watch concept explanations chapter by chapter from your phone or laptop.</p>
              <span>
                <a
                  href="https://youtu.be/deEFIt511KQ?si=ISWYuc2RGB0hrKAL"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="res-link"
                  onClick={(e) => e.stopPropagation()}
                >
                  Watch Classes
                </a>{" "}
                →
              </span>
            </div>
            <div className="res-card res-card-purple" onClick={focusAISearch}>
              <h3>AI Doubt Solver</h3>
              <p>Type any topic, formula, or math problem in the AI Search Bar for instant help.</p>
              <span>Ask Karanoor AI →</span>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand-row">
                <svg width="38" height="38" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="24" cy="24" r="22" fill="#1B2124" stroke="#5A4BDA" strokeWidth="3" />
                  <line x1="16" y1="14" x2="16" y2="34" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="17.5" y1="24" x2="29.5" y2="14.5" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
                  <line x1="19.5" y1="22.5" x2="30.5" y2="34" stroke="#A59BFF" strokeWidth="4.2" strokeLinecap="round" />
                  <circle cx="33.5" cy="13.5" r="2.3" fill="#FBBF24" />
                </svg>
                <strong className="footer-brand-title">{SITE_CONFIG.name}</strong>
              </div>
              <p className="footer-desc">
                Making quality education simple, structured, and free for Class 1 to 12 students everywhere.Builder By RG
              </p>
            </div>
            <div>
              <strong className="footer-quick-heading">Quick Classes</strong>
              <div className="footer-quick-links">
                {[10, 12, 9, 11].map((c) => (
                  <a
                    key={c}
                    href="#workspace"
                    onClick={(e) => {
                      e.preventDefault();
                      selectClass(c);
                    }}
                  >
                    Class {c}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            {`© 2026 ${SITE_CONFIG.name}. Built for Class 1–12 Students.`}
          </div>
        </div>
      </footer>

      <div
        className={`modal-bg ${modal.type !== "none" ? "open" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setModal({ type: "none" });
        }}
      >
        <div className="modal-card">
          <div className="modal-head">
            <h3>
              {modal.type === "notes" && `Notes — ${modal.chapter.title}`}
              {modal.type === "video" && `Video Class — ${modal.chapter.title}`}
              {modal.type === "quiz" && `Practice Quiz — ${modal.chapter.title}`}
              {modal.type === "profile" && "Student Login / Profile"}
            </h3>
            <button className="close-btn" onClick={() => setModal({ type: "none" })} aria-label="Close modal">
              ×
            </button>
          </div>

          <div>
            {modal.type === "notes" && (
              <div>
                <div className="notes-box">{modal.chapter.notes}</div>
                {modal.chapter.pdfUrl && (
                  <a className="btn-pw modal-pdf-link" href={modal.chapter.pdfUrl} target="_blank" rel="noopener noreferrer">
                    Download PDF Notes
                  </a>
                )}
              </div>
            )}

            {modal.type === "video" && (() => {
              const match = modal.chapter.youtubeUrl.match(
                /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
              );
              return match ? (
                <iframe className="video-frame" src={`https://www.youtube.com/embed/${match[1]}`} allowFullScreen title={modal.chapter.title} />
              ) : (
                <div className="notes-box">
                  {`No YouTube lecture added yet for "${modal.chapter.title}".\n\nSend your YouTube links and I can add them here for you!`}
                </div>
              );
            })()}

            {modal.type === "quiz" &&
              (modal.chapter.quiz || []).map((item, qIdx) => {
                const chosen = quizAnswers[qIdx];
                const locked = chosen !== undefined;
                return (
                  <div key={item.q} className="quiz-item">
                    <h4>{`Q${qIdx + 1}. ${item.q}`}</h4>
                    {item.options.map((opt, oIdx) => {
                      let optClass = "quiz-opt";
                      if (locked) {
                        if (oIdx === item.answer) optClass += " correct";
                        else if (oIdx === chosen) optClass += " wrong";
                      }
                      return (
                        <button key={opt} className={optClass} onClick={() => handleQuizOption(qIdx, oIdx, item.answer)}>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                );
              })}

            {modal.type === "profile" && (
              <div>
                <div className="form-group">
                  <label>Student Name</label>
                  <input type="text" placeholder="Enter your name..." value={draftName} onChange={(e) => setDraftName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Select Your Class</label>
                  <select value={draftClass} onChange={(e) => setDraftClass(Number(e.target.value))}>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((c) => (
                      <option key={c} value={c}>
                        Class {c}
                      </option>
                    ))}
                  </select>
                </div>
                <button className="btn-pw profile-save-btn" onClick={saveProfile}>
                  Save &amp; Start Studying
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`toast ${toastVisible ? "show" : ""}`}>{toastMsg}</div>

      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: piece.left,
            background: piece.background,
            animationDuration: piece.duration,
            animationDelay: piece.delay,
          }}
        />
      ))}
    </>
  );
}