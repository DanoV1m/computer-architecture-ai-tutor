"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import HazardMasterclass from "@/components/HazardMasterclass";
import {
  HAZARD_EXERCISES,
  HAZARD_LEVELS,
  gradeHazardAnswer,
  type HazardExercise,
  type HazardDifficultyLevel,
} from "@/lib/hazard-exercises";
import {
  AlertTriangle,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  XCircle,
  Lightbulb,
  Trophy,
  RotateCcw,
  BookOpen,
  Zap,
  Lock,
  Star,
  ArrowRight,
  Info,
  Activity
} from "lucide-react";

interface HazardProgress {
  xp: number;
  completedIds: string[];
  levelUnlocked: HazardDifficultyLevel[];
}

const STORAGE_KEY = "hazard-trainer-progress";

const LEVEL_COLOR_MAP: Record<HazardDifficultyLevel, { bg: string; border: string; text: string; glow: string; badge: string }> = {
  level1: { bg: "from-emerald-500/10 to-emerald-500/5", border: "border-emerald-500/30", text: "text-emerald-400", glow: "shadow-emerald-500/20", badge: "bg-emerald-500/20 text-emerald-300" },
  level2: { bg: "from-blue-500/10 to-blue-500/5", border: "border-blue-500/30", text: "text-blue-400", glow: "shadow-blue-500/20", badge: "bg-blue-500/20 text-blue-300" },
  level3: { bg: "from-purple-500/10 to-purple-500/5", border: "border-purple-500/30", text: "text-purple-400", glow: "shadow-purple-500/20", badge: "bg-purple-500/20 text-purple-300" },
  level4: { bg: "from-amber-500/10 to-amber-500/5", border: "border-amber-500/30", text: "text-amber-400", glow: "shadow-amber-500/20", badge: "bg-amber-500/20 text-amber-300" },
};

