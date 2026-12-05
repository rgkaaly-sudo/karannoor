export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface ChapterItem {
  title: string;
  desc: string;
  notes: string;
  pdfUrl: string;
  youtubeUrl: string;
  quiz: QuizQuestion[];
  flashcards?: FlashcardItem[];
}

export const SITE_CONFIG = {
  name: "Karanoor",
};

export const CUSTOM_CONTENT: Record<string, Record<string, ChapterItem[]>> = {
  "1": {
    Mathematics: [
      {
        title: "Chapter 1: Numbers 1 to 20",
        desc: "Learn counting, number names, and comparing numbers.",
        notes:
          "Important Points:\n• Numbers go in order: 1, 2, 3, 4, 5...\n• 10 makes one bundle of ten.\n• Practice writing 1 to 20 daily!",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "What makes one bundle of ten?", back: "10 ones together make 1 Ten (10)." },
          { front: "Which number comes right after 14?", back: "15 (Fifteen)." },
          { front: "Between 8 and 17, which is bigger?", back: "17 is greater than 8." },
        ],
        quiz: [
          {
            q: "Which number comes right after 9?",
            options: ["8", "10", "11", "7"],
            answer: 1,
          },
          {
            q: "Which number is biggest?",
            options: ["4", "16", "9", "11"],
            answer: 1,
          },
        ],
      },
    ],
  },
  "10": {
    Mathematics: [
      {
        title: "Chapter 1: Real Numbers",
        desc: "Fundamental Theorem of Arithmetic, HCF, LCM & Irrational numbers.",
        notes:
          "Important Formulas:\n• HCF(a, b) × LCM(a, b) = a × b\n• Every composite number can be written as a product of primes.\n• √2, √3, √5 are irrational numbers.",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "Relation between HCF, LCM and two numbers a, b?", back: "HCF(a, b) × LCM(a, b) = a × b" },
          { front: "Fundamental Theorem of Arithmetic", back: "Every composite number can be factorized uniquely as a product of primes." },
          { front: "Are √2, √3, √5 rational or irrational?", back: "Irrational numbers — non-terminating & non-repeating decimals." },
        ],
        quiz: [
          {
            q: "If HCF(12, 18) = 6, find LCM(12, 18).",
            options: ["24", "36", "48", "72"],
            answer: 1,
          },
          {
            q: "Which of the following is an irrational number?",
            options: ["4", "2/3", "√5", "0.25"],
            answer: 2,
          },
        ],
      },
      {
        title: "Chapter 2: Polynomials",
        desc: "Zeroes of a polynomial & relation with coefficients.",
        notes:
          "For Quadratic Polynomial ax² + bx + c:\n• Sum of zeroes (α + β) = -b / a\n• Product of zeroes (α × β) = c / a",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "Sum of zeroes (α + β) of ax² + bx + c", back: "α + β = -b / a" },
          { front: "Product of zeroes (α × β) of ax² + bx + c", back: "α × β = c / a" },
          { front: "Maximum zeroes of a quadratic polynomial?", back: "2 zeroes (because degree is 2)." },
        ],
        quiz: [
          {
            q: "What is the degree of a quadratic polynomial?",
            options: ["1", "2", "3", "0"],
            answer: 1,
          },
        ],
      },
    ],
    Science: [
      {
        title: "Chapter 1: Chemical Reactions and Equations",
        desc: "Balancing equations, types of reactions, oxidation & reduction.",
        notes:
          "Reaction Types:\n• Combination: A + B → AB\n• Decomposition: AB → A + B\n• Displacement: A + BC → AC + B\n• Oxidation = Gain of Oxygen / Loss of Hydrogen.",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "What is a Combination Reaction?", back: "Two or more reactants combine to form a single product: A + B → AB." },
          { front: "Define Oxidation", back: "Gain of oxygen or loss of hydrogen by a substance during a reaction." },
          { front: "What is Rancidity?", back: "Oxidation of fats and oils in food causing bad smell and taste." },
        ],
        quiz: [
          {
            q: "2H₂ + O₂ → 2H₂O is which type of reaction?",
            options: [
              "Decomposition",
              "Combination",
              "Displacement",
              "Neutralization",
            ],
            answer: 1,
          },
        ],
      },
    ],
  },
  "12": {
    Physics: [
      {
        title: "Chapter 1: Electric Charges and Fields",
        desc: "Coulomb's Law, Electric Field, Electric Dipole & Gauss's Law.",
        notes:
          "Key Formulas:\n• Coulomb's Law: F = k·q₁q₂ / r² (k = 9×10⁹ N·m²/C²)\n• Electric Field: E = F / q\n• Gauss's Law: Φ = q / ε₀",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "Coulomb's Law Formula", back: "F = k·|q₁q₂| / r², where k = 9 × 10⁹ N·m²/C²" },
          { front: "Gauss's Law for Electric Flux", back: "Φ = q_enclosed / ε₀" },
          { front: "SI Unit of Electric Field (E)", back: "N/C (Newton per Coulomb) or V/m." },
        ],
        quiz: [
          {
            q: "What is the SI unit of electric charge?",
            options: ["Volt", "Ampere", "Coulomb", "Tesla"],
            answer: 2,
          },
        ],
      },
    ],
  },
  "13": {
    "Data Structures & Algorithms": [
      {
        title: "Module 1: Arrays, Complexity & Big-O",
        desc: "Asymptotic analysis, time-space tradeoffs, two pointers & sliding window.",
        notes:
          "Key Concepts:\n• Binary Search runs in O(log n) time.\n• Hash Map lookup average is O(1).\n• Sliding window reduces O(n²) subarray scans to O(n).",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "Time complexity of Binary Search?", back: "O(log n) on a sorted array." },
          { front: "Average lookup time in Hash Table?", back: "O(1) constant time." },
          { front: "When is Two-Pointer useful?", back: "Sorted arrays, pair sums, and reversing in O(n) time & O(1) space." },
        ],
        quiz: [
          {
            q: "What is the worst-case time complexity of Binary Search?",
            options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
            answer: 1,
          },
          {
            q: "Which data structure works on FIFO (First In First Out)?",
            options: ["Stack", "Queue", "Binary Tree", "Graph"],
            answer: 1,
          },
        ],
      },
      {
        title: "Module 2: Trees, Graphs & Recursion",
        desc: "BFS, DFS, Binary Search Trees & shortest path basics.",
        notes:
          "Key Points:\n• BFS uses a Queue and finds shortest path in unweighted graphs.\n• DFS uses a Stack / Recursion.\n• Inorder traversal of a BST gives sorted order.",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "Which traversal of a BST yields elements in sorted ascending order?",
            options: ["Preorder", "Postorder", "Inorder", "Level Order"],
            answer: 2,
          },
        ],
      },
    ],
    "DBMS & SQL": [
      {
        title: "Module 1: Normalization & ACID Properties",
        desc: "1NF, 2NF, 3NF, BCNF, Primary/Foreign keys & Transactions.",
        notes:
          "ACID stands for:\n• Atomicity (All or nothing)\n• Consistency (Valid state to valid state)\n• Isolation (Concurrent transactions don't interfere)\n• Durability (Committed data persists)\n\nNormalization Quick Check:\n• 1NF: Atomic values, no repeating groups\n• 2NF: No partial dependency\n• 3NF: No transitive dependency",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "What is 3NF (Third Normal Form)?", back: "Table is in 2NF and has no transitive functional dependencies." },
          { front: "Difference between DELETE and TRUNCATE in SQL?", back: "DELETE is DML (row-by-row, can rollback); TRUNCATE is DDL (removes all rows fast)." },
          { front: "What does ACID stand for?", back: "Atomicity, Consistency, Isolation, Durability." },
        ],
        quiz: [
          {
            q: "What does 'A' stand for in ACID properties of DBMS?",
            options: ["Availability", "Atomicity", "Accuracy", "Authentication"],
            answer: 1,
          },
          {
            q: "Which normal form removes transitive dependencies?",
            options: ["1NF", "2NF", "3NF", "UNF"],
            answer: 2,
          },
        ],
      },
    ],
    "Operating Systems": [
      {
        title: "Module 1: Process Scheduling & Deadlocks",
        desc: "CPU scheduling (FCFS, SJF, Round Robin), Semaphores & Banker's Algorithm.",
        notes:
          "4 Necessary Conditions for Deadlock (Coffman):\n• Mutual Exclusion\n• Hold and Wait\n• No Preemption\n• Circular Wait\n\nScheduling Note:\n• Round Robin uses Time Quantum and prevents starvation.\n• SJF gives minimum average waiting time.",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "4 Coffman Conditions for Deadlock?", back: "Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait." },
          { front: "Algorithm used for Deadlock Avoidance?", back: "Banker's Algorithm (checks safe state)." },
        ],
        quiz: [
          {
            q: "Which CPU scheduling algorithm uses a fixed time quantum?",
            options: ["FCFS", "SJF", "Round Robin", "Priority Non-Preemptive"],
            answer: 2,
          },
        ],
      },
    ],
    "Engineering Mathematics": [
      {
        title: "Module 1: Eigenvalues, Matrices & Laplace",
        desc: "Linear algebra, Cayley-Hamilton theorem, Laplace & Fourier transforms.",
        notes:
          "Key Formulas:\n• Characteristic Equation: |A - λI| = 0\n• Sum of Eigenvalues = Trace(A)\n• Product of Eigenvalues = det(A)\n• L{e^(at)} = 1 / (s - a) for s > a",
        pdfUrl: "",
        youtubeUrl: "",
        flashcards: [
          { front: "Sum & Product of Eigenvalues of matrix A?", back: "Sum = Trace(A), Product = Determinant |A|." },
          { front: "Laplace transform of 1?", back: "L{1} = 1 / s (s > 0)." },
        ],
        quiz: [
          {
            q: "The sum of the eigenvalues of a square matrix equals its:",
            options: ["Rank", "Trace", "Inverse", "Transpose"],
            answer: 1,
          },
        ],
      },
    ],
    "Web Development": [
      {
        title: "Module 1: REST APIs, React & Modern JS",
        desc: "HTTP methods, Async/Await, State management & Full-Stack basics.",
        notes:
          "REST HTTP Verbs:\n• GET: Read resource (idempotent)\n• POST: Create new resource\n• PUT/PATCH: Update resource\n• DELETE: Remove resource\n\nStatus Codes:\n• 200 OK | 201 Created | 400 Bad Request | 401 Unauthorized | 404 Not Found | 500 Server Error",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "Which HTTP status code indicates a resource was successfully created?",
            options: ["200", "201", "304", "404"],
            answer: 1,
          },
        ],
      },
    ],
  },
  "14": {
    "Physics (Honors)": [
      {
        title: "Unit 1: Quantum Mechanics & Wave Function",
        desc: "de Broglie hypothesis, Schrödinger equation & Uncertainty Principle.",
        notes:
          "Core Equations:\n• de Broglie Wavelength: λ = h / p = h / (mv)\n• Heisenberg Uncertainty: Δx · Δp ≥ ħ / 2\n• Normalization: ∫ |ψ(x)|² dx = 1",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "What does |ψ(x)|² represent in Quantum Mechanics?",
            options: ["Wave speed", "Probability density", "Momentum", "Spin quantum number"],
            answer: 1,
          },
        ],
      },
    ],
    "Computer Science": [
      {
        title: "Unit 1: OOP, Pointers & Data Modeling",
        desc: "Encapsulation, Inheritance, Polymorphism, Abstraction & Memory management.",
        notes:
          "4 Pillars of OOP:\n• Encapsulation: Binding data & methods in a class\n• Abstraction: Hiding internal complexity\n• Inheritance: Reusing parent class properties\n• Polymorphism: Method overloading & overriding",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "Method overriding in OOP is an example of:",
            options: ["Compile-time polymorphism", "Runtime polymorphism", "Encapsulation only", "Recursion"],
            answer: 1,
          },
        ],
      },
    ],
  },
  "15": {
    "Financial Accounting": [
      {
        title: "Unit 1: Balance Sheet & Accounting Equation",
        desc: "Assets, Liabilities, Equity, Journal entries & Trial Balance.",
        notes:
          "Fundamental Equation:\n• Assets = Liabilities + Owner's Equity\n• Golden Rules: Debit what comes in, Credit what goes out (Real Account).\n• Current Ratio = Current Assets / Current Liabilities (Ideal 2:1).",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "Which equation is the core Balance Sheet equation?",
            options: [
              "Assets = Liabilities + Equity",
              "Profit = Assets - Cash",
              "Revenue = Liabilities + Tax",
              "Equity = Assets + Liabilities",
            ],
            answer: 0,
          },
        ],
      },
    ],
    "Corporate Finance": [
      {
        title: "Unit 1: Time Value of Money, NPV & IRR",
        desc: "Discounting, Capital Budgeting, WACC & Cost of Capital.",
        notes:
          "Capital Budgeting Rules:\n• Accept project if NPV > 0\n• Accept project if IRR > Cost of Capital (WACC)\n• Future Value: FV = PV × (1 + r)ⁿ",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "A capital budgeting project should be accepted when:",
            options: ["NPV < 0", "NPV > 0", "IRR = 0", "Cost > Revenue"],
            answer: 1,
          },
        ],
      },
    ],
  },
  "16": {
    "Indian Polity & Constitution": [
      {
        title: "Unit 1: Fundamental Rights & Preamble",
        desc: "Articles 12–35, Writ jurisdiction, Directive Principles & Constitutional Amendments.",
        notes:
          "Key Articles:\n• Article 14: Equality before Law\n• Article 19: Freedom of Speech & Expression\n• Article 21: Protection of Life and Personal Liberty\n• Article 32: Constitutional Remedies (Heart & Soul of Constitution).",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "Which Article is called the 'Heart and Soul of the Indian Constitution' by Dr. B.R. Ambedkar?",
            options: ["Article 14", "Article 19", "Article 21", "Article 32"],
            answer: 3,
          },
        ],
      },
    ],
    "Quantitative Aptitude": [
      {
        title: "Unit 1: Percentages, Ratio, Profit & Time-Work",
        desc: "Fast exam shortcuts for SSC, Banking, CUET & Placement aptitude tests.",
        notes:
          "Quick Exam Shortcuts:\n• Successive % change: a + b + (ab)/100\n• If A does work in x days & B in y days, together = (xy)/(x + y) days.\n• Speed × Time = Distance (km/h × 5/18 = m/s).",
        pdfUrl: "",
        youtubeUrl: "",
        quiz: [
          {
            q: "Convert 72 km/h into m/s:",
            options: ["15 m/s", "20 m/s", "25 m/s", "18 m/s"],
            answer: 1,
          },
        ],
      },
    ],
  },
};

