import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";

interface StudyFocusTimerProps {
  onSessionComplete: (minutes: number) => void;
}

const PRESETS = [
  { id: "sprint", label: "15m Sprint", minutes: 15 },
  { id: "focus", label: "25m Focus", minutes: 25 },
  { id: "break", label: "5m Break", minutes: 5 },
] as const;

export const StudyFocusTimer: React.FC<StudyFocusTimerProps> = ({
  onSessionComplete,
}) => {
  const [presetIdx, setPresetIdx] = useState(1);
  const totalSeconds = PRESETS[presetIdx].minutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          onSessionComplete(PRESETS[presetIdx].minutes);
          return PRESETS[presetIdx].minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, presetIdx, onSessionComplete]);

  function switchPreset(idx: number) {
    setRunning(false);
    setPresetIdx(idx);
    setSecondsLeft(PRESETS[idx].minutes * 60);
  }

  function resetTimer() {
    setRunning(false);
    setSecondsLeft(PRESETS[presetIdx].minutes * 60);
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const progress = 1 - secondsLeft / totalSeconds;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="focus-timer-card">
      <div className="focus-timer-head">
        <div className="focus-timer-title">
          <Timer size={16} />
          <span>Study Focus Timer</span>
        </div>
        <span className="focus-reward-hint">+25 Pts / session</span>
      </div>

      <div className="focus-presets">
        {PRESETS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`focus-preset-btn ${idx === presetIdx ? "active" : ""}`}
            onClick={() => switchPreset(idx)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="focus-timer-body">
        <div className="focus-ring-wrap">
          <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true">
            <circle
              cx="44"
              cy="44"
              r={radius}
              className="focus-ring-track"
              strokeWidth="6"
              fill="none"
            />
            <circle
              cx="44"
              cy="44"
              r={radius}
              className="focus-ring-fill"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 44 44)"
            />
          </svg>
          <div className="focus-ring-time tabular-nums">
            {mins}:{secs}
          </div>
        </div>

        <div className="focus-timer-controls">
          <p className="focus-status-text">
            {running
              ? `${PRESETS[presetIdx].label} in progress`
              : "Stay distraction-free and earn practice points."}
          </p>
          <div className="focus-btn-row">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              className="focus-play-btn"
              onClick={() => setRunning((r) => !r)}
            >
              {running ? <Pause size={15} /> : <Play size={15} />}
              <span>{running ? "Pause" : "Start"}</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              className="focus-reset-btn"
              onClick={resetTimer}
              aria-label="Reset timer"
            >
              <RotateCcw size={15} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  );
};
