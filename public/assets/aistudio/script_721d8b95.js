const SITE_CONFIG = {
  name: "Karanoor"
};

const CUSTOM_CONTENT = {
  "1": {
    "Mathematics": [
      {
        title: "Chapter 1: Numbers 1 to 20",
        desc: "Learn counting, number names, and comparing numbers.",
        notes: "Important Points:\n• Numbers go in order: 1, 2, 3, 4, 5...\n• 10 makes one bundle of ten.\n• Practice writing 1 to 20 daily!",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          { q: "Which number comes right after 9?", options: ["8", "10", "11", "7"], answer: 1 },
          { q: "Which number is biggest?", options: ["4", "16", "9", "11"], answer: 1 }
        ]
      }
    ]
  },
  "10": {
    "Mathematics": [
      {
        title: "Chapter 1: Real Numbers",
        desc: "Fundamental Theorem of Arithmetic, HCF, LCM & Irrational numbers.",
        notes: "Important Formulas:\n• HCF(a, b) × LCM(a, b) = a × b\n• Every composite number can be written as a product of primes.\n• √2, √3, √5 are irrational numbers.",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          { q: "If HCF(12, 18) = 6, find LCM(12, 18).", options: ["24", "36", "48", "72"], answer: 1 },
          { q: "Which of the following is an irrational number?", options: ["4", "2/3", "√5", "0.25"], answer: 2 }
        ]
      },
      {
        title: "Chapter 2: Polynomials",
        desc: "Zeroes of a polynomial & relation with coefficients.",
        notes: "For Quadratic Polynomial ax² + bx + c:\n• Sum of zeroes (α + β) = -b / a\n• Product of zeroes (α × β) = c / a",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          { q: "What is the degree of a quadratic polynomial?", options: ["1", "2", "3", "0"], answer: 1 }
        ]
      }
    ],
    "Science": [
      {
        title: "Chapter 1: Chemical Reactions and Equations",
        desc: "Balancing equations, types of reactions, oxidation & reduction.",
        notes: "Reaction Types:\n• Combination: A + B → AB\n• Decomposition: AB → A + B\n• Displacement: A + BC → AC + B\n• Oxidation = Gain of Oxygen / Loss of Hydrogen.",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          { q: "2H₂ + O₂ → 2H₂O is which type of reaction?", options: ["Decomposition", "Combination", "Displacement", "Neutralization"], answer: 1 }
        ]
      }
    ]
  },
  "12": {
    "Physics": [
      {
        title: "Chapter 1: Electric Charges and Fields",
        desc: "Coulomb's Law, Electric Field, Electric Dipole & Gauss's Law.",
        notes: "Key Formulas:\n• Coulomb's Law: F = k·q₁q₂ / r² (k = 9×10⁹ N·m²/C²)\n• Electric Field: E = F / q\n• Gauss's Law: Φ = q / ε₀",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          { q: "What is the SI unit of electric charge?", options: ["Volt", "Ampere", "Coulomb", "Tesla"], answer: 2 }
        ]
      }
    ]
  }
};