function loadProgress(): HazardProgress {
  if (typeof window === "undefined") return { xp: 0, completedIds: [], levelUnlocked: ["level1"] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { xp: 0, completedIds: [], levelUnlocked: ["level1"] };
}

function saveProgress(p: HazardProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

type ViewMode = "masterclass" | "practice";

export default function HazardTrainerPage() {
  const [progress, setProgress] = useState<HazardProgress>({ xp: 0, completedIds: [], levelUnlocked: ["level1"] });
  const [activeLevel, setActiveLevel] = useState<HazardDifficultyLevel>("level1");
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("masterclass"); // default to masterclass
  
  // Interactive state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [numberInput, setNumberInput] = useState<string>("");
  
  const [isGraded, setIsGraded] = useState(false);
  const [isPassed, setIsPassed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [earnedXp, setEarnedXp] = useState<number | null>(null);
  const [levelCompleted, setLevelCompleted] = useState(false);
  const [showTheory, setShowTheory] = useState(true);

  useEffect(() => {
    // Read browser storage after hydration; cancel initialization on unmount.
    const timer = window.setTimeout(() => {
      const loaded = loadProgress();
      setProgress(loaded);
      // If user has some XP, they can start in practice mode. Otherwise, force masterclass initially.
      if (loaded.xp > 0) {
        setViewMode("practice");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const exercisesForLevel = HAZARD_EXERCISES.filter(e => e.level === activeLevel);
  const currentExercise = exercisesForLevel[exerciseIdx];
  const levelInfo = HAZARD_LEVELS.find(l => l.id === activeLevel)!;
  const colors = LEVEL_COLOR_MAP[activeLevel];
  const isLocked = !progress.levelUnlocked.includes(activeLevel);

  const totalXp = HAZARD_LEVELS.reduce((sum, l) => {
    const exs = HAZARD_EXERCISES.filter(e => e.level === l.id);
    return sum + (exs.length * l.xpPerExercise);
  }, 0);
  
  const xpPercent = Math.min(100, Math.round((progress.xp / Math.max(1, totalXp)) * 100));

  const resetExerciseState = useCallback(() => {
    setSelectedOption(null);
    setNumberInput("");
    setIsGraded(false);
    setIsPassed(false);
    setShowHint(false);
    setEarnedXp(null);
    setLevelCompleted(false);
  }, []);


  const handleSubmit = useCallback(() => {
    if (!currentExercise) return;
    
    let answer: string | number;
    if (currentExercise.questionType === "multiple-choice") {
      if (selectedOption === null) return;
      answer = selectedOption;
    } else {
      if (numberInput.trim() === "") return;
      answer = numberInput;
    }

    const passed = gradeHazardAnswer(currentExercise, answer);
    setIsPassed(passed);
    setIsGraded(true);

    if (passed) {
      const xp = levelInfo.xpPerExercise;
      setEarnedXp(xp);
      
      const alreadyDone = progress.completedIds.includes(currentExercise.id);
      const newProgress: HazardProgress = {
        ...progress,
        xp: alreadyDone ? progress.xp : progress.xp + xp,
        completedIds: alreadyDone ? progress.completedIds : [...progress.completedIds, currentExercise.id],
        levelUnlocked: [...progress.levelUnlocked],
      };

      for (const level of HAZARD_LEVELS) {
        if (newProgress.xp >= level.xpToUnlock && !newProgress.levelUnlocked.includes(level.id)) {
          newProgress.levelUnlocked.push(level.id);
        }
      }

      setProgress(newProgress);
      saveProgress(newProgress);
    } else {
      setEarnedXp(0);
    }
  }, [currentExercise, selectedOption, numberInput, progress, levelInfo]);

  const goNext = useCallback(() => {
    if (exerciseIdx < exercisesForLevel.length - 1) {
      setExerciseIdx(i => i + 1); resetExerciseState();
    } else {
      setLevelCompleted(true);
    }
  }, [exerciseIdx, exercisesForLevel.length]);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100" dir="rtl">
      <Navbar />

      {/* Top Bar */}
      <div className="bg-gray-900/60 border-b border-gray-800 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
              <span className="font-bold text-gray-200">Pipeline Hazards Master</span>
            </div>
            
            <div className="flex items-center bg-gray-950 p-1 rounded-xl border border-gray-800">
              <button 
                onClick={() => setViewMode("masterclass")}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                  viewMode === "masterclass" ? "bg-amber-500/20 text-amber-400" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <BookOpen className="w-4 h-4" /> המדריך המלא
              </button>
              <button 
                onClick={() => setViewMode("practice")}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                  viewMode === "practice" ? "bg-orange-500/20 text-orange-400" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <Zap className="w-4 h-4" /> משחקון ותרגול
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-4 flex-1 max-w-md hidden md:flex">
            <div className="flex-1 bg-gray-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-700"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-amber-400">{progress.xp}</span>
              <span className="text-gray-500">/ {totalXp} XP</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {viewMode === "masterclass" ? (
          <HazardMasterclass onStartPractice={() => setViewMode("practice")} />
        ) : (
          <>
            {/* Level Selector */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {HAZARD_LEVELS.map(level => {
            const c = LEVEL_COLOR_MAP[level.id];
            const locked = !progress.levelUnlocked.includes(level.id);
            const levelExs = HAZARD_EXERCISES.filter(e => e.level === level.id);
            const completed = levelExs.filter(e => progress.completedIds.includes(e.id)).length;
            const isActive = activeLevel === level.id;

            return (
              <button
                key={level.id}
                onClick={() => { if (!locked) { setActiveLevel(level.id); setExerciseIdx(0); resetExerciseState(); } }}
                className={`relative group p-4 rounded-xl border transition-all text-right ${
                  locked ? "opacity-40 cursor-not-allowed border-gray-700 bg-gray-900/30"
                  : isActive ? `border-2 ${c.border} bg-gradient-to-br ${c.bg} shadow-lg ${c.glow}`
                  : "border-gray-700 bg-gray-900/50 hover:bg-gray-900"
                }`}
                disabled={locked}
              >
                {locked && <div className="absolute top-2 left-2"><Lock className="w-4 h-4 text-gray-500" /></div>}
                <div className="text-2xl mb-2">{level.icon}</div>
                <div className={`font-bold text-sm ${locked ? "text-gray-500" : c.text}`}>{level.titleHebrew}</div>
                <div className="text-xs text-gray-500 mt-1">{completed}/{levelExs.length} שלבים</div>
                {!locked && level.xpToUnlock > 0 && <div className="text-xs text-gray-500 mt-1">נדרש: {level.xpToUnlock} XP</div>}
              </button>
            );
          })}
        </div>

        {levelCompleted && (
          <div className={`mb-6 p-6 rounded-2xl border ${colors.border} bg-gradient-to-br ${colors.bg} text-center`}>
            <Trophy className={`w-12 h-12 mx-auto mb-3 ${colors.text}`} />
            <h2 className="text-xl font-bold text-gray-100 mb-2">🎉 אלופים! סיימת את {levelInfo.titleHebrew}!</h2>
          </div>
        )}

        {!isLocked && !levelCompleted && currentExercise && (
          <div className="grid lg:grid-cols-5 gap-6">
            
            {/* Theory Panel (Left - 2 cols) */}
            <div className="lg:col-span-2 space-y-4">
              <button
                onClick={() => setShowTheory(!showTheory)}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${colors.border} bg-gradient-to-br ${colors.bg}`}
              >
                <div className="flex items-center gap-2 font-bold text-gray-200">
                  <BookOpen className={`w-5 h-5 ${colors.text}`} />
                  <span>הסבר תיאורטי ומושגים</span>
                </div>
                <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${showTheory ? "rotate-90" : ""}`} />
              </button>

              {showTheory && (
                <div className={`rounded-xl border ${colors.border} bg-gray-900/60 p-5 space-y-4`}>
                  <div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-2">
                      <Activity className="w-3.5 h-3.5" /> רקע
                    </div>
                    <p className="text-gray-200 font-medium text-sm leading-relaxed">{currentExercise.theoryBrief}</p>
                  </div>
                  {isGraded && (
                    <div className="p-4 bg-gray-800 rounded-lg border border-gray-700 mt-4">
                      <div className="text-xs text-emerald-400 uppercase tracking-wider mb-2">💡 ניתוח מעמיק</div>
                      <p className="text-gray-300 text-sm">{currentExercise.explanation}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Exercise Panel (Right - 3 cols) */}
            <div className="lg:col-span-3 space-y-4">
              <div className={`rounded-xl border-2 ${colors.border} bg-gradient-to-br ${colors.bg} p-6`}>
                <h3 className="font-bold text-lg mb-4 text-gray-100">{currentExercise.title}</h3>
                
                <div className="bg-gray-950 p-4 rounded-lg border border-gray-800 font-mono text-sm mb-6 ltr" dir="ltr">
                  {currentExercise.codeSnippet.map((line, idx) => (
                    <div key={idx} className="flex gap-4">
                      <span className="text-gray-600 select-none">{(idx+1).toString().padStart(2, '0')}</span>
                      <span className={idx === 0 ? "text-blue-300" : "text-gray-200"}>{line}</span>
                    </div>
                  ))}
                </div>

                <p className="text-gray-200 font-medium mb-4 text-lg">{currentExercise.questionText}</p>

                {currentExercise.questionType === "multiple-choice" && currentExercise.options && (
                  <div className="space-y-2">
                    {currentExercise.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => !isGraded && setSelectedOption(idx)}
                        disabled={isGraded}
                        className={`w-full text-right p-4 rounded-xl border transition-all ${
                          isGraded 
                            ? (idx === currentExercise.correctOptionIndex 
                                ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-200"
                                : idx === selectedOption 
                                  ? "bg-red-500/20 border-red-500/50 text-red-200"
                                  : "bg-gray-900 border-gray-800 text-gray-500")
                            : selectedOption === idx
                              ? `bg-orange-500/20 border-orange-500/50 text-orange-200`
                              : "bg-gray-900/50 border-gray-700 hover:bg-gray-800"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                {currentExercise.questionType === "number-input" && (
                  <div className="mb-4">
                    <input
                      type="number"
                      value={numberInput}
                      onChange={e => !isGraded && setNumberInput(e.target.value)}
                      disabled={isGraded}
                      className={`w-full bg-gray-900 border ${isGraded ? (isPassed ? 'border-emerald-500' : 'border-red-500') : 'border-gray-700 focus:border-orange-500'} rounded-xl px-4 py-3 text-xl text-center`}
                      placeholder="הכנס מספר..."
                    />
                  </div>
                )}

                {!isGraded && (
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleSubmit}
                      disabled={currentExercise.questionType === "multiple-choice" ? selectedOption === null : numberInput.trim() === ""}
                      className="flex-1 bg-orange-500 hover:bg-orange-400 text-gray-950 font-bold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Zap className="w-4 h-4 inline ml-2" /> בדוק תשובה
                    </button>
                    {!showHint && (
                      <button onClick={() => setShowHint(true)} className="px-4 py-3 rounded-xl border border-amber-500/30 text-amber-400 hover:bg-amber-500/10">
                        <Lightbulb className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                {showHint && !isGraded && (
                  <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-sm">
                    💡 {currentExercise.hint}
                  </div>
                )}

                {isGraded && (
                  <div className={`mt-6 p-5 rounded-xl border ${isPassed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {isPassed ? <CheckCircle className="text-emerald-400 w-6 h-6" /> : <XCircle className="text-red-400 w-6 h-6" />}
                        <span className={`font-bold ${isPassed ? 'text-emerald-400' : 'text-red-400'}`}>
                          {isPassed ? "תשובה נכונה!" : "טעות. קרא את ההסבר ונסה שוב."}
                        </span>
                      </div>
                      {isPassed && earnedXp && <span className="bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full font-bold text-sm">+{earnedXp} XP</span>}
                    </div>
                    
                    <div className="flex gap-3">
                      {!isPassed ? (
                        <button onClick={resetExerciseState} className="flex-1 bg-gray-800 hover:bg-gray-700 py-2.5 rounded-xl text-sm font-bold border border-gray-600 transition-all">
                          <RotateCcw className="w-4 h-4 inline ml-2" /> נסה שוב
                        </button>
                      ) : (
                        <button onClick={goNext} className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-gray-950 py-2.5 rounded-xl text-sm font-bold transition-all">
                          {exerciseIdx < exercisesForLevel.length - 1 ? "לתרגיל הבא" : "סיום הרמה"}
                          <ChevronLeft className="w-4 h-4 inline mr-2" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  );
}
