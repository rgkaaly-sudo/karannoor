import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { onAuthStateChanged, User } from "firebase/auth";
import {
  BookOpen,
  Check,
  Copy,
  Flame,
  GraduationCap,
  LogOut,
  Moon,
  PlayCircle,
  Send,
  Sparkles,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import {
  COLLEGE_LEVELS,
  getLevelBadgeText,
  getLevelShort,
  getLevelTitle,
  getSubjectsForClass,
  SCHOOL_LEVELS,
  SITE_CONFIG,
  StageFilter,
  trySolveMath,
} from "./data/karanoorData";
import {
  auth,
  signInWithGmailPopup,
  signOutFirebase,
  subscribeStudentProfile,
  syncOrCreateStudentProfile,
  updateStudentProfile,
} from "./firebase";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { StudyFocusTimer } from "./components/StudyFocusTimer";
import { AmbientBackground } from "./components/AmbientBackground";
import { CollegeToolkit } from "./components/CollegeToolkit";

interface AiSource {
  title: string;
  uri: string;
}

interface AiResult {
  title: string;
  answer: string;
  suggestedClass: number;
  suggestedSubject: string;
  sources?: AiSource[];
}

interface AiHistoryItem {
  role: "user" | "model";
  text: string;
}

interface ConfettiPiece {
  id: number;
  left: string;
  background: string;
  duration: string;
  delay: string;
}

type MobileNavTab = "ai" | "classes" | "tools" | "resources";

type ModalState =
  | { type: "none" }
  | { type: "profile" };

const AI_FOLLOWUPS = [
  { label: "Hinglish me samjhao", prompt: "Explain this simply in Hinglish" },
  { label: "Short 3-line summary", prompt: "Give a short 3-point summary" },
  {
    label: "2 practice MCQs",
    prompt: "Give me 2 quick practice MCQ questions with answers on this",
  },
];

type CollegeStageFilter = "all" | "13" | "14" | "15" | "16";

const SCHOOL_STAGE_TABS: { id: Exclude<StageFilter, "college">; label: string }[] = [
  { id: "all", label: "All Classes (1–12)" },
  { id: "junior", label: "Primary (1–5)" },
  { id: "middle", label: "Middle (6–8)" },
  { id: "boards", label: "Boards (9–10)" },
  { id: "senior", label: "Senior (11–12)" },
];

const COLLEGE_STAGE_TABS: { id: CollegeStageFilter; label: string }[] = [
  { id: "all", label: "All College Streams" },
  { id: "13", label: "B.Tech / Engg." },
  { id: "14", label: "B.Sc Science" },
  { id: "15", label: "B.Com / BBA" },
  { id: "16", label: "B.A. / Exams" },
];

type EducationTrack = "school" | "college";

function sanitizeDetailForTrack(
  detail: string,
  nextTrack: EducationTrack
): string {
  const clean = detail.trim();
  if (!clean) return "";
  if (nextTrack === "college") {
    if (
      /\b(school|vidyalaya|academy|convent|class|cls|std|grade|cbse|icse|ncert|pcm|pcb)\b/i.test(
        clean
      ) ||
      /^\d{1,2}(?:st|nd|rd|th)?$/i.test(clean)
    ) {
      return "";
    }
  } else {
    if (
      /\b(year|sem|semester|b\.?tech|bca|b\.?sc|b\.?com|bba|mba|mca|llb|mbbs|diploma|polytechnic|honors|hons)\b/i.test(
        clean
      )
    ) {
      return "";
    }
  }
  return detail;
}

function formatActiveLevel(
  cls: number,
  collegeCourse: string,
  classDetail = ""
): string {
  const cleanCourse = collegeCourse.trim();
  const cleanDetail = classDetail.trim();
  if (cls >= 13) {
    if (cleanCourse && cleanDetail) return `College · ${cleanCourse} (${cleanDetail})`;
    if (cleanCourse) return `College · ${cleanCourse}`;
    if (cleanDetail) return `${getLevelTitle(cls)} · ${cleanDetail}`;
    return getLevelTitle(cls);
  }
  if (cleanDetail) return `${getLevelTitle(cls)} · ${cleanDetail}`;
  return getLevelTitle(cls);
}

function formatShortLevel(
  cls: number,
  collegeCourse: string,
  classDetail = ""
): string {
  const cleanCourse = collegeCourse.trim();
  const cleanDetail = classDetail.trim();
  if (cls >= 13) {
    const label =
      cleanCourse && cleanDetail
        ? `${cleanCourse} · ${cleanDetail}`
        : cleanCourse || cleanDetail || getLevelShort(cls);
    return label.length > 16 ? `${label.slice(0, 15)}…` : label;
  }
  return getLevelShort(cls);
}

const CONFETTI_COLORS = ["#5a4bda", "#fbbf24", "#10b981", "#38bdf8", "#ec4899"];

function matchStage(cls: number, stage: StageFilter): boolean {
  if (stage === "junior") return cls >= 1 && cls <= 5;
  if (stage === "middle") return cls >= 6 && cls <= 8;
  if (stage === "boards") return cls >= 9 && cls <= 10;
  if (stage === "senior") return cls >= 11 && cls <= 12;
  if (stage === "college") return cls >= 13 && cls <= 16;
  return true;
}

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function getTodayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;
}