/* ================= BUILT-IN CLASS 1–12 AI KNOWLEDGE BASE ================= */
const AI_KNOWLEDGE = [
  {
    keys: ["ohm", "ohms law", "v=ir", "resistance", "current voltage"],
    title: "Ohm's Law (Class 10 & 12 Physics)",
    answer: "Ohm's Law states that the electric current (I) flowing through a conductor is directly proportional to the potential difference (V) across its ends, provided temperature stays constant.\n\n• Formula: V = I × R\n• V = Voltage (Volts), I = Current (Amperes), R = Resistance (Ohms Ω)\n• Also: I = V / R and R = V / I",
    jump: { cls: 10, subject: "Science" }
  },
  {
    keys: ["photosynthesis", "chlorophyll", "plant food"],
    title: "Photosynthesis (Class 7 & 10 Biology)",
    answer: "Photosynthesis is the process by which green plants make their own food using sunlight, water, and carbon dioxide inside chlorophyll.\n\n• Word Equation: Carbon Dioxide + Water —(Sunlight & Chlorophyll)→ Glucose + Oxygen\n• Chemical Equation: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂",
    jump: { cls: 10, subject: "Science" }
  },
  {
    keys: ["quadratic", "quadratic formula", "ax2", "discriminant"],
    title: "Quadratic Formula (Class 10 & 11 Maths)",
    answer: "For any quadratic equation ax² + bx + c = 0 (where a ≠ 0):\n\n• Roots Formula: x = (-b ± √(b² - 4ac)) / (2a)\n• Discriminant D = b² - 4ac:\n  - If D > 0: Two distinct real roots\n  - If D = 0: Two equal real roots\n  - If D < 0: No real roots",
    jump: { cls: 10, subject: "Mathematics" }
  },
  {
    keys: ["newton", "newtons law", "laws of motion", "inertia", "f=ma"],
    title: "Newton's 3 Laws of Motion (Class 9 & 11 Physics)",
    answer: "1. First Law (Law of Inertia): An object stays at rest or in uniform motion unless acted upon by an external force.\n2. Second Law: Force equals mass times acceleration (F = m × a).\n3. Third Law: Every action has an equal and opposite reaction.",
    jump: { cls: 9, subject: "Science" }
  },
  {
    keys: ["pythagoras", "hypotenuse", "right triangle"],
    title: "Pythagoras Theorem (Class 7–10 Maths)",
    answer: "In a right-angled triangle, the square of the hypotenuse (longest side) equals the sum of the squares of the other two sides:\n\n• Formula: a² + b² = c² (or Base² + Perpendicular² = Hypotenuse²)\n• Example: If sides are 3 and 4, Hypotenuse = √(3² + 4²) = √25 = 5.",
    jump: { cls: 10, subject: "Mathematics" }
  },
  {
    keys: ["trigonometry", "sin", "cos", "tan", "sohcahtoa"],
    title: "Trigonometry Basics (Class 10–12 Maths)",
    answer: "For an angle θ in a right triangle:\n• sin θ = Perpendicular / Hypotenuse\n• cos θ = Base / Hypotenuse\n• tan θ = Perpendicular / Base\n• Key Identity: sin²θ + cos²θ = 1",
    jump: { cls: 10, subject: "Mathematics" }
  },
  {
    keys: ["coulomb", "electric charge", "electrostatics", "gauss"],
    title: "Coulomb's Law (Class 12 Physics)",
    answer: "Coulomb's Law gives the electrostatic force between two point charges q₁ and q₂ separated by distance r:\n\n• Formula: F = (1 / 4πε₀) × (q₁q₂ / r²) = k·q₁q₂ / r²\n• Value of k = 9 × 10⁹ N·m²/C²\n• SI Unit of Charge: Coulomb (C)",
    jump: { cls: 12, subject: "Physics" }
  },
  {
    keys: ["hcf", "lcm", "real numbers", "euclid"],
    title: "Real Numbers — HCF & LCM (Class 10 Maths)",
    answer: "Fundamental Theorem of Arithmetic:\n• Every composite number can be factorized into primes.\n• Key Formula for any two positive integers a and b:\n  HCF(a, b) × LCM(a, b) = a × b",
    jump: { cls: 10, subject: "Mathematics" }
  },
  {
    keys: ["ph scale", "acid", "base", "acids and bases"],
    title: "Acids, Bases & pH Scale (Class 7 & 10 Chemistry)",
    answer: "• pH < 7: Acidic (e.g., Lemon juice, HCl) — turns blue litmus red.\n• pH = 7: Neutral (Pure water).\n• pH > 7: Basic / Alkaline (e.g., Soap, NaOH) — turns red litmus blue.",
    jump: { cls: 10, subject: "Science" }
  },
  {
    keys: ["mitochondria", "powerhouse", "cell"],
    title: "Cell & Mitochondria (Class 8 & 9 Biology)",
    answer: "The cell is the basic structural and functional unit of life.\n• Nucleus: Controls cell activities (contains DNA).\n• Mitochondria: Known as the 'Powerhouse of the Cell' because it releases energy in the form of ATP.",
    jump: { cls: 9, subject: "Science" }
  },
  {
    keys: ["area", "perimeter", "circle", "rectangle", "triangle", "volume"],
    title: "Important Area & Volume Formulas (Class 5–10 Maths)",
    answer: "• Rectangle: Area = l × b | Perimeter = 2(l + b)\n• Square: Area = side² | Perimeter = 4 × side\n• Triangle: Area = ½ × base × height\n• Circle: Area = πr² | Circumference = 2πr (π ≈ 22/7 or 3.14)\n• Cube: Volume = side³ | Sphere Volume = (4/3)πr³",
    jump: { cls: 8, subject: "Mathematics" }
  }
];