export const CIRCLE_THEMES = [
  { bg: "#f1efff", color: "#5a4bda" },
  { bg: "#fff4e5", color: "#d97706" },
  { bg: "#e8f8ef", color: "#16a34a" },
  { bg: "#e8f3ff", color: "#2563eb" },
  { bg: "#fceef5", color: "#db2777" },
];

export type StageFilter = "all" | "junior" | "middle" | "boards" | "senior" | "college";

export const SCHOOL_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const COLLEGE_LEVELS = [13, 14, 15, 16];
export const ALL_LEVELS = [...SCHOOL_LEVELS, ...COLLEGE_LEVELS];

export function getLevelTitle(level: number): string {
  if (level === 13) return "College · B.Tech / Engg.";
  if (level === 14) return "College · B.Sc Science";
  if (level === 15) return "College · B.Com / BBA";
  if (level === 16) return "College · B.A. / Exams";
  return `Class ${level}`;
}

export function getLevelShort(level: number): string {
  if (level === 13) return "B.Tech";
  if (level === 14) return "B.Sc";
  if (level === 15) return "B.Com";
  if (level === 16) return "B.A.";
  return `Cl. ${level}`;
}

export function getLevelBadgeText(level: number): string {
  if (level === 13) return "B.T";
  if (level === 14) return "BSc";
  if (level === 15) return "BBA";
  if (level === 16) return "B.A";
  return String(level);
}

