import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { FlashcardItem } from "../data/karanoorData";

interface FlashcardDeckProps {
  cards: FlashcardItem[];
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({ cards }) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const safeIndex = index < cards.length ? index : 0;
  const current = cards[safeIndex];

  if (!current) return null;

  function goPrev() {
    setFlipped(false);
    setIndex((prev) => (prev - 1 + cards.length) % cards.length);
  }

  function goNext() {
    setFlipped(false);
    setIndex((prev) => (prev + 1) % cards.length);
  }

  return (
    <div className="flashcard-deck">
      <div className="flashcard-meta">
        <span className="tabular-nums">
          Card {safeIndex + 1} of {cards.length}
        </span>
        <span>Tap card to flip</span>
      </div>

      <div
        className="flashcard-stage"
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        aria-label="Flip flashcard"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${safeIndex}-${flipped ? "back" : "front"}`}
            initial={{ opacity: 0, rotateX: flipped ? -14 : 14, scale: 0.98 }}
            animate={{ opacity: 1, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, rotateX: flipped ? 14 : -14, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`flashcard-face ${flipped ? "is-back" : "is-front"}`}
          >
            <div className="flashcard-side-label">
              {flipped ? "Answer / Concept" : "Prompt / Question"}
            </div>
            <div className="flashcard-content">{flipped ? current.back : current.front}</div>
            <div className="flashcard-flip-hint">
              <RotateCw size={13} />
              <span>{flipped ? "Tap to see prompt" : "Tap to reveal answer"}</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flashcard-nav">
        <button type="button" className="flashcard-nav-btn" onClick={goPrev}>
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>
        <div className="flashcard-dots">
          {cards.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to flashcard ${i + 1}`}
              className={`flashcard-dot ${i === safeIndex ? "active" : ""}`}
              onClick={() => {
                setFlipped(false);
                setIndex(i);
              }}
            />
          ))}
        </div>
        <button type="button" className="flashcard-nav-btn" onClick={goNext}>
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};