const CIRCLE_THEMES = [
  { bg: "#f1efff", color: "#5a4bda" },
  { bg: "#fff4e5", color: "#d97706" },
  { bg: "#e8f8ef", color: "#16a34a" },
  { bg: "#e8f3ff", color: "#2563eb" },
  { bg: "#fceef5", color: "#db2777" }
];

function getSubjectsForClass(cls) {
  if (cls <= 5) return ["English", "Mathematics", "Science / EVS", "Hindi", "GK"];
  if (cls <= 10) return ["Mathematics", "Science", "Social Science", "English", "Computer"];
  return ["Physics", "Chemistry", "Mathematics", "Biology", "Commerce", "English"];
}

function getChapters(cls, subject) {
  const custom = CUSTOM_CONTENT[String(cls)] && CUSTOM_CONTENT[String(cls)][subject];
  if (custom && custom.length > 0) return custom;

  return [
    {
      title: `Chapter 1: Introduction to ${subject}`,
      desc: `Complete theory, examples, and NCERT key points for Class ${cls}.`,
      notes: `Class ${cls} — ${subject} (Chapter 1)\n\n• Read all definitions carefully.\n• Solve the back exercises after reading.\n• Use the quiz button to check your understanding!`,
      pdfUrl: "",
      youtubeUrl: "",
      quiz: [
        {
          q: `What is the best strategy to score full marks in Class ${cls} ${subject}?`,
          options: ["Regular notes revision & MCQ practice", "Studying only on exam morning", "Skipping difficult chapters", "Not solving questions"],
          answer: 0
        }
      ]
    },
    {
      title: `Chapter 2: Important Questions & Summary`,
      desc: `Formula sheet, quick revision notes, and practice MCQs.`,
      notes: `Class ${cls} — ${subject} (Chapter 2)\n\n• Note down key formulas in a separate notebook.\n• Revise weekly and practice sample papers.`,
      pdfUrl: "",
      youtubeUrl: "",
      quiz: [
        {
          q: "How should you revise a finished chapter?",
          options: ["Read summary notes and solve practice questions", "Never look at it again", "Skip practice tests", "Memorize without understanding"],
          answer: 0
        }
      ]
    }
  ];
}

let selectedClass = Number(localStorage.getItem("knClass") || 10);
let selectedSubject = getSubjectsForClass(selectedClass)[0];
let currentStage = "all";
let studentScore = Number(localStorage.getItem("knScore") || 0);
let studentName = localStorage.getItem("knName") || "";
let toastTimer = null;
let aiTypingTimer = null;

function init() {
  document.getElementById("brandName").textContent = SITE_CONFIG.name;
  document.getElementById("footerBrand").textContent = SITE_CONFIG.name;
  document.getElementById("footerCopy").textContent = `© 2026 ${SITE_CONFIG.name}. Built for Class 1–12 Students.`;

  document.getElementById("aiQueryInput").addEventListener("keypress", (e) => {
    if (e.key === "Enter") askKaranoorAI();
  });

  updateStudentUI(false);
  renderClassCards();
  renderSubjectsAndChapters();
  setupScrollAnimations();
}