export function getSubjectsForClass(cls: number): string[] {
  if (cls <= 5) return ["English", "Mathematics", "Science / EVS", "Hindi", "GK"];
  if (cls <= 10)
    return ["Mathematics", "Science", "Social Science", "English", "Computer"];
  if (cls <= 12)
    return ["Physics", "Chemistry", "Mathematics", "Biology", "Commerce", "English"];
  if (cls === 13)
    return [
      "Data Structures & Algorithms",
      "Engineering Mathematics",
      "DBMS & SQL",
      "Operating Systems",
      "Web Development",
    ];
  if (cls === 14)
    return [
      "Physics (Honors)",
      "Chemistry",
      "Calculus & Linear Algebra",
      "Biotechnology",
      "Computer Science",
    ];
  if (cls === 15)
    return [
      "Financial Accounting",
      "Macroeconomics",
      "Business Law",
      "Corporate Finance",
      "Marketing Management",
    ];
  return [
    "Indian Polity & Constitution",
    "Modern History",
    "Economics & Current Affairs",
    "Quantitative Aptitude",
    "Logical Reasoning",
  ];
}

export function getChapters(cls: number, subject: string): ChapterItem[] {
  const custom = CUSTOM_CONTENT[String(cls)]?.[subject];
  if (custom && custom.length > 0) return custom;

  const levelLabel = getLevelTitle(cls);
  const unitPrefix = cls >= 13 ? "Unit" : "Chapter";

  return [
    {
      title: `${unitPrefix} 1: Introduction to ${subject}`,
      desc: `Complete theory, examples, and key points for ${levelLabel}.`,
      notes: `${levelLabel} — ${subject} (${unitPrefix} 1)\n\n• Read all core definitions and concepts carefully.\n• Solve practice problems after reading.\n• Use Flashcards & Quiz to check your understanding!`,
      pdfUrl: "",
      youtubeUrl: "",
      quiz: [
        {
          q: `What is the best strategy to master ${levelLabel} ${subject}?`,
          options: [
            "Regular notes revision & MCQ practice",
            "Studying only on exam morning",
            "Skipping difficult modules",
            "Not solving questions",
          ],
          answer: 0,
        },
      ],
    },
    {
      title: `Chapter 2: Important Questions & Summary`,
      desc: `Formula sheet, quick revision notes, and practice MCQs.`,
      notes: `${levelLabel} — ${subject} (Chapter 2)\n\n• Note down key formulas and concepts in a separate notebook.\n• Revise weekly and practice mock papers.`,
      pdfUrl: "",
      youtubeUrl: "",
      quiz: [
        {
          q: "How should you revise a finished unit?",
          options: [
            "Read summary notes, flip flashcards & solve questions",
            "Never look at it again",
            "Skip practice tests",
            "Memorize without understanding",
          ],
          answer: 0,
        },
      ],
    },
  ];
}

