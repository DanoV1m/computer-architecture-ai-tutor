"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import {
  ALL_EXERCISES,
  EXERCISES_BY_LEVEL,
  LEVELS,
  gradeAnswer,
  getXpEarned,
  type PseudoExercise,
  type DifficultyLevel,
  type GradeResult,
} from "@/lib/pseudo-asm-exercises";
import {
  Code2,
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
  Terminal,
  AlertCircle,
  Info,
  Target,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
interface Progress {
  xp: number;
  completedIds: string[];
  levelUnlocked: DifficultyLevel[];
}

const STORAGE_KEY = "pseudo-trainer-progress";

const LEVEL_COLOR_MAP: Record<
  DifficultyLevel,
  { bg: string; border: string; text: string; glow: string; badge: string }
> = {
  beginner: {
    bg: "from-emerald-500/10 to-emerald-500/5",
    border: "border-emerald-500/30",
    text: "text-emerald-400",
    glow: "shadow-emerald-500/20",
    badge: "bg-emerald-500/20 text-emerald-300",
  },
  intermediate: {
    bg: "from-blue-500/10 to-blue-500/5",
    border: "border-blue-500/30",
    text: "text-blue-400",
    glow: "shadow-blue-500/20",
    badge: "bg-blue-500/20 text-blue-300",
  },
  advanced: {
    bg: "from-purple-500/10 to-purple-500/5",
    border: "border-purple-500/30",
    text: "text-purple-400",
    glow: "shadow-purple-500/20",
    badge: "bg-purple-500/20 text-purple-300",
  },
  master: {
    bg: "from-amber-500/10 to-amber-500/5",
    border: "border-amber-500/30",
    text: "text-amber-400",
    glow: "shadow-amber-500/20",
    badge: "bg-amber-500/20 text-amber-300",
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// PROGRESS HELPERS
// ─────────────────────────────────────────────────────────────────────────────
function loadProgress(): Progress {
  if (typeof window === "undefined")
    return { xp: 0, completedIds: [], levelUnlocked: ["beginner"] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { xp: 0, completedIds: [], levelUnlocked: ["beginner"] };
}

function saveProgress(p: Progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

function getTotalXpForLevel(level: DifficultyLevel): number {
  return LEVELS.find((l) => l.id === level)?.xpToUnlock ?? 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// SUB-COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

/** Single line in the answer diff viewer */
function DiffLine({
  line,
  status,
  lineNum,
}: {
  line: string;
  status: "correct" | "wrong" | "missing";
  lineNum: number;
}) {
  const cls =
    status === "correct"
      ? "bg-emerald-500/10 border-l-2 border-emerald-500 text-emerald-300"
      : status === "wrong"
      ? "bg-red-500/10 border-l-2 border-red-500 text-red-300"
      : "bg-yellow-500/10 border-l-2 border-yellow-500 text-yellow-300";

  const icon =
    status === "correct" ? "✓" : status === "wrong" ? "✗" : "?";

  return (
    <div className={`flex items-start gap-3 px-3 py-1.5 font-mono text-sm ${cls}`}>
      <span className="opacity-50 w-5 text-right shrink-0">{lineNum}</span>
      <span className="opacity-60 shrink-0">{icon}</span>
      <span>{line || "(שורה ריקה)"}</span>
    </div>
  );
}

/** Animated XP gain badge */
function XpBadge({ xp }: { xp: number }) {
  return (
    <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-400 font-bold text-sm animate-bounce">
      <Star className="w-3.5 h-3.5" />+{xp} XP
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────────────────────
export default function PseudoTrainerPage() {
  // ── State ──────────────────────────────────────────────────────────────────
  const [progress, setProgress] = useState<Progress>({
    xp: 0,
    completedIds: [],
    levelUnlocked: ["beginner"],
  });
  const [activeLevel, setActiveLevel] = useState<DifficultyLevel>("beginner");
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [earnedXp, setEarnedXp] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showTheory, setShowTheory] = useState(true);
  const [levelCompleted, setLevelCompleted] = useState(false);

  // ── Load progress from localStorage ───────────────────────────────────────
  useEffect(() => {
    // Read browser storage after hydration; cancel initialization on unmount.
    const timer = window.setTimeout(() => {
      setProgress(loadProgress());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // ── Derived ────────────────────────────────────────────────────────────────
  const exercises = EXERCISES_BY_LEVEL[activeLevel];
  const currentExercise = exercises[exerciseIdx] as PseudoExercise | undefined;
  const levelInfo = LEVELS.find((l) => l.id === activeLevel)!;
  const colors = LEVEL_COLOR_MAP[activeLevel];
  const isLocked = !progress.levelUnlocked.includes(activeLevel);

  const totalXp = LEVELS.reduce((sum, l) => {
    const exercises = EXERCISES_BY_LEVEL[l.id];
    return sum + exercises.reduce((s) => s + l.xpPerExercise, 0);
  }, 0);

  const xpPercent = Math.min(100, Math.round((progress.xp / totalXp) * 100));

  // ── Reset exercise state on navigation ────────────────────────────────────
  const resetExerciseState = useCallback(() => {
    setUserInput("");
    setGrade(null);
    setShowHint(false);
    setShowAnswer(false);
    setEarnedXp(null);
    setLevelCompleted(false);
  }, []);


  // ── Answer submission ──────────────────────────────────────────────────────
  const handleSubmit = useCallback(() => {
    if (!currentExercise || !userInput.trim()) return;
    setIsSubmitting(true);

    setTimeout(() => {
      const result = gradeAnswer(currentExercise, userInput);
      setGrade(result);

      const xp = getXpEarned(currentExercise, result.score);
      setEarnedXp(xp);

      const alreadyDone = progress.completedIds.includes(currentExercise.id);
      const newProgress: Progress = {
        ...progress,
        xp: alreadyDone ? progress.xp : progress.xp + xp,
        completedIds: alreadyDone
          ? progress.completedIds
          : [...progress.completedIds, currentExercise.id],
        levelUnlocked: [...progress.levelUnlocked],
      };

      // Unlock next level based on XP
      for (const level of LEVELS) {
        if (
          newProgress.xp >= level.xpToUnlock &&
          !newProgress.levelUnlocked.includes(level.id)
        ) {
          newProgress.levelUnlocked.push(level.id);
        }
      }

      setProgress(newProgress);
      saveProgress(newProgress);
      setIsSubmitting(false);
    }, 400);
  }, [currentExercise, userInput, progress]);

  // ── Navigation ────────────────────────────────────────────────────────────
  const goNext = useCallback(() => {
    if (exerciseIdx < exercises.length - 1) {
      setExerciseIdx((i) => i + 1); resetExerciseState();
    } else {
      setLevelCompleted(true);
    }
  }, [exerciseIdx, exercises.length]);

  const goPrev = useCallback(() => {
    if (exerciseIdx > 0) { setExerciseIdx((i) => i - 1); resetExerciseState(); }
  }, [exerciseIdx]);

  // ── Keyboard shortcut ─────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (!grade) handleSubmit();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [grade, handleSubmit]);

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100" dir="rtl">
      <Navbar />

      {/* ── Top Bar: XP Progress ── */}
      <div className="bg-gray-900/60 border-b border-gray-800 sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <Code2 className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-gray-200">Pseudo → Assembly Trainer</span>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-md">
            <div className="flex-1 bg-gray-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-700"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-amber-400">{progress.xp}</span>
              <span className="text-gray-500">/ {totalXp} XP</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-400">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            <span>{progress.completedIds.length}/{ALL_EXERCISES.length} הושלמו</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* ── Level Selector ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {LEVELS.map((level) => {
            const c = LEVEL_COLOR_MAP[level.id];
            const locked = !progress.levelUnlocked.includes(level.id);
            const levelExercises = EXERCISES_BY_LEVEL[level.id];
            const completedInLevel = levelExercises.filter((e) =>
              progress.completedIds.includes(e.id)
            ).length;
            const isActive = activeLevel === level.id;

            return (
              <button
                key={level.id}
                id={`level-btn-${level.id}`}
                onClick={() => {
                  if (!locked) {
                    setActiveLevel(level.id);
                    setExerciseIdx(0); resetExerciseState();
                  }
                }}
                className={`relative group p-4 rounded-xl border transition-all text-right ${
                  locked
                    ? "opacity-40 cursor-not-allowed border-gray-700 bg-gray-900/30"
                    : isActive
                    ? `border-2 ${c.border} bg-gradient-to-br ${c.bg} shadow-lg ${c.glow}`
                    : "border-gray-700 bg-gray-900/50 hover:border-gray-600 hover:bg-gray-900"
                }`}
                disabled={locked}
              >
                {locked && (
                  <div className="absolute top-2 left-2">
                    <Lock className="w-4 h-4 text-gray-500" />
                  </div>
                )}
                <div className="text-2xl mb-2">{level.icon}</div>
                <div className={`font-bold text-sm ${locked ? "text-gray-500" : c.text}`}>
                  {level.titleHebrew}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {completedInLevel}/{levelExercises.length} תרגילים
                </div>
                {!locked && (
                  <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        level.id === "beginner"
                          ? "bg-emerald-500"
                          : level.id === "intermediate"
                          ? "bg-blue-500"
                          : level.id === "advanced"
                          ? "bg-purple-500"
                          : "bg-amber-500"
                      } transition-all duration-500`}
                      style={{
                        width: `${
                          levelExercises.length > 0
                            ? (completedInLevel / levelExercises.length) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                )}
                {!locked && level.xpToUnlock > 0 && (
                  <div className="text-xs text-gray-500 mt-1">
                    נדרש: {level.xpToUnlock} XP
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Level Completed Celebration ── */}
        {levelCompleted && (
          <div className={`mb-6 p-6 rounded-2xl border ${colors.border} bg-gradient-to-br ${colors.bg} text-center`}>
            <Trophy className={`w-12 h-12 mx-auto mb-3 ${colors.text}`} />
            <h2 className="text-xl font-bold text-gray-100 mb-2">
              🎉 סיימת את רמת {levelInfo.titleHebrew}!
            </h2>
            <p className="text-gray-400 mb-4">
              עברת על כל {exercises.length} תרגילי הרמה הזו.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              {LEVELS.filter(
                (l) => l.order > levelInfo.order && progress.levelUnlocked.includes(l.id)
              ).map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    setActiveLevel(l.id);
                    setExerciseIdx(0); resetExerciseState();
                    setLevelCompleted(false);
                  }}
                  className={`px-5 py-2 rounded-xl font-bold text-sm border ${LEVEL_COLOR_MAP[l.id].border} ${LEVEL_COLOR_MAP[l.id].text} ${LEVEL_COLOR_MAP[l.id].bg} hover:scale-105 transition-all`}
                >
                  {l.icon} עבור לרמה: {l.titleHebrew}
                </button>
              ))}
              <button
                onClick={() => {
                  setExerciseIdx(0); resetExerciseState();
                  setLevelCompleted(false);
                }}
                className="px-5 py-2 rounded-xl font-bold text-sm border border-gray-600 text-gray-300 bg-gray-800/50 hover:bg-gray-800 transition-all"
              >
                <RotateCcw className="w-4 h-4 inline ml-1" />
                תרגל שוב
              </button>
            </div>
          </div>
        )}

        {/* ── Exercise Navigation Row ── */}
        {!isLocked && !levelCompleted && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              {exercises.map((ex, idx) => (
                <button
                  key={ex.id}
                  id={`ex-dot-${ex.id}`}
                  onClick={() => { setExerciseIdx(idx); resetExerciseState(); }}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    idx === exerciseIdx
                      ? `scale-125 ${
                          levelInfo.id === "beginner"
                            ? "bg-emerald-400"
                            : levelInfo.id === "intermediate"
                            ? "bg-blue-400"
                            : levelInfo.id === "advanced"
                            ? "bg-purple-400"
                            : "bg-amber-400"
                        }`
                      : progress.completedIds.includes(ex.id)
                      ? "bg-emerald-600"
                      : "bg-gray-700"
                  }`}
                  title={ex.pseudoCode}
                />
              ))}
            </div>
            <div className={`text-sm font-medium ${colors.text}`}>
              תרגיל {exerciseIdx + 1} מתוך {exercises.length}
            </div>
          </div>
        )}

        {/* ── Main Exercise Panel ── */}
        {!isLocked && !levelCompleted && currentExercise && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* ── LEFT: Theory + Reference ── */}
            <div className="space-y-4">
              {/* Theory Toggle */}
              <button
                id="toggle-theory-btn"
                onClick={() => setShowTheory((v) => !v)}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${colors.border} bg-gradient-to-br ${colors.bg}`}
              >
                <div className="flex items-center gap-2 font-bold text-gray-200">
                  <BookOpen className={`w-5 h-5 ${colors.text}`} />
                  <span>הסבר תיאורטי</span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-gray-400 transition-transform ${
                    showTheory ? "rotate-90" : ""
                  }`}
                />
              </button>

              {showTheory && (
                <div className={`rounded-xl border ${colors.border} bg-gray-900/60 p-5 space-y-4`}>
                  {/* Meaning */}
                  <div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-2">
                      <Info className="w-3.5 h-3.5" /> משמעות
                    </div>
                    <p className="text-gray-200 font-medium">{currentExercise.meaning}</p>
                  </div>

                  {/* Why Pseudo */}
                  <div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-2">
                      <AlertCircle className="w-3.5 h-3.5" /> למה פסאודו-פקודה?
                    </div>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      {currentExercise.whyPseudo}
                    </p>
                  </div>

                  {/* Steps */}
                  <div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-2">
                      <Target className="w-3.5 h-3.5" /> צעדי פירוק
                    </div>
                    <ol className="space-y-1.5">
                      {currentExercise.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                          <span
                            className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold mt-0.5 ${colors.badge}`}
                          >
                            {i + 1}
                          </span>
                          <span dir="auto">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Notes */}
                  {currentExercise.notes && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-sm text-amber-300">
                      <span className="font-bold">⚠️ שים לב: </span>
                      {currentExercise.notes}
                    </div>
                  )}

                  {/* Side Effects */}
                  {currentExercise.sideEffects && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-300">
                      <span className="font-bold">🔴 תופעות לוואי: </span>
                      {currentExercise.sideEffects}
                    </div>
                  )}
                </div>
              )}

              {/* Common Mistakes */}
              <div className={`rounded-xl border border-red-500/20 bg-red-500/5 p-5`}>
                <div className="flex items-center gap-2 text-xs text-red-400 uppercase tracking-wider mb-3">
                  <XCircle className="w-3.5 h-3.5" /> שגיאות נפוצות
                </div>
                <ul className="space-y-2">
                  {currentExercise.commonMistakes.map((m, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                      <span className="text-red-400 mt-0.5 shrink-0">✗</span>
                      <span dir="auto">{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quick Reference Table */}
              <div className="rounded-xl border border-gray-700 bg-gray-900/50 p-5">
                <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-3">
                  <Terminal className="w-3.5 h-3.5" /> טבלת עזר: פסאודו → אסמבלי
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs" dir="ltr">
                    <thead>
                      <tr className="border-b border-gray-700">
                        <th className="text-left py-1 pr-3 text-gray-500">Pseudo</th>
                        <th className="text-left py-1 text-gray-500">Assembly</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono">
                      {[
                        ["move $t0, $t1", "ADD $t0, $t1, $zero"],
                        ["clear $t0", "ADD $t0, $zero, $zero"],
                        ["neg $t0, $t1", "SUB $t0, $zero, $t1"],
                        ["not $t0, $t1", "NOR $t0, $t1, $zero"],
                        ["li $t0, imm", "ADDI $t0, $zero, imm"],
                        ["li $t0, big", "LUI + ORI"],
                        ["beqz $t0, L", "BEQ $t0, $zero, L"],
                        ["bnez $t0, L", "BNE $t0, $zero, L"],
                        ["bgt $t0,$t1,L", "SLT $at,$t1,$t0 + BNE"],
                        ["blt $t0,$t1,L", "SLT $at,$t0,$t1 + BNE"],
                        ["bge $t0,$t1,L", "SLT $at,$t0,$t1 + BEQ"],
                        ["ble $t0,$t1,L", "SLT $at,$t1,$t0 + BEQ"],
                        ["push $t0", "ADDI $sp,$sp,-4 + SW"],
                        ["pop $t0", "LW + ADDI $sp,$sp,4"],
                        ["mul $t0,$t1,$t2", "MULT + MFLO"],
                        ["div $t0,$t1,$t2", "DIV + MFLO"],
                        ["rem $t0,$t1,$t2", "DIV + MFHI"],
                      ].map(([p, a], i) => (
                        <tr
                          key={i}
                          className={`border-b border-gray-800/50 ${
                            currentExercise.pseudoCode.startsWith(p.split(" ")[0])
                              ? `${colors.bg} ${colors.text}`
                              : "text-gray-400"
                          }`}
                        >
                          <td className="py-1 pr-3 whitespace-nowrap">{p}</td>
                          <td className="py-1 text-gray-500 whitespace-nowrap">{a}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* ── RIGHT: Exercise Input ── */}
            <div className="space-y-4">
              {/* Exercise Header */}
              <div className={`rounded-xl border-2 ${colors.border} bg-gradient-to-br ${colors.bg} p-5`}>
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${colors.badge}`}>
                    {levelInfo.icon} {levelInfo.title}
                  </div>
                  {progress.completedIds.includes(currentExercise.id) && (
                    <div className="flex items-center gap-1 text-emerald-400 text-xs">
                      <CheckCircle className="w-3.5 h-3.5" /> הושלם
                    </div>
                  )}
                </div>
                <div className="text-gray-300 text-xs mb-3">תרגם את הפסאודו-פקודה הבאה:</div>
                <div className="font-mono text-lg text-gray-100 bg-gray-950/50 px-4 py-3 rounded-lg border border-gray-700 whitespace-pre-wrap" dir="ltr">
                  {currentExercise.pseudoCode}
                </div>
                <div className={`mt-3 text-sm ${colors.text} font-medium`}>
                  {currentExercise.meaning}
                </div>
              </div>

              {/* Code Input */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-gray-400 flex items-center gap-1.5">
                    <Code2 className="w-4 h-4" />
                    כתוב את תרגום האסמבלי:
                  </label>
                  <span className="text-xs text-gray-600">Ctrl+Enter להגשה</span>
                </div>
                <textarea
                  id="assembly-input"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  disabled={!!grade}
                  rows={currentExercise.correctExpansion.length + 2}
                  placeholder={`# כתוב כאן את האסמבלי...\n# לדוגמה:\nADD $t0, $t1, $zero`}
                  className={`w-full font-mono text-sm bg-gray-900 border rounded-xl px-4 py-3 resize-none focus:outline-none transition-colors ${
                    grade
                      ? grade.passed
                        ? "border-emerald-500/50"
                        : "border-red-500/50"
                      : "border-gray-700 focus:border-cyan-500/50"
                  } text-gray-100 placeholder-gray-700`}
                  style={{ direction: "ltr" }}
                  spellCheck={false}
                />
              </div>

              {/* Action Buttons */}
              {!grade && (
                <div className="flex gap-3 flex-wrap">
                  <button
                    id="submit-btn"
                    onClick={handleSubmit}
                    disabled={!userInput.trim() || isSubmitting}
                    className={`flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all ${
                      userInput.trim()
                        ? "bg-cyan-500 hover:bg-cyan-400 text-gray-950 hover:scale-[1.02] shadow-lg shadow-cyan-500/20"
                        : "bg-gray-800 text-gray-600 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-gray-950/30 border-t-gray-950 rounded-full animate-spin" />
                        בודק...
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        בדוק תשובה
                      </>
                    )}
                  </button>

                  {!showHint && currentExercise.hint && (
                    <button
                      id="hint-btn"
                      onClick={() => setShowHint(true)}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm border border-amber-500/30 text-amber-400 hover:bg-amber-500/10 transition-all"
                    >
                      <Lightbulb className="w-4 h-4" />
                      רמז
                    </button>
                  )}
                </div>
              )}

              {/* Hint */}
              {showHint && currentExercise.hint && !grade && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-xl">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                    <p className="text-amber-300 text-sm leading-relaxed">
                      {currentExercise.hint}
                    </p>
                  </div>
                </div>
              )}

              {/* Grade Result */}
              {grade && (
                <div
                  className={`rounded-xl border p-5 space-y-4 ${
                    grade.passed
                      ? "border-emerald-500/30 bg-emerald-500/5"
                      : grade.score >= 50
                      ? "border-yellow-500/30 bg-yellow-500/5"
                      : "border-red-500/30 bg-red-500/5"
                  }`}
                >
                  {/* Score Header */}
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      {grade.passed ? (
                        <CheckCircle className="w-6 h-6 text-emerald-400" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-400" />
                      )}
                      <span className="font-bold text-gray-100">{grade.feedback.split("\n")[0]}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`text-2xl font-bold tabular-nums ${
                          grade.score >= 80
                            ? "text-emerald-400"
                            : grade.score >= 50
                            ? "text-yellow-400"
                            : "text-red-400"
                        }`}
                      >
                        {grade.score}/100
                      </div>
                      {earnedXp !== null && earnedXp > 0 && (
                        <XpBadge xp={earnedXp} />
                      )}
                    </div>
                  </div>

                  {/* Line Errors */}
                  {grade.lineErrors.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-xs text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> שגיאות לפי שורה
                      </div>
                      {grade.lineErrors.map((err, i) => (
                        <div
                          key={i}
                          className="text-sm text-red-300 bg-red-500/10 px-3 py-2 rounded-lg"
                        >
                          <span className="font-bold">שורה {err.line}:</span>{" "}
                          <span dir="auto">{err.issue}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Missing Keywords */}
                  {grade.missingKeywords.length > 0 && (
                    <div>
                      <div className="text-xs text-yellow-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> מפתחות חסרים
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {grade.missingKeywords.map((kw) => (
                          <span
                            key={kw}
                            className="px-2 py-1 bg-yellow-500/15 border border-yellow-500/25 rounded text-yellow-300 font-mono text-xs"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Correct Expansion */}
                  <div>
                    <button
                      id="show-answer-btn"
                      onClick={() => setShowAnswer((v) => !v)}
                      className="text-xs text-gray-500 underline hover:text-gray-300 transition-colors mb-2 flex items-center gap-1"
                    >
                      <BookOpen className="w-3 h-3" />
                      {showAnswer ? "הסתר תשובה נכונה" : "הצג תשובה נכונה"}
                    </button>
                    {showAnswer && (
                      <div className="rounded-lg overflow-hidden border border-gray-700">
                        <div className="px-3 py-1.5 bg-gray-800 text-xs text-gray-500 flex items-center gap-1.5">
                          <CheckCircle className="w-3 h-3 text-emerald-400" />
                          תרגום נכון
                        </div>
                        <div dir="ltr" className="bg-gray-950/60">
                          {currentExercise.correctExpansion.map((line, i) => (
                            <DiffLine
                              key={i}
                              line={line}
                              lineNum={i + 1}
                              status={
                                line.startsWith("#") || line.endsWith(":")
                                  ? "correct"
                                  : "correct"
                              }
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Explanation */}
                  <div className="p-3 bg-gray-800/50 rounded-lg text-sm text-gray-300 leading-relaxed border border-gray-700">
                    <div className="text-xs text-gray-500 uppercase tracking-wider mb-1.5">
                      💡 הסבר מפורט
                    </div>
                    <p dir="auto">{currentExercise.explanation}</p>
                  </div>

                  {/* Navigation after answer */}
                  <div className="flex gap-3 flex-wrap pt-1">
                    <button
                      id="retry-btn"
                      onClick={resetExerciseState}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm border border-gray-600 text-gray-300 hover:bg-gray-800 transition-all"
                    >
                      <RotateCcw className="w-4 h-4" />
                      נסה שוב
                    </button>

                    {exerciseIdx > 0 && (
                      <button
                        id="prev-exercise-btn"
                        onClick={goPrev}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm border border-gray-600 text-gray-300 hover:bg-gray-800 transition-all"
                      >
                        <ChevronRight className="w-4 h-4" />
                        הקודם
                      </button>
                    )}

                    <button
                      id="next-exercise-btn"
                      onClick={goNext}
                      className={`flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                        grade.passed
                          ? "bg-emerald-500 hover:bg-emerald-400 text-gray-950 shadow-lg shadow-emerald-500/25"
                          : "bg-gray-700 hover:bg-gray-600 text-gray-200"
                      }`}
                    >
                      {exerciseIdx < exercises.length - 1 ? (
                        <>
                          תרגיל הבא
                          <ChevronLeft className="w-4 h-4" />
                        </>
                      ) : (
                        <>
                          <Trophy className="w-4 h-4" />
                          סיים רמה
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Locked Level Message ── */}
        {isLocked && (
          <div className="text-center py-20">
            <Lock className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h2 className="text-xl font-bold text-gray-300 mb-2">
              רמה זו נעולה
            </h2>
            <p className="text-gray-500 mb-6">
              נדרש {getTotalXpForLevel(activeLevel)} XP לפתיחת רמה זו. XP נוכחי: {progress.xp}
            </p>
            <div className="flex justify-center gap-2">
              {LEVELS.filter((l) => progress.levelUnlocked.includes(l.id)).map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    setActiveLevel(l.id);
                    setExerciseIdx(0); resetExerciseState();
                  }}
                  className={`px-5 py-2 rounded-xl font-medium text-sm ${LEVEL_COLOR_MAP[l.id].text} border ${LEVEL_COLOR_MAP[l.id].border} bg-gradient-to-br ${LEVEL_COLOR_MAP[l.id].bg} hover:scale-105 transition-all`}
                >
                  {l.icon} {l.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── All Done ── */}
        {progress.completedIds.length === ALL_EXERCISES.length && (
          <div className="mt-8 p-8 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-amber-500/5 text-center">
            <Trophy className="w-16 h-16 mx-auto mb-4 text-amber-400" />
            <h2 className="text-2xl font-bold text-gray-100 mb-2">
              👑 Master of Pseudo-Assembly!
            </h2>
            <p className="text-gray-400 mb-4">
              השלמת את כל {ALL_EXERCISES.length} תרגילי הפסאודו→אסמבלי. אתה ברמת מאסטר!
            </p>
            <div className="flex justify-center gap-2 flex-wrap">
              <a
                href="/simulator"
                className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-bold rounded-xl transition-all hover:scale-105"
              >
                <ArrowRight className="w-4 h-4" />
                נסה את הסימולטור
              </a>
              <a
                href="/quiz"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold rounded-xl border border-gray-700 transition-all hover:scale-105"
              >
                קח מבחן
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