/* ================= KARANOOR AI SEARCH ENGINE ================= */
function focusAISearch() {
  const input = document.getElementById("aiQueryInput");
  document.getElementById("aiSearchSection").scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(() => input.focus(), 350);
}

function quickAI(text) {
  document.getElementById("aiQueryInput").value = text;
  askKaranoorAI();
}

function closeAICard() {
  clearInterval(aiTypingTimer);
  document.getElementById("aiAnswerCard").classList.remove("open");
}

// Safe Math Parser (No eval)
function trySolveMath(raw) {
  const pctMatch = raw.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
  if (pctMatch) {
    const p = parseFloat(pctMatch[1]);
    const n = parseFloat(pctMatch[2]);
    const ans = Number(((p / 100) * n).toFixed(6));
    return `${p}% of ${n} = (${p} / 100) × ${n} = ${ans}`;
  }

  let expr = raw.toLowerCase()
    .replace(/^(what is|calculate|solve|find|evaluate)\s+/i, "")
    .replace(/[=?]/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .trim();

  if (!/^[0-9+\-*/().^\s]+$/.test(expr) || !/[+\-*/^]/.test(expr)) {
    return null;
  }

  const tokens = expr.match(/\d+(?:\.\d+)?|[+\-*/()^]/g);
  if (!tokens) return null;
  let pos = 0;

  function peek() { return tokens[pos]; }
  function consume() { return tokens[pos++]; }

  function parseExpr() {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  }

  function parseTerm() {
    let val = parsePower();
    while (peek() === "*" || peek() === "/") {
      const op = consume();
      const right = parsePower();
      if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        val = val / right;
      } else {
        val = val * right;
      }
    }
    return val;
  }

  function parsePower() {
    let val = parseFactor();
    while (peek() === "^") {
      consume();
      val = Math.pow(val, parsePower());
    }
    return val;
  }

  function parseFactor() {
    const tok = peek();
    if (tok === "-") { consume(); return -parseFactor(); }
    if (tok === "+") { consume(); return parseFactor(); }
    if (tok === "(") {
      consume();
      const val = parseExpr();
      if (peek() !== ")") throw new Error("Missing )");
      consume();
      return val;
    }
    if (tok && /^\d/.test(tok)) {
      consume();
      return parseFloat(tok);
    }
    throw new Error("Invalid math");
  }

  try {
    const result = parseExpr();
    if (pos !== tokens.length || !isFinite(result)) return null;
    return `${expr} = ${Number(result.toFixed(6))}`;
  } catch (err) {
    return err.message === "Division by zero" ? "Cannot divide by zero!" : null;
  }
}

