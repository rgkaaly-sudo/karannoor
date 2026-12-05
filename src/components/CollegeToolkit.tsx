import { useEffect, useState } from "react";
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileText,
  GraduationCap,
  HelpCircle,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";

type TaskCategory = "Exam" | "Assignment";

interface CollegeTask {
  id: string;
  title: string;
  category: TaskCategory;
  dueDate: string;
  done: boolean;
}

interface CollegeToolkitProps {
  courseLabel: string;
  classDetail: string;
  subjects: string[];
  activeSubject: string;
  onSelectSubject: (subject: string) => void;
  onAskAI: (prompt: string) => void;
}

const STORAGE_KEY = "knCollegeTasks";

function loadCollegeTasks(): CollegeTask[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (t): t is CollegeTask =>
        typeof t === "object" &&
        t !== null &&
        typeof t.id === "string" &&
        typeof t.title === "string" &&
        typeof t.dueDate === "string" &&
        typeof t.done === "boolean" &&
        (t.category === "Exam" || t.category === "Assignment")
    );
  } catch {
    return [];
  }
}

function getDueLabel(dueDate: string): { text: string; urgent: boolean } {
  if (!dueDate) return { text: "No date", urgent: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(due.getTime())) return { text: dueDate, urgent: false };
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, urgent: true };
  if (diffDays === 0) return { text: "Due today", urgent: true };
  if (diffDays === 1) return { text: "Tomorrow", urgent: true };
  if (diffDays <= 5) return { text: `${diffDays}d left`, urgent: true };
  return { text: `${diffDays}d left`, urgent: false };
}

