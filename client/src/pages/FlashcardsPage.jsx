import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Layers, Plus, Trash2, ArrowRight, RotateCw, 
  HelpCircle, CheckCircle, AlertCircle, Sparkles, BookOpen
} from 'lucide-react';

export const FlashcardsPage = () => {
  const { flashcards, addFlashcard, reviewFlashcard, deleteFlashcard } = useApp();
  
  // Tab/Screen state
  const [activeScreen, setActiveScreen] = useState('hub'); // 'hub' | 'quiz' | 'create'
  
  // Create Card Form State
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [subject, setSubject] = useState('Computer Science');

  // Quiz State
  const [quizSubject, setQuizSubject] = useState('All');
  const [quizDeck, setQuizDeck] = useState([]);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  // Available subjects
  const subjects = ['All', 'Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'General'];

  // Start Study Session
  const handleStartQuiz = (sub) => {
    const deck = flashcards.filter(c => {
      if (sub === 'All') return true;
      return c.subject === sub;
    });

    if (deck.length === 0) {
      alert('Deck is empty! Build some flashcards first.');
      return;
    }

    setQuizDeck(deck);
    setQuizSubject(sub);
    setCurrentCardIdx(0);
    setIsFlipped(false);
    setQuizFinished(false);
    setActiveScreen('quiz');
  };

  const handleCreateCard = (e) => {
    e.preventDefault();
    if (!front || !back) return;
    addFlashcard(front, back, subject);
    setFront('');
    setBack('');
    setActiveScreen('hub');
  };

  const handleGradeReview = (quality) => {
    const activeCard = quizDeck[currentCardIdx];
    if (!activeCard) return;

    // Trigger SM-2 API update
    reviewFlashcard(activeCard.id, quality);

    // Slide to next card
    setIsFlipped(false);
    setTimeout(() => {
      if (currentCardIdx + 1 < quizDeck.length) {
        setCurrentCardIdx(prev => prev + 1);
      } else {
        setQuizFinished(true);
      }
    }, 250);
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* 1. FLASHCARD HUB SCREEN */}
      {activeScreen === 'hub' && (
        <div className="space-y-8">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
                Flashcard Engine
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Active recall & spaced repetition review boards. Powered by SuperMemo-2.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setActiveScreen('create')}
                className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-250 flex items-center justify-center gap-1.5 transition-all shadow-neo cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Flashcard</span>
              </button>

              <button
                onClick={() => handleStartQuiz('All')}
                className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 hover:shadow-violet-600/20 flex items-center justify-center gap-1.5 transition-all btn-bounce cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>Quiz All Cards</span>
              </button>
            </div>
          </div>

          {/* Decks Grid */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Study Decks by Subject</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {subjects.filter(s => s !== 'All').map((sub) => {
                const deckCount = flashcards.filter(c => c.subject === sub).length;

                return (
                  <div 
                    key={sub}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-neo flex flex-col justify-between min-h-[160px] transition-all hover:scale-[1.01]"
                  >
                    <div>
                      <span className="inline-block bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-bold px-2 py-0.5 rounded uppercase">
                        Subject Deck
                      </span>
                      <h4 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mt-2">{sub}</h4>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{deckCount} card{deckCount !== 1 ? 's' : ''} available</p>
                    </div>

                    <button
                      onClick={() => handleStartQuiz(sub)}
                      disabled={deckCount === 0}
                      className="mt-5 w-full py-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700 hover:bg-violet-500 dark:hover:bg-violet-600 hover:text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-40 disabled:hover:bg-slate-50 disabled:hover:text-slate-500 cursor-pointer"
                    >
                      <span>Study Deck</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cards List Manager */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-neo">
            <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-violet-600" />
              Manage Flashcards ({flashcards.length})
            </h3>

            {flashcards.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                No cards created. Create cards to populate the listing.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {flashcards.map((card) => (
                  <div key={card.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-250 truncate">{card.front}</p>
                      <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">{card.subject} • SM-2 Interval: {card.interval}d</p>
                    </div>
                    <button
                      onClick={() => deleteFlashcard(card.id)}
                      className="p-1.5 rounded-lg text-slate-455 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* 2. CREATE CARD SCREEN */}
      {activeScreen === 'create' && (
        <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-neo space-y-6">
          <div>
            <h3 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Forge New Flashcard</h3>
            <p className="text-xs text-slate-400 mt-0.5">Combine questions and concise answers for active recall testing.</p>
          </div>

          <form onSubmit={handleCreateCard} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase">Subject Folder</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
              >
                {subjects.filter(s => s !== 'All').map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase">Front Side (Question / Concept)</label>
              <input
                type="text"
                required
                placeholder="e.g. What is Wave-Particle Duality?"
                value={front}
                onChange={(e) => setFront(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase">Back Side (Short Answer / Explanation)</label>
              <textarea
                rows="4"
                required
                placeholder="e.g. The theory that particles behave both like waves and solid items depending on measurement..."
                value={back}
                onChange={(e) => setBack(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100"
              ></textarea>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveScreen('hub')}
                className="flex-1 py-3 border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-350 cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 cursor-pointer transition-all btn-bounce"
              >
                Create Flashcard
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. QUIZ MODE SCREEN */}
      {activeScreen === 'quiz' && (
        <div className="max-w-2xl mx-auto space-y-6">
          
          {/* Header Progress indicator */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-bold text-violet-500 uppercase tracking-widest">{quizSubject} Study Deck</span>
              <h3 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Reviewing Active Recall Cards</h3>
            </div>
            
            <div className="text-right">
              <span className="text-xs font-black font-display text-slate-400">
                {quizFinished ? quizDeck.length : currentCardIdx + 1} / {quizDeck.length} Cards
              </span>
            </div>
          </div>

          {/* Quiz Display Content */}
          {!quizFinished ? (
            <div className="space-y-8">
              
              {/* Progress bar indicator */}
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-violet-600 rounded-full transition-all"
                  style={{ width: `${((currentCardIdx) / quizDeck.length) * 100}%` }}
                ></div>
              </div>

              {/* 3D Tactile Card Board */}
              <div 
                className="perspective-1000 h-[280px] w-full cursor-pointer relative"
                onClick={() => setIsFlipped(prev => !prev)}
              >
                <div 
                  className={`relative w-full h-full duration-500 transform-style-3d ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  
                  {/* CARD FRONT SIDE */}
                  <div className="absolute inset-0 w-full h-full backface-hidden bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                      <HelpCircle className="w-4 h-4 text-violet-500" />
                      <span>QUESTION</span>
                    </div>
                    
                    <div className="text-center py-6">
                      <h4 className="text-lg md:text-xl font-extrabold font-display text-slate-800 dark:text-slate-100 leading-snug">
                        {quizDeck[currentCardIdx]?.front}
                      </h4>
                    </div>

                    <div className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1.5">
                      <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
                      <span>Click card to reveal answer</span>
                    </div>
                  </div>

                  {/* CARD BACK SIDE */}
                  <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
                      <CheckCircle className="w-4 h-4" />
                      <span>ANSWER DEFINITION</span>
                    </div>

                    <div className="text-center py-4 overflow-y-auto max-h-[140px]">
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
                        {quizDeck[currentCardIdx]?.back}
                      </p>
                    </div>

                    <span className="text-center text-[9px] text-slate-400 uppercase font-black tracking-widest">
                      How well did you recall this card?
                    </span>
                  </div>

                </div>
              </div>

              {/* Spaced Repetition Grading Buttons */}
              {isFlipped ? (
                <div className="grid grid-cols-4 gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
                  {/* Forgot (quality = 0) */}
                  <button
                    onClick={() => handleGradeReview(0)}
                    className="py-2.5 rounded-xl border border-red-200 hover:bg-red-500 hover:text-white dark:border-red-950 dark:hover:bg-red-600 text-xs font-bold text-red-500 transition-all cursor-pointer text-center"
                  >
                    Forgot (0)
                  </button>

                  {/* Hard (quality = 2) */}
                  <button
                    onClick={() => handleGradeReview(2)}
                    className="py-2.5 rounded-xl border border-amber-200 hover:bg-amber-500 hover:text-white dark:border-amber-950 dark:hover:bg-amber-600 text-xs font-bold text-amber-500 transition-all cursor-pointer text-center"
                  >
                    Hard (2)
                  </button>

                  {/* Good (quality = 4) */}
                  <button
                    onClick={() => handleGradeReview(4)}
                    className="py-2.5 rounded-xl border border-violet-200 hover:bg-violet-600 hover:text-white dark:border-violet-950 dark:hover:bg-violet-600 text-xs font-bold text-violet-600 dark:text-violet-400 transition-all cursor-pointer text-center"
                  >
                    Good (4)
                  </button>

                  {/* Easy (quality = 5) */}
                  <button
                    onClick={() => handleGradeReview(5)}
                    className="py-2.5 rounded-xl border border-emerald-200 hover:bg-emerald-500 hover:text-white dark:border-emerald-950 dark:hover:bg-emerald-600 text-xs font-bold text-emerald-500 transition-all cursor-pointer text-center"
                  >
                    Easy (5)
                  </button>
                </div>
              ) : (
                <div className="h-14"></div> // Spacer keeping layout identical height
              )}

            </div>
          ) : (
            // Quiz Finish state
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-3xl shadow-neo text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto shadow-md">
                <Sparkles className="w-7 h-7 fill-emerald-100 text-emerald-500" />
              </div>
              
              <div className="space-y-1.5">
                <h4 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">Deck Review Completed!</h4>
                <p className="text-xs text-slate-450 dark:text-slate-500 max-w-sm mx-auto">
                  You have studied all the flashcards in this subject block. Spaced repetition algorithm has rescheduled card reviews.
                </p>
              </div>

              <div className="flex gap-3 justify-center max-w-xs mx-auto">
                <button
                  onClick={() => setActiveScreen('hub')}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-350 cursor-pointer transition-all"
                >
                  Back to Hub
                </button>
                
                <button
                  onClick={() => handleStartQuiz(quizSubject)}
                  className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 cursor-pointer transition-all"
                >
                  Restart Quiz
                </button>
              </div>
            </div>
          )}

        </div>
      )}

      {/* CSS Perspect and Card Rotation inject */}
      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
        .rotate-y-180-back {
          transform: rotateY(180deg);
        }
        .animate-spin-slow {
          animation: spin 5s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

    </div>
  );
};