async function askKaranoorAI() {
  const raw = document.getElementById("aiQueryInput").value.trim();
  if (!raw) {
    showToast("Type a question or topic first!");
    return;
  }

  const card = document.getElementById("aiAnswerCard");
  const body = document.getElementById("aiAnswerBody");
  clearInterval(aiTypingTimer);
  card.classList.add("open");
  body.innerHTML = `<div class="ai-thinking">Karanoor AI is thinking <span></span><span></span><span></span></div>`;

  const q = raw.toLowerCase();
  let answerTitle = "";
  let answerText = "";
  const jumpLinks = [];

  // 1. Check Math Solver
  const mathAns = trySolveMath(raw);
  if (mathAns) {
    answerTitle = "Math Solution";
    answerText = `Step-by-step Result:\n\n${mathAns}`;
  }

  // 2. Check Class Number Mention (e.g. "Class 10" or "class 8 science")
  const classMatch = q.match(/class\s*(\d{1,2})/);
  if (classMatch) {
    const clsNum = Number(classMatch[1]);
    if (clsNum >= 1 && clsNum <= 12) {
      const subs = getSubjectsForClass(clsNum);
      const matchedSub = subs.find(s => q.includes(s.toLowerCase().split(" ")[0])) || subs[0];
      jumpLinks.push({ label: `Open Class ${clsNum} ${matchedSub} →`, cls: clsNum, subject: matchedSub });
      if (!answerText) {
        answerTitle = `Class ${clsNum} Study Material`;
        answerText = `Class ${clsNum} on Karanoor includes: ${subs.join(", ")}.\n\nClick the button below to jump straight to Class ${clsNum} notes, videos, and quizzes!`;
      }
    }
  }

  // 3. Check Built-in Class 1-12 Knowledge Base
  if (!answerText) {
    const kbHit = AI_KNOWLEDGE.find(item => item.keys.some(k => q.includes(k)));
    if (kbHit) {
      answerTitle = kbHit.title;
      answerText = kbHit.answer;
      if (kbHit.jump) {
        jumpLinks.push({ label: `Study Class ${kbHit.jump.cls} ${kbHit.jump.subject} →`, cls: kbHit.jump.cls, subject: kbHit.jump.subject });
      }
    }
  }

  // 4. Check Custom Chapters on Karanoor
  if (!answerText) {
    for (const clsKey of Object.keys(CUSTOM_CONTENT)) {
      for (const subKey of Object.keys(CUSTOM_CONTENT[clsKey])) {
        for (const ch of CUSTOM_CONTENT[clsKey][subKey]) {
          if (ch.title.toLowerCase().includes(q) || ch.desc.toLowerCase().includes(q) || ch.notes.toLowerCase().includes(q)) {
            answerTitle = `Class ${clsKey} ${subKey} — ${ch.title}`;
            answerText = ch.notes;
            jumpLinks.push({ label: `Go to Class ${clsKey} ${subKey} →`, cls: Number(clsKey), subject: subKey });
            break;
          }
        }
        if (answerText) break;
      }
      if (answerText) break;
    }
  }

  // 5. Free Live Wikipedia Knowledge Fallback (for any general study topic!)
  if (!answerText) {
    const cleaned = raw
      .replace(/^(what is|what are|who is|who was|explain|define|tell me about|meaning of|how does|why is)\s+/i, "")
      .replace(/[?.,!]+$/g, "")
      .trim();

    try {
      const searchRes = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(cleaned)}&limit=1&format=json&origin=*`);
      const searchData = await searchRes.json();
      const bestTitle = searchData && searchData[1] && searchData[1][0];

      if (bestTitle) {
        const sumRes = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestTitle)}`);
        if (sumRes.ok) {
          const sumData = await sumRes.json();
          if (sumData && sumData.extract) {
            answerTitle = sumData.title;
            const sentences = sumData.extract.split(". ");
            answerText = sentences.slice(0, 3).join(". ") + (sentences.length > 3 ? "." : "");
          }
        }
      }
    } catch (err) {
      // Safe offline fallback handled below
    }
  }

  if (!answerText) {
    answerTitle = `Search: "${raw}"`;
    answerText = `I couldn't find an exact instant answer for "${raw}". Try:\n• A science/math topic (e.g., "Ohm's Law", "Photosynthesis", "Quadratic Formula")\n• A math problem (e.g., "24 * 15", "20% of 500")\n• Or pick your class below to browse chapters!`;
  }

  renderAIStream(answerTitle, answerText, jumpLinks);
}