export function getChapterFlashcards(
  cls: number,
  subject: string,
  chapter: ChapterItem
): FlashcardItem[] {
  if (chapter.flashcards && chapter.flashcards.length > 0) {
    return chapter.flashcards;
  }

  const noteBullets = chapter.notes
    .split("\n")
    .map((line) => line.replace(/^•\s*/, "").trim())
    .filter((line) => line.length > 0 && !line.endsWith(":"));

  const cards: FlashcardItem[] = [
    {
      front: `${chapter.title}\n(${getLevelTitle(cls)} · ${subject})`,
      back: chapter.desc,
    },
  ];

  noteBullets.slice(0, 3).forEach((point, i) => {
    cards.push({
      front: `Key Concept #${i + 1} — Recall the main idea for ${chapter.title}`,
      back: point,
    });
  });

  if (chapter.quiz.length > 0) {
    const q = chapter.quiz[0];
    cards.push({
      front: `Quick Check: ${q.q}`,
      back: q.options[q.answer] || "Review chapter notes.",
    });
  }

  return cards;
}

export function trySolveMath(raw: string): string | null {
  const pctMatch = raw.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
  if (pctMatch) {
    const p = parseFloat(pctMatch[1]);
    const n = parseFloat(pctMatch[2]);
    const ans = Number(((p / 100) * n).toFixed(6));
    return `${p}% of ${n} = (${p} / 100) × ${n} = ${ans}`;
  }

  const expr = raw
    .toLowerCase()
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
  const tokenList: string[] = tokens;
  let pos = 0;

  function peek() {
    return tokenList[pos];
  }
  function consume() {
    return tokenList[pos++];
  }

  function parseExpr(): number {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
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

  function parsePower(): number {
    let val = parseFactor();
    while (peek() === "^") {
      consume();
      val = Math.pow(val, parsePower());
    }
    return val;
  }

  function parseFactor(): number {
    const tok = peek();
    if (tok === "-") {
      consume();
      return -parseFactor();
    }
    if (tok === "+") {
      consume();
      return parseFactor();
    }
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
    return err instanceof Error && err.message === "Division by zero"
      ? "Cannot divide by zero!"
      : null;
  }
}