export function CollegeToolkit({
  courseLabel,
  classDetail,
  subjects,
  activeSubject,
  onSelectSubject,
  onAskAI,
}: CollegeToolkitProps) {
  const [tasks, setTasks] = useState<CollegeTask[]>(loadCollegeTasks);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState<TaskCategory>("Exam");
  const [taskDate, setTaskDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  const courseTag =
    [courseLabel, classDetail].filter(Boolean).join(" · ") || "College";

  function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    const clean = taskTitle.trim();
    if (!clean) return;
    const next: CollegeTask = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: clean,
      category: taskCategory,
      dueDate: taskDate,
      done: false,
    };
    setTasks((prev) => [next, ...prev]);
    setTaskTitle("");
  }

  function toggleTaskDone(id: string) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <section className="section college-toolkit-section" id="college-toolkit">
      <div className="container">
        <div className="sec-title-wrap">
          <div className="college-kicker-line">
            <GraduationCap size={15} />
            <span>College Essentials</span>
            <span aria-hidden="true">·</span>
            <span>{courseTag}</span>
          </div>
          <h2>College Exam &amp; Semester Hub</h2>
          <p>
            Select your subject for instant AI exam prep, project outlines,
            career roadmaps &amp; upcoming deadline tracking
          </p>
        </div>

        {/* Subject Switcher */}
        <div
          className="college-subject-bar"
          role="tablist"
          aria-label="College Subjects"
        >
          {subjects.map((sub) => {
            const isActive = sub === activeSubject;
            return (
              <button
                key={sub}
                type="button"
                className={`college-subject-btn ${isActive ? "active" : ""}`}
                onClick={() => onSelectSubject(sub)}
              >
                {sub}
              </button>
            );
          })}
        </div>

        {/* 3 Exam & Career AI Action Cards */}
        <div className="college-actions-grid">
          <button
            type="button"
            className="college-action-card"
            onClick={() =>
              onAskAI(
                `Give me the most important 5-mark and 10-mark university exam questions with brief answers for ${courseTag} subject "${activeSubject}".`
              )
            }
          >
            <div className="mini-icon mini-icon-purple">
              <HelpCircle size={19} />
            </div>
            <div>
              <strong>Important Exam Questions</strong>
              <span>
                5 &amp; 10 marks university PYQ pattern for {activeSubject}
              </span>
            </div>
          </button>

          <button
            type="button"
            className="college-action-card"
            onClick={() =>
              onAskAI(
                `Help me outline a clean college assignment / mini-project report structure for ${courseTag} on "${activeSubject}" with key headings and tips.`
              )
            }
          >
            <div className="mini-icon mini-icon-amber">
              <FileText size={19} />
            </div>
            <div>
              <strong>Assignment &amp; Project Helper</strong>
              <span>Structured report outline, abstract &amp; key topics</span>
            </div>
          </button>

          <button
            type="button"
            className="college-action-card"
            onClick={() =>
              onAskAI(
                `Give me a practical skill, internship, and placement preparation roadmap for a student pursuing ${courseTag}.`
              )
            }
          >
            <div className="mini-icon mini-icon-green">
              <Briefcase size={19} />
            </div>
            <div>
              <strong>Placement &amp; Career Roadmap</strong>
              <span>
                Skills, projects &amp; internship guide for{" "}
                {courseLabel || "College"}
              </span>
            </div>
          </button>
        </div>

        {/* Upcoming Exams & Assignment Countdown Tracker */}
        <div className="college-planner-card">
          <div className="college-planner-head">
            <div className="college-planner-title">
              <CalendarClock size={18} />
              <div>
                <h3>Exam &amp; Assignment Tracker</h3>
                <p>
                  Add upcoming dates and tap AI Prep for a fast revision plan
                </p>
              </div>
            </div>
            <span className="college-planner-count tabular-nums">
              {tasks.filter((t) => !t.done).length} Active
            </span>
          </div>

          <form className="college-planner-form" onSubmit={handleAddTask}>
            <input
              type="text"
              placeholder={`Add ${activeSubject} exam or assignment...`}
              value={taskTitle}
              maxLength={80}
              onChange={(e) => setTaskTitle(e.target.value)}
            />
            <select
              aria-label="Category"
              value={taskCategory}
              onChange={(e) => setTaskCategory(e.target.value as TaskCategory)}
            >
              <option value="Exam">Exam</option>
              <option value="Assignment">Assignment</option>
            </select>
            <input
              type="date"
              aria-label="Due date"
              value={taskDate}
              onChange={(e) => setTaskDate(e.target.value)}
            />
            <button type="submit" className="btn-pw college-add-task-btn">
              <Plus size={15} />
              <span>Add</span>
            </button>
          </form>

          {tasks.length === 0 ? (
            <div className="college-planner-empty">
              No upcoming exams or assignments added yet. Add one above to track
              days left and launch 1-click AI revision.
            </div>
          ) : (
            <div className="college-task-list">
              {tasks.map((task) => {
                const due = getDueLabel(task.dueDate);
                return (
                  <div
                    key={task.id}
                    className={`college-task-item ${task.done ? "is-done" : ""}`}
                  >
                    <button
                      type="button"
                      className={`college-task-check ${task.done ? "checked" : ""}`}
                      onClick={() => toggleTaskDone(task.id)}
                      aria-label={
                        task.done ? "Mark incomplete" : "Mark complete"
                      }
                    >
                      <CheckCircle2 size={17} />
                    </button>

                    <div className="college-task-info">
                      <strong>{task.title}</strong>
                      <div className="college-task-meta tabular-nums">
                        <span>{task.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{task.dueDate || "No date"}</span>
                        {!task.done && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className={due.urgent ? "due-urgent" : ""}>
                              {due.text}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="college-task-actions">
                      <button
                        type="button"
                        className="college-task-ai-btn"
                        onClick={() =>
                          onAskAI(
                            `Help me prepare for my ${task.category} "${task.title}" (${courseTag}, subject: ${activeSubject}). Give key topics, important questions, and a fast revision checklist.`
                          )
                        }
                      >
                        <Sparkles size={13} />
                        <span>AI Prep</span>
                      </button>
                      <button
                        type="button"
                        className="college-task-del-btn"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