function renderAIStream(title, fullText, jumpLinks) {
  const body = document.getElementById("aiAnswerBody");
  body.innerHTML = "";

  const h4 = document.createElement("h4");
  h4.style.marginBottom = "8px";
  h4.style.fontSize = "1rem";
  h4.textContent = title;

  const textDiv = document.createElement("div");
  textDiv.className = "ai-ans-text";

  body.appendChild(h4);
  body.appendChild(textDiv);

  if (jumpLinks.length > 0) {
    const row = document.createElement("div");
    row.className = "ai-links-row";
    jumpLinks.forEach(j => {
      const b = document.createElement("button");
      b.className = "ai-jump-btn";
      b.textContent = j.label;
      b.onclick = () => {
        selectedClass = j.cls;
        selectedSubject = j.subject;
        localStorage.setItem("knClass", String(j.cls));
        updateStudentUI(false);
        renderClassCards();
        renderSubjectsAndChapters();
        document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
      };
      row.appendChild(b);
    });
    body.appendChild(row);
  }

  // Smooth Word-by-Word AI Typing Animation
  const words = fullText.split(" ");
  let i = 0;
  aiTypingTimer = setInterval(() => {
    if (i < words.length) {
      textDiv.textContent += (i === 0 ? "" : " ") + words[i];
      i++;
    } else {
      clearInterval(aiTypingTimer);
    }
  }, 22);
}

/* ================= SCROLL ANIMATIONS & CONFETTI ================= */
function setupScrollAnimations() {
  window.addEventListener("scroll", () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    document.getElementById("scrollProgress").style.width = `${pct}%`;
  });

  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("revealed"));
  }
}

function showToast(message) {
  const box = document.getElementById("toastBox");
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove("show"), 2400);
}