function getYesterdayIsoDate(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(
    () => localStorage.getItem("knTheme") !== "light"
  );

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [selectedClass, setSelectedClass] = useState<number>(() => {
    const saved = Number(localStorage.getItem("knClass") || 10);
    return saved >= 1 && saved <= 16 ? saved : 10;
  });
  const [selectedSubject, setSelectedSubject] = useState<string>(() => {
    const saved = Number(localStorage.getItem("knClass") || 10);
    return getSubjectsForClass(saved >= 1 && saved <= 16 ? saved : 10)[0];
  });
  const [currentStage, setCurrentStage] = useState<StageFilter | null>(null);
  const [collegeStage, setCollegeStage] = useState<CollegeStageFilter | null>(null);
  const [studentScore, setStudentScore] = useState<number>(() =>
    Number(localStorage.getItem("knScore") || 0)
  );
  const [studyStreak, setStudyStreak] = useState<number>(() =>
    Number(localStorage.getItem("knStreak") || 1)
  );
  const [scoreBumping, setScoreBumping] = useState(false);
  const [studentName, setStudentName] = useState<string>(
    () => localStorage.getItem("knName") || ""
  );
  const [collegeCourse, setCollegeCourse] = useState<string>(
    () => localStorage.getItem("knCollegeCourse") || ""
  );
  const [classDetail, setClassDetail] = useState<string>(
    () => localStorage.getItem("knClassDetail") || ""
  );
  const [loginName, setLoginName] = useState<string>(
    () => localStorage.getItem("knName") || ""
  );
  const [loginClass, setLoginClass] = useState<number>(() => {
    const saved = Number(localStorage.getItem("knClass") || 10);
    return saved >= 1 && saved <= 16 ? saved : 10;
  });
  const [loginTrack, setLoginTrack] = useState<EducationTrack>(() => {
    const saved = Number(localStorage.getItem("knClass") || 10);
    return saved >= 13 ? "college" : "school";
  });
  const [loginCollegeCourse, setLoginCollegeCourse] = useState<string>(
    () => localStorage.getItem("knCollegeCourse") || ""
  );
  const [loginClassDetail, setLoginClassDetail] = useState<string>(
    () => localStorage.getItem("knClassDetail") || ""
  );
  const [bookmarks, setBookmarks] = useState<string[]>(() =>
    loadStringArray("knBookmarks")
  );
  const [completedChapters, setCompletedChapters] = useState<string[]>(() =>
    loadStringArray("knCompleted")
  );
  const [mobileTab, setMobileTab] = useState<MobileNavTab>("ai");

  // Profile modal draft state
  const [draftName, setDraftName] = useState("");
  const [draftClass, setDraftClass] = useState(10);
  const [draftTrack, setDraftTrack] = useState<EducationTrack>("school");
  const [draftCollegeCourse, setDraftCollegeCourse] = useState("");
  const [draftClassDetail, setDraftClassDetail] = useState("");

  // Modal & Toast & Confetti
  const [modal, setModal] = useState<ModalState>({ type: "none" });
  const [toastMsg, setToastMsg] = useState("+10 Pts! Great job!");
  const [toastVisible, setToastVisible] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  // AI Search state
  const [aiQuery, setAiQuery] = useState("");
  const [aiCardOpen, setAiCardOpen] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [aiTypedText, setAiTypedText] = useState("");
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiCopied, setAiCopied] = useState(false);

  // Refs
  const scrollProgressRef = useRef<HTMLDivElement | null>(null);
  const aiInputRef = useRef<HTMLInputElement | null>(null);
  const aiSectionRef = useRef<HTMLDivElement | null>(null);
  const classesSectionRef = useRef<HTMLElement | null>(null);
  const resourcesSectionRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const aiHistoryRef = useRef<AiHistoryItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("knTheme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModal({ type: "none" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setFirebaseUser(user);
      if (user) {
        const fallbackName =
          localStorage.getItem("knName")?.trim() ||
          user.displayName ||
          user.email?.split("@")[0] ||
          "Student";
        const fallbackClass = Number(localStorage.getItem("knClass") || 10);
        const safeClass =
          fallbackClass >= 1 && fallbackClass <= 16 ? fallbackClass : 10;
        const fallbackCourse =
          safeClass >= 13
            ? (localStorage.getItem("knCollegeCourse") || "").trim().slice(0, 80)
            : "";
        const fallbackDetail = (localStorage.getItem("knClassDetail") || "")
          .trim()
          .slice(0, 80);

        try {
          await syncOrCreateStudentProfile(user.uid, {
            name: fallbackName,
            email: user.email || "",
            photoUrl: user.photoURL || "",
            selectedClass: safeClass,
            collegeCourse: fallbackCourse,
            classDetail: fallbackDetail,
            score: Number(localStorage.getItem("knScore") || 0),
            streak: Number(localStorage.getItem("knStreak") || 1),
            lastStudyDate:
              localStorage.getItem("knLastStudyDate") || getTodayIsoDate(),
            bookmarks: loadStringArray("knBookmarks"),
            completedChapters: loadStringArray("knCompleted"),
          });

          unsubProfile = subscribeStudentProfile(user.uid, (profile) => {
            if (!profile) return;
            setStudentName(profile.name);
            setSelectedClass(profile.selectedClass);
            setCollegeCourse(profile.collegeCourse);
            setClassDetail(profile.classDetail);
            const subs = getSubjectsForClass(profile.selectedClass);
            setSelectedSubject((prev) =>
              subs.includes(prev) ? prev : subs[0]
            );
            setStudentScore(profile.score);
            setStudyStreak(profile.streak);
            setBookmarks(profile.bookmarks);
            setCompletedChapters(profile.completedChapters);

            localStorage.setItem("knName", profile.name);
            localStorage.setItem("knClass", String(profile.selectedClass));
            localStorage.setItem("knCollegeCourse", profile.collegeCourse);
            localStorage.setItem("knClassDetail", profile.classDetail);
            localStorage.setItem("knScore", String(profile.score));
            localStorage.setItem("knStreak", String(profile.streak));
            if (profile.lastStudyDate) {
              localStorage.setItem("knLastStudyDate", profile.lastStudyDate);
            }
            localStorage.setItem(
              "knBookmarks",
              JSON.stringify(profile.bookmarks)
            );
            localStorage.setItem(
              "knCompleted",
              JSON.stringify(profile.completedChapters)
            );
          });
        } catch (err) {
          console.error("Failed to sync student profile:", err);
        }
      }
      setAuthReady(true);
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.width = `${pct}%`;
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
      abortControllerRef.current?.abort();
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    setToastVisible(true);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2500);
  }, []);

  const launchConfetti = useCallback(() => {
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
      setConfetti((prev) =>
        prev.filter((p) => p.id < batchId || p.id >= batchId + 28)
      );
    }, 1900);
  }, []);

  const recordStudyActivity = useCallback(
    (pts: number) => {
      let nextScore = 0;
      setStudentScore((prev) => {
        nextScore = prev + pts;
        localStorage.setItem("knScore", String(nextScore));
        return nextScore;
      });
      setScoreBumping(false);
      window.requestAnimationFrame(() => setScoreBumping(true));
      window.setTimeout(() => setScoreBumping(false), 500);

      const today = getTodayIsoDate();
      const lastDate = localStorage.getItem("knLastStudyDate");
      let nextStreakVal = studyStreak;
      if (lastDate !== today) {
        const yesterday = getYesterdayIsoDate();
        setStudyStreak((prev) => {
          nextStreakVal = lastDate === yesterday ? prev + 1 : Math.max(1, prev);
          localStorage.setItem("knStreak", String(nextStreakVal));
          localStorage.setItem("knLastStudyDate", today);
          return nextStreakVal;
        });
      }

      if (auth.currentUser) {
        void updateStudentProfile(auth.currentUser.uid, {
          score: nextScore,
          streak: nextStreakVal,
          lastStudyDate: today,
        }).catch(console.error);
      }
    },
    [studyStreak]
  );

  const handleTimerComplete = useCallback(
    (minutes: number) => {
      recordStudyActivity(25);
      launchConfetti();
      showToast(`+25 Pts! ${minutes}m focus session complete!`);
    },
    [recordStudyActivity, launchConfetti, showToast]
  );

  function selectClass(cls: number, preferredSubject?: string) {
    const subjects = getSubjectsForClass(cls);
    const nextSubject =
      preferredSubject && subjects.includes(preferredSubject)
        ? preferredSubject
        : subjects[0];
    setSelectedClass((prev) => {
      if ((prev >= 13) !== (cls >= 13)) {
        setCurrentStage(null);
        setCollegeStage(null);
      }
      return cls;
    });
    setSelectedSubject(nextSubject);
    localStorage.setItem("knClass", String(cls));
    if (auth.currentUser) {
      void updateStudentProfile(auth.currentUser.uid, {
        selectedClass: cls,
      }).catch(console.error);
    }
    showToast(`Switched to ${getLevelTitle(cls)}`);
  }

  function focusAISearch() {
    setMobileTab("ai");
    aiSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => aiInputRef.current?.focus(), 300);
  }

  function closeAICard() {
    if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
    abortControllerRef.current?.abort();
    aiHistoryRef.current = [];
    setAiThinking(false);
    setAiCardOpen(false);
    setAiCopied(false);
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
    }, 14);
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
    setAiCopied(false);

    const mathAns = trySolveMath(queryText);
    if (mathAns) {
      const mathResult: AiResult = {
        title: "Math Solution",
        answer: `Step-by-step Result:\n\n${mathAns}`,
        suggestedClass: 0,
        suggestedSubject: "",
      };
      const nextHistory: AiHistoryItem[] = [
        ...aiHistoryRef.current,
        { role: "user", text: queryText },
        { role: "model", text: mathResult.answer },
      ];
      aiHistoryRef.current = nextHistory.slice(-8);
      setAiThinking(false);
      setAiResult(mathResult);
      startTypingAnimation(mathResult.answer);
      return;
    }

    try {
      const clientTimeZone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: queryText,
          selectedClass,
          collegeCourse,
          classDetail,
          studentName,
          clientTimeZone,
          history: aiHistoryRef.current,
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          "Karanoor AI backend (/api/ask) is not reachable right now. Please make sure the Node server is running."
        );
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data?.error || "Unable to get a response from Karanoor AI."
        );
      }

      const result: AiResult = {
        title: data.title || "Karanoor AI",
        answer: data.answer || "",
        suggestedClass: Number(data.suggestedClass || 0),
        suggestedSubject: data.suggestedSubject || "",
        sources: Array.isArray(data.sources) ? data.sources : [],
      };

      const nextHistory: AiHistoryItem[] = [
        ...aiHistoryRef.current,
        { role: "user", text: queryText },
        { role: "model", text: `${result.title}: ${result.answer}` },
      ];
      aiHistoryRef.current = nextHistory.slice(-8);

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

  async function handleGmailLogin() {
    setAuthError(null);
    setGmailLoading(true);
    try {
      const targetClass =
        loginTrack === "college"
          ? loginClass >= 13 && loginClass <= 16
            ? loginClass
            : 13
          : loginClass >= 1 && loginClass <= 12
          ? loginClass
          : 10;
      const customCourse = "";
      const customDetail =
        loginTrack === "school"
          ? sanitizeDetailForTrack(loginClassDetail, "school").trim().slice(0, 80)
          : "";
      const typedName = loginName.trim().slice(0, 80);

      localStorage.setItem("knClass", String(targetClass));
      localStorage.setItem("knCollegeCourse", customCourse);
      localStorage.setItem("knClassDetail", customDetail);
      if (typedName) {
        localStorage.setItem("knName", typedName);
      }

      const cred = await signInWithGmailPopup();
      const displayName =
        typedName ||
        cred.user.displayName ||
        cred.user.email?.split("@")[0] ||
        "Student";

      await syncOrCreateStudentProfile(cred.user.uid, {
        name: displayName,
        email: cred.user.email || "",
        photoUrl: cred.user.photoURL || "",
        selectedClass: targetClass,
        collegeCourse: customCourse,
        classDetail: customDetail,
        score: Number(localStorage.getItem("knScore") || 0),
        streak: Number(localStorage.getItem("knStreak") || 1),
        lastStudyDate:
          localStorage.getItem("knLastStudyDate") || getTodayIsoDate(),
        bookmarks: loadStringArray("knBookmarks"),
        completedChapters: loadStringArray("knCompleted"),
      });

      await updateStudentProfile(cred.user.uid, {
        ...(typedName ? { name: typedName } : {}),
        selectedClass: targetClass,
        collegeCourse: customCourse,
        classDetail: customDetail,
      });

      setStudentName(displayName);
      setSelectedClass(targetClass);
      setCollegeCourse(customCourse);
      setClassDetail(customDetail);
      const subs = getSubjectsForClass(targetClass);
      setSelectedSubject(subs[0]);
      localStorage.setItem("knName", displayName);
      setModal({ type: "none" });
      showToast(`Connected with Gmail: ${displayName}`);
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "auth/popup-closed-by-user") {
        setAuthError("Sign-in popup closed. Please try again.");
      } else if (code === "auth/popup-blocked") {
        setAuthError(
          "Popup was blocked by browser. Please allow popups and click Continue with Gmail again."
        );
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : "Could not sign in with Gmail. Please try again."
        );
      }
    } finally {
      setGmailLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await signOutFirebase();
    } catch (err) {
      console.error("Sign out warning:", err);
    }
    setFirebaseUser(null);
    setModal({ type: "none" });
    setLoginName(studentName);
    setLoginClass(selectedClass);
    setLoginTrack(selectedClass >= 13 ? "college" : "school");
    setLoginCollegeCourse(collegeCourse);
    setLoginClassDetail(classDetail);
    showToast("Logged out successfully");
  }

  async function copyAiAnswer() {
    if (!aiResult?.answer) return;
    try {
      await navigator.clipboard.writeText(`${aiResult.title}\n\n${aiResult.answer}`);
      setAiCopied(true);
      showToast("Copied AI answer!");
      window.setTimeout(() => setAiCopied(false), 1800);
    } catch {
      showToast("Copy unavailable in this browser.");
    }
  }

  function openProfileModal() {
    const track: EducationTrack = selectedClass >= 13 ? "college" : "school";
    setDraftName(studentName);
    setDraftClass(selectedClass);
    setDraftTrack(track);
    setDraftCollegeCourse(collegeCourse);
    setDraftClassDetail(sanitizeDetailForTrack(classDetail, track));
    setModal({ type: "profile" });
  }

  function saveProfile() {
    const trimmed = draftName.trim();
    const targetClass =
      draftTrack === "college"
        ? draftClass >= 13 && draftClass <= 16
          ? draftClass
          : 13
        : draftClass >= 1 && draftClass <= 12
        ? draftClass
        : 10;
    const targetCourse = "";
    const targetDetail =
      draftTrack === "school"
        ? sanitizeDetailForTrack(draftClassDetail, "school").trim().slice(0, 80)
        : "";

    setStudentName(trimmed || "Student");
    setCollegeCourse(targetCourse);
    setClassDetail(targetDetail);
    localStorage.setItem("knName", trimmed || "Student");
    localStorage.setItem("knCollegeCourse", targetCourse);
    localStorage.setItem("knClassDetail", targetDetail);
    if (auth.currentUser) {
      void updateStudentProfile(auth.currentUser.uid, {
        name: trimmed || "Student",
        selectedClass: targetClass,
        collegeCourse: targetCourse,
        classDetail: targetDetail,
      }).catch(console.error);
    }
    selectClass(targetClass);
    setModal({ type: "none" });
    showToast(
      trimmed
        ? `Updated: ${trimmed} (${formatActiveLevel(targetClass, targetCourse, targetDetail)})`
        : `Switched to ${formatActiveLevel(targetClass, targetCourse, targetDetail)}`
    );
  }

  const subjects = getSubjectsForClass(selectedClass);
  const activeSubject = subjects.includes(selectedSubject)
    ? selectedSubject
    : subjects[0];

  const isCollegeMode = selectedClass >= 13;

  const visibleSchoolClasses =
    !isCollegeMode && currentStage
      ? SCHOOL_LEVELS.filter((c) => matchStage(c, currentStage))
      : [];

  const visibleCollegeLevels =
    isCollegeMode && collegeStage
      ? COLLEGE_LEVELS.filter(
          (c) => collegeStage === "all" || String(c) === collegeStage
        )
      : [];

  const jumpSubject =
    aiResult && aiResult.suggestedClass >= 1 && aiResult.suggestedClass <= 16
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
    <MotionConfig reducedMotion="user">
      <AmbientBackground darkMode={darkMode} />

      <AnimatePresence mode="wait">
        {!authReady ? (
          <motion.main
            key="auth-loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="login-gate"
          >
            <div className="login-card" style={{ textAlign: "center" }}>
              <div className="ai-thinking" style={{ justifyContent: "center" }}>
                Connecting Karanoor <span />
                <span />
                <span />
              </div>
            </div>
          </motion.main>
        ) : !firebaseUser ? (
          <motion.main
            key="login-gate"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="login-gate"
          >
            <div className="login-card">
              <div className="login-brand-head">
                <div className="brand">
                  <div className="karanoor-logo" aria-label="Karanoor Logo">
                    <svg
                      width="42"
                      height="42"
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="24"
                        cy="24"
                        r="22"
                        fill="#1B2124"
                        stroke="#5A4BDA"
                        strokeWidth="3"
                      />
                      <line
                        x1="16"
                        y1="14"
                        x2="16"
                        y2="34"
                        stroke="#FFFFFF"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="17.5"
                        y1="24"
                        x2="29.5"
                        y2="14.5"
                        stroke="#FFFFFF"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="19.5"
                        y1="22.5"
                        x2="30.5"
                        y2="34"
                        stroke="#A59BFF"
                        strokeWidth="4.2"
                        strokeLinecap="round"
                      />
                      <circle
                        className="logo-star"
                        cx="33.5"
                        cy="13.5"
                        r="2.3"
                        fill="#FBBF24"
                      />
                    </svg>
                  </div>
                  <div className="brand-text">
                    <span className="brand-name">{SITE_CONFIG.name}</span>
                    <span className="brand-sub">Class 1–12 &amp; College</span>
                  </div>
                </div>

                <button
                  type="button"
                  className="icon-toggle-btn"
                  onClick={() => setDarkMode((d) => !d)}
                  aria-label={
                    darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"
                  }
                >
                  {darkMode ? <Sun size={17} /> : <Moon size={17} />}
                </button>
              </div>

              <h1 className="login-title">Login with Gmail</h1>
              <p className="login-sub">
                Apna naam fill karein, School ya College select karke apni details
                bharein aur Gmail se login karein.
              </p>

              {authError && <div className="login-error-box">{authError}</div>}

              <div className="form-group">
                <label htmlFor="loginNameInput">Student Name</label>
                <input
                  id="loginNameInput"
                  type="text"
                  placeholder="Apna naam fill karein..."
                  value={loginName}
                  maxLength={80}
                  onChange={(e) => setLoginName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Select School or College</label>
                <div className="track-toggle" role="tablist" aria-label="School or College">
                  <button
                    type="button"
                    className={`track-toggle-btn ${loginTrack === "school" ? "active" : ""}`}
                    onClick={() => {
                      setLoginTrack("school");
                      if (loginClass > 12) setLoginClass(10);
                      setLoginClassDetail((prev) =>
                        sanitizeDetailForTrack(prev, "school")
                      );
                    }}
                  >
                    School (1–12)
                  </button>
                  <button
                    type="button"
                    className={`track-toggle-btn ${loginTrack === "college" ? "active" : ""}`}
                    onClick={() => {
                      setLoginTrack("college");
                      if (loginClass <= 12) setLoginClass(13);
                      setLoginClassDetail((prev) =>
                        sanitizeDetailForTrack(prev, "college")
                      );
                    }}
                  >
                    College / Degree
                  </button>
                </div>

                {loginTrack === "school" ? (
                  <div>
                    <div className="course-fill-box">
                      <label htmlFor="loginSchoolClassSelect">
                        Select Class (1–12)
                      </label>
                      <select
                        id="loginSchoolClassSelect"
                        value={loginClass <= 12 ? loginClass : 10}
                        onChange={(e) => setLoginClass(Number(e.target.value))}
                      >
                        {SCHOOL_LEVELS.map((c) => (
                          <option key={c} value={c}>
                            {getLevelTitle(c)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="course-fill-box">
                      <label htmlFor="loginSchoolNameInput">
                        School Name Fill Karein
                      </label>
                      <input
                        id="loginSchoolNameInput"
                        type="text"
                        placeholder="Apne school ka naam likhein"
                        value={loginClassDetail}
                        maxLength={80}
                        onChange={(e) => setLoginClassDetail(e.target.value)}
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="login-class-grid">
                      {COLLEGE_LEVELS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          className={`login-class-chip is-college ${
                            loginClass === c ? "active" : ""
                          }`}
                          onClick={() => setLoginClass(c)}
                        >
                          {getLevelShort(c)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                className="google-signin-btn"
                onClick={() => void handleGmailLogin()}
                disabled={gmailLoading}
              >
                <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>
                  {gmailLoading ? "Connecting Gmail..." : "Continue with Gmail"}
                </span>
              </button>
            </div>
          </motion.main>
        ) : (
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="app-shell"
          >
            <div className="scroll-progress" ref={scrollProgressRef} />

            {/* Navbar */}
            <header>
              <div className="container navbar">
                <div className="nav-left">
                  <a href="#" className="brand">
                    <div className="karanoor-logo" aria-label="Karanoor Logo">
                      <svg
                        width="42"
                        height="42"
                        viewBox="0 0 48 48"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle
                          cx="24"
                          cy="24"
                          r="22"
                          fill="#1B2124"
                          stroke="#5A4BDA"
                          strokeWidth="3"
                        />
                        <line
                          x1="16"
                          y1="14"
                          x2="16"
                          y2="34"
                          stroke="#FFFFFF"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                        <line
                          x1="17.5"
                          y1="24"
                          x2="29.5"
                          y2="14.5"
                          stroke="#FFFFFF"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                        <line
                          x1="19.5"
                          y1="22.5"
                          x2="30.5"
                          y2="34"
                          stroke="#A59BFF"
                          strokeWidth="4.2"
                          strokeLinecap="round"
                        />
                        <circle
                          className="logo-star"
                          cx="33.5"
                          cy="13.5"
                          r="2.3"
                          fill="#FBBF24"
                        />
                      </svg>
                    </div>
                    <div className="brand-text">
                      <span className="brand-name">{SITE_CONFIG.name}</span>
                      <span className="brand-sub">
                        {isCollegeMode
                          ? collegeCourse.trim() || "College & Degree Hub"
                          : classDetail.trim() || "Class 1–12 School"}
                      </span>
                    </div>
                  </a>

                  <nav className="nav-links">
                    <a href="#classes">
                      {isCollegeMode ? "College Streams" : "Classes"}
                    </a>
                    {isCollegeMode && (
                      <a href="#college-toolkit">College Tools</a>
                    )}
                    <a href="#resources">Resources</a>
                  </nav>
                </div>

                <div className="nav-right">

                  <button
                    type="button"
                    className="icon-toggle-btn"
                    onClick={() => setDarkMode((d) => !d)}
                    aria-label={
                      darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"
                    }
                    title={darkMode ? "Light Mode" : "Dark Mode"}
                  >
                    {darkMode ? <Sun size={17} /> : <Moon size={17} />}
                  </button>

                  <PWAInstallButton />

                  <button
                    type="button"
                    className="btn-pw-soft nav-ask-desktop"
                    onClick={focusAISearch}
                  >
                    <Sparkles size={15} />
                    <span>Ask AI</span>
                  </button>

                  <button
                    type="button"
                    className="btn-pw"
                    onClick={openProfileModal}
                  >
                    {firebaseUser?.photoURL && (
                      <img
                        src={firebaseUser.photoURL}
                        alt=""
                        className="nav-avatar"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <span>
                      {studentName
                        ? `${studentName} · ${formatShortLevel(selectedClass, collegeCourse, classDetail)}`
                        : formatActiveLevel(selectedClass, collegeCourse, classDetail)}
                    </span>
                  </button>
                </div>
              </div>
            </header>

            {/* Hero Section with Karanoor AI Search Bar */}
            <section className="hero-section">
              <div className="container hero-grid">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="hero-kicker">
                    <Sparkles size={14} />
                    <span>
                      {`Karanoor AI · ${formatActiveLevel(selectedClass, collegeCourse, classDetail)}`}
                    </span>
                  </div>

                  <h1 className="hero-title">
                    Ask Anything. Learn Faster on <span>Karanoor</span>
                  </h1>

                  <p className="hero-sub">
                    {isCollegeMode
                      ? "Search university subjects, 5 & 10 mark exam questions, assignments, coding/DSA, or concepts with instant AI answers—plus degree notes & quick prep."
                      : "Search any Class 1–12 topic, NCERT concept, math problem, or general question with instant AI answers—plus notes, flashcards & quizzes."}
                  </p>

                  {/* AI SEARCH BAR */}
                  <div className="ai-search-wrap" ref={aiSectionRef}>
                    <div className="ai-border-glow">
                      <div className="ai-bar">
                        <div className="ai-sparkle">
                          <Sparkles size={20} />
                        </div>
                        <input
                          ref={aiInputRef}
                          type="text"
                          id="aiQueryInput"
                          placeholder={
                            isCollegeMode
                              ? "Ask university doubts, code, or exam questions..."
                              : "Ask Karanoor AI anything..."
                          }
                          value={aiQuery}
                          onChange={(e) => setAiQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") void askKaranoorAI();
                          }}
                        />
                        {aiQuery && (
                          <button
                            type="button"
                            className="ai-clear-btn"
                            onClick={() => {
                              setAiQuery("");
                              aiInputRef.current?.focus();
                            }}
                            aria-label="Clear question"
                          >
                            <X size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="ai-ask-btn"
                          onClick={() => void askKaranoorAI()}
                        >
                          <span>Ask AI</span>
                          <Send size={15} />
                        </button>
                      </div>
                    </div>

                    {/* AI Answer Card */}
                    <AnimatePresence>
                      {aiCardOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.98 }}
                          transition={{
                            duration: 0.22,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="ai-answer-card"
                        >
                          <div className="ai-ans-head">
                            <div className="ai-ans-badge">
                              <Sparkles size={15} />
                              <span>Karanoor AI</span>
                            </div>
                            <div className="ai-ans-actions">
                              {!aiThinking && aiResult && (
                                <button
                                  type="button"
                                  className="ai-icon-btn"
                                  onClick={() => void copyAiAnswer()}
                                >
                                  {aiCopied ? (
                                    <Check size={13} />
                                  ) : (
                                    <Copy size={13} />
                                  )}
                                  <span>{aiCopied ? "Copied" : "Copy"}</span>
                                </button>
                              )}
                              <button
                                type="button"
                                className="close-btn ai-close-btn"
                                onClick={closeAICard}
                                aria-label="Close AI answer"
                              >
                                ×
                              </button>
                            </div>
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
                                <h4 className="ai-ans-title">
                                  {aiResult.title}
                                </h4>
                                <div className="ai-ans-text">{aiTypedText}</div>

                                {aiResult.sources &&
                                  aiResult.sources.length > 0 && (
                                    <div className="ai-sources-row">
                                      <span className="ai-sources-label">
                                        Web Sources:
                                      </span>
                                      {aiResult.sources.map((src) => (
                                        <a
                                          key={src.uri}
                                          href={src.uri}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="ai-source-link"
                                        >
                                          {src.title}
                                        </a>
                                      ))}
                                    </div>
                                  )}

                                <div className="ai-followup-row">
                                  {AI_FOLLOWUPS.map((item) => (
                                    <button
                                      key={item.label}
                                      type="button"
                                      className="ai-followup-btn"
                                      onClick={() =>
                                        void askKaranoorAI(item.prompt)
                                      }
                                    >
                                      {item.label}
                                    </button>
                                  ))}

                                  {jumpSubject &&
                                    aiResult.suggestedClass > 0 && (
                                      <button
                                        type="button"
                                        className="ai-jump-btn"
                                        onClick={() =>
                                          selectClass(
                                            aiResult.suggestedClass,
                                            jumpSubject
                                          )
                                        }
                                      >
                                        {`Open ${getLevelShort(aiResult.suggestedClass)} ${jumpSubject} →`}
                                      </button>
                                    )}
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

            <div className="hero-btns">
              <a
                href={isCollegeMode ? "#college-toolkit" : "#classes"}
                className="btn-pw hero-btn-link"
              >
                {isCollegeMode ? "Open College Toolkit" : "Explore Classes 1–12"}
              </a>
              <a href="#resources" className="btn-pw-soft hero-btn-link">
                Study Resources
              </a>
            </div>
          </motion.div>

          {/* Right Panel: Interactive Study Snapshot + Focus Timer */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="hero-visual"
          >
            <div className="hero-snapshot-top">
              <div className="snapshot-greeting">
                <strong>
                  {studentName
                    ? `${studentName}'s Study Desk`
                    : `${formatActiveLevel(selectedClass, collegeCourse, classDetail)} Study Desk`}
                </strong>
                <span>
                  {isCollegeMode && (collegeCourse || classDetail)
                    ? `${[collegeCourse, classDetail].filter(Boolean).join(" · ")} · ${activeSubject}`
                    : classDetail.trim()
                    ? `Class ${selectedClass} · ${classDetail.trim()} · ${activeSubject}`
                    : `${activeSubject} · Ready to revise`}
                </span>
              </div>
              <div className="snapshot-streak tabular-nums">
                <Flame size={16} />
                <span>{studyStreak}d Streak</span>
              </div>
            </div>

            <StudyFocusTimer onSessionComplete={handleTimerComplete} />
          </motion.div>
        </div>
      </section>

      {/* Floating Stat Strip */}
      <div className="container stats-bar-wrap">
        <div className="stats-bar">
          <div className="stat-item">
            <strong className="tabular-nums">
              {isCollegeMode
                ? formatShortLevel(selectedClass, collegeCourse, classDetail)
                : "Class 1–12"}
            </strong>
            <span>
              {isCollegeMode ? "College & Career Mode" : "School Learning Hub"}
            </span>
          </div>
          <div className="stat-item">
            <strong className="tabular-nums">{studyStreak} Days</strong>
            <span>Study Streak</span>
          </div>
          <div className="stat-item">
            <strong className="tabular-nums">{completedChapters.length}</strong>
            <span>{isCollegeMode ? "Units Completed" : "Chapters Completed"}</span>
          </div>
          <div className="stat-item">
            <strong className={`tabular-nums ${scoreBumping ? "bump" : ""}`}>
              {studentScore} Pts
            </strong>
            <span>Practice Score</span>
          </div>
        </div>
      </div>

      {/* College Essential Toolkit (Visible only in College Mode) */}
      {isCollegeMode && (
        <CollegeToolkit
          courseLabel={collegeCourse.trim() || getLevelTitle(selectedClass)}
          classDetail={classDetail}
          subjects={subjects}
          activeSubject={activeSubject}
          onSelectSubject={setSelectedSubject}
          onAskAI={(prompt) => {
            setAiQuery(prompt);
            aiSectionRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
            void askKaranoorAI(prompt);
          }}
        />
      )}

      {/* Section 1: Mode-Specific Class / College Stream Selector */}
      <section className="section" id="classes" ref={classesSectionRef}>
        <div className="container">
          <div className="sec-title-wrap">
            <h2>
              {isCollegeMode
                ? "Explore College Streams"
                : "Explore School Classes"}
            </h2>
            <p>
              {isCollegeMode
                ? "Select a College stream on Karanoor to view degree units, notes, 3D flashcards & quizzes"
                : "Select your Class (1–12) on Karanoor to view subjects, notes, 3D flashcards, video classes & quizzes"}
            </p>
          </div>

          {!isCollegeMode ? (
            <>
              <div className="stage-tabs">
                {SCHOOL_STAGE_TABS.map((tab) => {
                  const isActive = currentStage === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={`stage-tab ${isActive ? "active" : ""}`}
                      onClick={() =>
                        setCurrentStage((prev) =>
                          prev === tab.id ? null : tab.id
                        )
                      }
                    >
                      {isActive && (
                        <motion.span
                          layoutId="stageTabActive"
                          className="stage-tab-pill-bg"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                        />
                      )}
                      <span className="stage-tab-label">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence initial={false}>
                {currentStage !== null && (
                  <motion.div
                    key={currentStage}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="class-cards-grid"
                  >
                    {visibleSchoolClasses.map((c) => {
                      const clsSubjects = getSubjectsForClass(c);
                      const themeIdx = (c - 1) % 5;
                      const isSelected = c === selectedClass;
                      return (
                        <motion.div
                          layout
                          key={c}
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.985 }}
                          transition={{ duration: 0.18 }}
                          className={`pw-cat-card ${isSelected ? "active" : ""}`}
                          onClick={() => selectClass(c)}
                        >
                          <div className="cat-info">
                            <h3>{getLevelTitle(c)}</h3>
                            <div className="cat-subjects-line">
                              {clsSubjects.slice(0, 3).join(" · ")}
                            </div>
                            <div className="cat-explore">
                              <span>
                                {isSelected ? "Selected Class" : "Explore Class"}
                              </span>
                              <span>→</span>
                            </div>
                          </div>
                          <div
                            className={`cat-circle circle-theme-${themeIdx} tabular-nums`}
                          >
                            {getLevelBadgeText(c)}
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <>
              <div className="stage-tabs">
                {COLLEGE_STAGE_TABS.map((tab) => {
                  const isActive = collegeStage === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={`stage-tab ${isActive ? "active" : ""}`}
                      onClick={() =>
                        setCollegeStage((prev) =>
                          prev === tab.id ? null : tab.id
                        )
                      }
                    >
                      {isActive && (
                        <motion.span
                          layoutId="collegeStageTabActive"
                          className="stage-tab-pill-bg"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                        />
                      )}
                      <span className="stage-tab-label">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence initial={false}>
                {collegeStage !== null && (
                  <motion.div
                    key={collegeStage}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="class-cards-grid"
                  >
                    {visibleCollegeLevels.map((c) => {
                      const clsSubjects = getSubjectsForClass(c);
                      const themeIdx = (c - 1) % 5;
                      const isSelected = c === selectedClass;
                      return (
                        <motion.div
                          layout
                          key={c}
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.985 }}
                          transition={{ duration: 0.18 }}
                          className={`pw-cat-card ${isSelected ? "active" : ""}`}
                          onClick={() => selectClass(c)}
                        >
                          <div className="cat-info">
                            <h3>{getLevelTitle(c)}</h3>
                            <div className="cat-subjects-line">
                              {clsSubjects.slice(0, 3).join(" · ")}
                            </div>
                            <div className="cat-explore">
                              <span>
                                {isSelected
                                  ? "Selected Stream"
                                  : "Explore Stream"}
                              </span>
                              <span>→</span>
                            </div>
                          </div>
                          <div
                            className={`cat-circle circle-theme-${themeIdx} tabular-nums`}
                          >
                            {getLevelBadgeText(c)}
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </section>

      {/* Section 2: Study Resources */}
      <section className="section section-bg" id="resources" ref={resourcesSectionRef}>
        <div className="container">
          <div className="sec-title-wrap">
            <h2>
              {isCollegeMode
                ? "Karanoor College Resources"
                : "Karanoor Study Resources"}
            </h2>
            <p>
              {isCollegeMode
                ? "Everything college students need for semester exams, assignments & placements"
                : "Everything students need for school & board exam success"}
            </p>
          </div>

          <div className="resource-grid">
            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.18 }}
              className="res-card"
              onClick={() => {
                const prompt = `Give crisp revision notes and 3 quick Q&A flashcards for ${formatActiveLevel(selectedClass, collegeCourse, classDetail)} ${activeSubject}.`;
                setAiQuery(prompt);
                focusAISearch();
                void askKaranoorAI(prompt);
              }}
            >
              <div className="res-icon-wrap mini-icon-blue">
                <BookOpen size={20} />
              </div>
              <h3>
                {isCollegeMode
                  ? "Unit Notes & Flashcards"
                  : "Chapter Notes & Flashcards"}
              </h3>
              <p>
                Instant AI-generated summaries, key definitions, and quick
                revision cards for your selected level.
              </p>
              <span>Ask AI for Notes →</span>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.18 }}
              className="res-card"
              onClick={() =>
                classesSectionRef.current?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <div className="res-icon-wrap mini-icon-amber">
                <PlayCircle size={20} />
              </div>
              <h3>Video Lectures</h3>
              <p>
                Watch concept explanations chapter by chapter from your phone or
                laptop.
              </p>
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
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              transition={{ duration: 0.18 }}
              className="res-card"
              onClick={focusAISearch}
            >
              <div className="res-icon-wrap mini-icon-purple">
                <Sparkles size={20} />
              </div>
              <h3>AI Doubt Solver</h3>
              <p>
                Type any topic, formula, math problem, or general question in
                the AI bar for instant help.
              </p>
              <span>Ask Karanoor AI →</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand-row">
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 48 48"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="24"
                    cy="24"
                    r="22"
                    fill="#1B2124"
                    stroke="#5A4BDA"
                    strokeWidth="3"
                  />
                  <line
                    x1="16"
                    y1="14"
                    x2="16"
                    y2="34"
                    stroke="#FFFFFF"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="17.5"
                    y1="24"
                    x2="29.5"
                    y2="14.5"
                    stroke="#FFFFFF"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="19.5"
                    y1="22.5"
                    x2="30.5"
                    y2="34"
                    stroke="#A59BFF"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                  <circle cx="33.5" cy="13.5" r="2.3" fill="#FBBF24" />
                </svg>
                <strong className="footer-brand-title">
                  {SITE_CONFIG.name}
                </strong>
              </div>
              <p className="footer-desc">
                {isCollegeMode
                  ? "Making university & degree learning structured, practical, and free for College students everywhere. Built by RG."
                  : "Making quality education simple, structured, and free for Class 1–12 students everywhere. Built by RG."}
              </p>
            </div>
            <div>
              <strong className="footer-quick-heading">Quick Access</strong>
              <div className="footer-quick-links">
                {(isCollegeMode ? COLLEGE_LEVELS : [8, 9, 10, 11, 12]).map((c) => (
                  <a
                    key={c}
                    href={isCollegeMode ? "#college-toolkit" : "#classes"}
                    onClick={(e) => {
                      e.preventDefault();
                      selectClass(c);
                    }}
                  >
                    {getLevelShort(c)}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            {isCollegeMode
              ? `© 2026 ${SITE_CONFIG.name}. Built for College & Degree Students.`
              : `© 2026 ${SITE_CONFIG.name}. Built for Class 1–12 Students.`}
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
        <button
          type="button"
          className={`mobile-tab-btn ${mobileTab === "ai" ? "active" : ""}`}
          onClick={focusAISearch}
        >
          <Sparkles size={19} />
          <span>Ask AI</span>
        </button>
        <button
          type="button"
          className={`mobile-tab-btn ${mobileTab === "classes" ? "active" : ""}`}
          onClick={() => {
            setMobileTab("classes");
            classesSectionRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <GraduationCap size={19} />
          <span>{isCollegeMode ? "Streams" : "Classes"}</span>
        </button>
        {isCollegeMode && (
          <button
            type="button"
            className={`mobile-tab-btn ${mobileTab === "tools" ? "active" : ""}`}
            onClick={() => {
              setMobileTab("tools");
              document
                .getElementById("college-toolkit")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <Wrench size={19} />
            <span>Tools</span>
          </button>
        )}
        <button
          type="button"
          className={`mobile-tab-btn ${mobileTab === "resources" ? "active" : ""}`}
          onClick={() => {
            setMobileTab("resources");
            resourcesSectionRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <BookOpen size={19} />
          <span>Resources</span>
        </button>
      </nav>

      {/* Modal */}
      <AnimatePresence>
        {modal.type !== "none" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="modal-bg"
            onClick={(e) => {
              if (e.target === e.currentTarget) setModal({ type: "none" });
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="modal-card"
            >
              <div className="modal-head">
                <div>
                  <span className="modal-kicker">Student Profile</span>
                  <h3>Gmail Profile &amp; Academic Level</h3>
                </div>
                <button
                  type="button"
                  className="close-btn"
                  onClick={() => setModal({ type: "none" })}
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>

              {modal.type === "profile" && (
                <div>
                  <div className="profile-gmail-card">
                    {firebaseUser?.photoURL && (
                      <img
                        src={firebaseUser.photoURL}
                        alt={firebaseUser.displayName || "Gmail Avatar"}
                        className="profile-gmail-avatar"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="profile-gmail-meta">
                      <strong>Connected with Gmail</strong>
                      <span>{firebaseUser?.email || "Google Account"}</span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="profileNameInput">Student Name</label>
                    <input
                      id="profileNameInput"
                      type="text"
                      placeholder="Enter your name..."
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>School or College</label>
                    <div className="track-toggle" role="tablist" aria-label="Profile School or College">
                      <button
                        type="button"
                        className={`track-toggle-btn ${draftTrack === "school" ? "active" : ""}`}
                        onClick={() => {
                          setDraftTrack("school");
                          if (draftClass > 12) setDraftClass(10);
                          setDraftClassDetail((prev) =>
                            sanitizeDetailForTrack(prev, "school")
                          );
                        }}
                      >
                        School (1–12)
                      </button>
                      <button
                        type="button"
                        className={`track-toggle-btn ${draftTrack === "college" ? "active" : ""}`}
                        onClick={() => {
                          setDraftTrack("college");
                          if (draftClass <= 12) setDraftClass(13);
                          setDraftClassDetail((prev) =>
                            sanitizeDetailForTrack(prev, "college")
                          );
                        }}
                      >
                        College / Degree
                      </button>
                    </div>
                  </div>

                  {draftTrack === "school" ? (
                    <>
                      <div className="form-group">
                        <label htmlFor="profileClassSelect">Select Class (1–12)</label>
                        <select
                          id="profileClassSelect"
                          value={draftClass <= 12 ? draftClass : 10}
                          onChange={(e) => setDraftClass(Number(e.target.value))}
                        >
                          {SCHOOL_LEVELS.map((c) => (
                            <option key={c} value={c}>
                              {getLevelTitle(c)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label htmlFor="profileSchoolNameInput">
                          School Name Fill Karein
                        </label>
                        <input
                          id="profileSchoolNameInput"
                          type="text"
                          placeholder="Apne school ka naam likhein"
                          value={draftClassDetail}
                          maxLength={80}
                          onChange={(e) => setDraftClassDetail(e.target.value)}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="form-group">
                        <label htmlFor="profileCollegeStreamSelect">
                          College Subject Stream
                        </label>
                        <select
                          id="profileCollegeStreamSelect"
                          value={draftClass >= 13 ? draftClass : 13}
                          onChange={(e) => setDraftClass(Number(e.target.value))}
                        >
                          {COLLEGE_LEVELS.map((c) => (
                            <option key={c} value={c}>
                              {getLevelTitle(c)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                  <button
                    type="button"
                    className="btn-pw profile-save-btn"
                    onClick={saveProfile}
                  >
                    Save &amp; Start Studying
                  </button>
                  <button
                    type="button"
                    className="logout-btn"
                    onClick={() => void handleLogout()}
                  >
                    <LogOut
                      size={14}
                      style={{ display: "inline", marginRight: 6 }}
                    />
                    Logout / Switch Gmail
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Popup */}
      <AnimatePresence>
        {toastVisible && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="toast"
          >
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confetti */}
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

      <OfflineIndicator />
    </MotionConfig>
  );
}