function launchConfetti() {
  const colors = ["#5a4bda", "#fbbf24", "#16a34a", "#38bdf8", "#ec4899"];
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = `${0.9 + Math.random() * 0.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.2}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 1900);
  }
}

function updateStudentUI(animateScore = true) {
  const scoreEl = document.getElementById("scoreDisplay");
  scoreEl.textContent = `${studentScore} Pts`;
  if (animateScore) {
    scoreEl.classList.remove("bump");
    void scoreEl.offsetWidth;
    scoreEl.classList.add("bump");
  }
  const btn = document.getElementById("studentBtn");
  btn.textContent = studentName ? `Hi, ${studentName} (Cl. ${selectedClass})` : "Login / Class";
}

function filterStage(stage, btnEl) {
  currentStage = stage;
  document.querySelectorAll(".stage-tab").forEach(b => b.classList.remove("active"));
  btnEl.classList.add("active");
  renderClassCards();
}

function matchStage(cls) {
  if (currentStage === "junior") return cls >= 1 && cls <= 5;
  if (currentStage === "middle") return cls >= 6 && cls <= 8;
  if (currentStage === "boards") return cls >= 9 && cls <= 10;
  if (currentStage === "senior") return cls >= 11 && cls <= 12;
  return true;
}

function selectClass(cls) {
  selectedClass = cls;
  localStorage.setItem("knClass", String(cls));
  selectedSubject = getSubjectsForClass(cls)[0];
  updateStudentUI(false);
  renderClassCards();
  renderSubjectsAndChapters();
  document.getElementById("workspace").scrollIntoView({ behavior: "smooth" });
}

function renderClassCards() {
  const grid = document.getElementById("classCardsGrid");
  grid.innerHTML = "";

  let cardIndex = 0;
  for (let c = 1; c <= 12; c++) {
    if (!matchStage(c)) continue;
    const subjects = getSubjectsForClass(c);
    const theme = CIRCLE_THEMES[(c - 1) % CIRCLE_THEMES.length];

    const card = document.createElement("div");
    card.className = "pw-cat-card" + (c === selectedClass ? " active" : "");
    card.style.animationDelay = `${cardIndex * 40}ms`;
    cardIndex++;
    card.onclick = () => selectClass(c);

    const info = document.createElement("div");
    info.className = "cat-info";

    const h3 = document.createElement("h3");
    h3.textContent = `Class ${c}`;

    const tags = document.createElement("div");
    tags.className = "cat-tags";
    subjects.slice(0, 3).forEach(s => {
      const t = document.createElement("span");
      t.className = "cat-tag";
      t.textContent = s;
      tags.appendChild(t);
    });

    const exp = document.createElement("div");
    exp.className = "cat-explore";
    exp.innerHTML = `Explore Class <span class="cat-arrow">→</span>`;

    info.appendChild(h3);
    info.appendChild(tags);
    info.appendChild(exp);

    const circle = document.createElement("div");
    circle.className = "cat-circle";
    circle.style.background = theme.bg;
    circle.style.color = theme.color;
    circle.textContent = `${c}`;

    card.appendChild(info);
    card.appendChild(circle);
    grid.appendChild(card);
  }
}

function renderSubjectsAndChapters() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const subjects = getSubjectsForClass(selectedClass);
  if (!subjects.includes(selectedSubject)) selectedSubject = subjects[0];

  document.getElementById("workspaceTitle").textContent = `Class ${selectedClass} — ${selectedSubject}`;
  const pills = document.getElementById("subjectPills");
  pills.innerHTML = "";

  subjects.forEach(sub => {
    const btn = document.createElement("button");
    btn.className = "sub-pill" + (sub === selectedSubject ? " active" : "");
    btn.textContent = sub;
    btn.onclick = () => {
      selectedSubject = sub;
      renderSubjectsAndChapters();
    };
    pills.appendChild(btn);
  });

  const chapters = getChapters(selectedClass, selectedSubject);
  const filtered = query
    ? chapters.filter(ch =>
        ch.title.toLowerCase().includes(query) ||
        ch.desc.toLowerCase().includes(query) ||
        selectedSubject.toLowerCase().includes(query)
      )
    : chapters;

  const grid = document.getElementById("chapterGrid");
  grid.innerHTML = "";

  if (filtered.length === 0) {
    const p = document.createElement("p");
    p.style.color = "var(--text-muted)";
    p.textContent = "No matching chapters found. Clear the search box to see all chapters.";
    grid.appendChild(p);
    return;
  }

  filtered.forEach((ch, idx) => {
    const card = document.createElement("div");
    card.className = "pw-batch-card";
    card.style.animationDelay = `${idx * 65}ms`;

    const topWrap = document.createElement("div");

    const top = document.createElement("div");
    top.className = "batch-top";
    const pill = document.createElement("span");
    pill.className = "batch-pill";
    pill.textContent = `Chapter ${idx + 1}`;
    const free = document.createElement("span");
    free.className = "free-badge";
    free.textContent = "FREE";
    top.appendChild(pill);
    top.appendChild(free);

    const h3 = document.createElement("h3");
    h3.textContent = ch.title;

    const desc = document.createElement("p");
    desc.textContent = ch.desc;

    topWrap.appendChild(top);
    topWrap.appendChild(h3);
    topWrap.appendChild(desc);

    const actions = document.createElement("div");
    actions.className = "batch-actions";

    const bNotes = document.createElement("button");
    bNotes.className = "b-btn b-btn-notes";
    bNotes.textContent = "Read Notes";
    bNotes.onclick = () => openNotes(ch);

    const bVid = document.createElement("button");
    bVid.className = "b-btn b-btn-video";
    bVid.textContent = "Watch Video";
    bVid.onclick = () => openVideo(ch);

    const bQuiz = document.createElement("button");
    bQuiz.className = "b-btn b-btn-quiz";
    bQuiz.textContent = "Take Quiz";
    bQuiz.onclick = () => openQuiz(ch);

    actions.appendChild(bNotes);
    actions.appendChild(bVid);
    actions.appendChild(bQuiz);

    card.appendChild(topWrap);
    card.appendChild(actions);
    grid.appendChild(card);
  });
}

function openModal(title, node) {
  document.getElementById("modalTitle").textContent = title;
  const body = document.getElementById("modalBody");
  body.innerHTML = "";
  body.appendChild(node);
  document.getElementById("modalBg").classList.add("open");
}

function closeModal() {
  document.getElementById("modalBg").classList.remove("open");
  document.getElementById("modalBody").innerHTML = "";
}

function closeModalOnBg(e) {
  if (e.target.id === "modalBg") closeModal();
}

function openNotes(ch) {
  const wrap = document.createElement("div");
  const box = document.createElement("div");
  box.className = "notes-box";
  box.textContent = ch.notes;
  wrap.appendChild(box);

  if (ch.pdfUrl) {
    const a = document.createElement("a");
    a.className = "btn-pw";
    a.style.display = "inline-block";
    a.style.textDecoration = "none";
    a.href = ch.pdfUrl;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "Download PDF Notes";
    wrap.appendChild(a);
  }
  openModal(`Notes — ${ch.title}`, wrap);
}

function openVideo(ch) {
  const wrap = document.createElement("div");
  const match = ch.youtubeUrl && ch.youtubeUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (match) {
    const iframe = document.createElement("iframe");
    iframe.className = "video-frame";
    iframe.src = `https://www.youtube.com/embed/${match[1]}`;
    iframe.allowFullscreen = true;
    wrap.appendChild(iframe);
  } else {
    const box = document.createElement("div");
    box.className = "notes-box";
    box.textContent = `No YouTube lecture added yet for "${ch.title}".\n\nSend your YouTube links and I can add them here for you!`;
    wrap.appendChild(box);
  }
  openModal(`Video Class — ${ch.title}`, wrap);
}

function openQuiz(ch) {
  const wrap = document.createElement("div");
  (ch.quiz || []).forEach((item, idx) => {
    const box = document.createElement("div");
    box.className = "quiz-item";
    const h4 = document.createElement("h4");
    h4.textContent = `Q${idx + 1}. ${item.q}`;
    box.appendChild(h4);

    let locked = false;
    item.options.forEach((opt, oIdx) => {
      const btn = document.createElement("button");
      btn.className = "quiz-opt";
      btn.textContent = opt;
      btn.onclick = () => {
        if (locked) return;
        locked = true;
        if (oIdx === item.answer) {
          btn.classList.add("correct");
          studentScore += 10;
          localStorage.setItem("knScore", String(studentScore));
          updateStudentUI(true);
          launchConfetti();
          showToast("+10 Pts! Correct Answer 🎉");
        } else {
          btn.classList.add("wrong");
          box.querySelectorAll(".quiz-opt")[item.answer].classList.add("correct");
          showToast("Not quite — check the green answer!");
        }
      };
      box.appendChild(btn);
    });
    wrap.appendChild(box);
  });
  openModal(`Practice Quiz — ${ch.title}`, wrap);
}

function openProfileModal() {
  const wrap = document.createElement("div");

  const g1 = document.createElement("div");
  g1.className = "form-group";
  g1.innerHTML = `<label>Student Name</label>`;
  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.placeholder = "Enter your name...";
  nameInput.value = studentName;
  g1.appendChild(nameInput);

  const g2 = document.createElement("div");
  g2.className = "form-group";
  g2.innerHTML = `<label>Select Your Class</label>`;
  const sel = document.createElement("select");
  for (let c = 1; c <= 12; c++) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = `Class ${c}`;
    if (c === selectedClass) opt.selected = true;
    sel.appendChild(opt);
  }
  g2.appendChild(sel);

  const saveBtn = document.createElement("button");
  saveBtn.className = "btn-pw";
  saveBtn.style.width = "100%";
  saveBtn.textContent = "Save & Start Studying";
  saveBtn.onclick = () => {
    studentName = nameInput.value.trim();
    localStorage.setItem("knName", studentName);
    selectClass(Number(sel.value));
    closeModal();
    showToast(studentName ? `Welcome, ${studentName}!` : `Switched to Class ${sel.value}`);
  };

  wrap.appendChild(g1);
  wrap.appendChild(g2);
  wrap.appendChild(saveBtn);
  openModal("Student Login / Profile", wrap);
}

init();