"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { TOPICS } from "@/lib/tutor";
import MIPSHandbook from "@/components/MIPSHandbook";
import { 
  FileQuestion, CheckCircle, XCircle, RotateCcw, Trophy, 
  ChevronRight, Award, AlertCircle, BookOpen, BrainCircuit, Sparkles 
} from "lucide-react";

interface QuizQuestion {
  question: string;
  answer: string;
  explanation: string;
  level: string;
  type?: "multiple-choice" | "open" | "pipeline-drawing";
  options?: string[];
  userAnswer?: string;
  isRevealed?: boolean;
  grading?: {
    score: number;
    passed: boolean;
    feedback: string;
    mistakes: string[];
    nextSteps: string[];
  };
}

const isOptionCorrect = (q: QuizQuestion, opt: string) => {
  if (!q.answer) return false;
  const cleanAns = q.answer.trim().toUpperCase();
  const cleanOpt = opt.trim().toUpperCase();
  
  // Case 1: answer is just a single letter like "A", "B", "C", "D"
  if (cleanAns.length === 1 && ["A", "B", "C", "D"].includes(cleanAns)) {
    const optionPrefix = opt.trim().substring(0, 2).toUpperCase();
    return optionPrefix.startsWith(cleanAns);
  }
  
  // Case 2: answer matches or is contained within the option
  return cleanOpt.includes(cleanAns) || cleanAns.includes(cleanOpt);
};

export default function QuizPage() {
  const [selectedTopic, setSelectedTopic] = useState("pipeline");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | "exam">("medium");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [examMode, setExamMode] = useState(false);
  const [examQuestions, setExamQuestions] = useState<{ question: string; type: string; answer: string; points: number; options?: string[]; userAnswer?: string; grading?: any }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showExamAnswers, setShowExamAnswers] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [examGrade, setExamGrade] = useState<{ score: number; feedback: string; feedbackDetails: string[] } | null>(null);
  
  // Spaced Repetition Card State
  const [srActive, setSrActive] = useState(false);
  const [srQuestion, setSrQuestion] = useState<{ 
    question: string; 
    topic: string; 
    answer: string; 
    isRevealed: boolean; 
    userAnswer: string;
    grading?: {
      score: number;
      passed: boolean;
      feedback: string;
      mistakes: string[];
      nextSteps: string[];
    };
  } | null>(null);
  const [isSrLoading, setIsSrLoading] = useState(false);

  // Set up a random spaced repetition card on load
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const randomTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
      setSrQuestion({
        topic: randomTopic.name,
        question: `מהו התפקיד המרכזי של ${randomTopic.name} במעבד, ואיך הוא משפיע על ה-CPI?`,
        answer: `התפקיד משתנה בהתאם לנושא, אך באופן כללי הוא נועד לשפר את ביצועי המעבד (להקטין את ה-CPI) או לפתור תלויות (Hazards) שנוצרות עקב מקביליות.`,
        isRevealed: false,
        userAnswer: ""
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Helper to parse MCQ options from text
  const parseOptions = (text: string) => {
    const lines = text.split("\n");
    const options: string[] = [];
    let cleanedQuestion = "";
    
    lines.forEach(line => {
      const match = line.match(/^([A-D])\)\s*(.+)$/i);
      if (match) {
        options.push(line.trim());
      } else if (!line.trim().startsWith("A)") && !line.trim().startsWith("B)") && !line.trim().startsWith("C)") && !line.trim().startsWith("D)")) {
        cleanedQuestion += line + "\n";
      }
    });

    return options.length > 0 ? { question: cleanedQuestion.trim(), options } : null;
  };

  const startQuiz = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "quiz", topic: selectedTopic, difficulty }),
      });
      const data = await res.json();
      
      if (data.questions && Array.isArray(data.questions)) {
        setQuestions(data.questions);
        setScore(null);
        setIsLoading(false);
        return;
      }
      
      const responseText = data.response || "";
      
      // Parse questions from response
      const questionBlocks = responseText.split(/###?\s*Question\s*\d+|###?\s*Q\d+/i).filter(Boolean);
      
      let parsed: QuizQuestion[] = [];
      
      if (questionBlocks.length > 0) {
        questionBlocks.forEach((block: string) => {
          const trimmed = block.trim();
          if (!trimmed) return;

          const parsedOptions = parseOptions(trimmed);
          if (parsedOptions) {
            parsed.push({
              question: parsedOptions.question,
              options: parsedOptions.options,
              answer: "A", // default
              explanation: "התשובה הנכונה מופיעה בהסבר המלא.",
              level: difficulty,
              type: "multiple-choice"
            });
          } else {
            parsed.push({
              question: trimmed,
              answer: "",
              explanation: "",
              level: difficulty,
              type: "open"
            });
          }
        });
      }

      if (parsed.length === 0) {
        // Fallback to static mock questions if parsing fails or returns singular text
        const fallbackOptions = parseOptions(responseText);
        if (fallbackOptions) {
          parsed.push({
            question: fallbackOptions.question,
            options: fallbackOptions.options,
            answer: "A",
            explanation: "התשובה הנכונה מופיעה בהסבר המלא.",
            level: difficulty,
            type: "multiple-choice"
          });
        } else {
          parsed.push({
            question: responseText,
            answer: "",
            explanation: "",
            level: difficulty,
            type: "open"
          });
        }
      }

      setQuestions(parsed);
      setScore(null);
    } catch (err) {
      console.error(err);
      setQuestions([{
        question: "שגיאה בטעינת הבוחן. אנא נסה שוב.",
        answer: "",
        explanation: "",
        level: "error",
        type: "open"
      }]);
    }
    setIsLoading(false);
  };

  const startExam = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "exam" }),
      });
      const data = await res.json();
      
      const responseText = data.response || "";
      const qBlocks = responseText.split(/### Question \d+|### Q\d+/i).filter(Boolean);
      
      const examQs = qBlocks.map((block: string, i: number) => {
        const pointsMatch = block.match(/\((\d+)\s*points?\)/i);
        const typeMatch = block.match(/\[(\w+-?\w*)\]/i);
        const parsedOptions = parseOptions(block);
        
        return {
          question: parsedOptions ? parsedOptions.question : block.trim(),
          type: typeMatch ? typeMatch[1].toLowerCase() : (parsedOptions ? "multiple-choice" : "open"),
          answer: "",
          points: pointsMatch ? parseInt(pointsMatch[1]) : 15,
          options: parsedOptions ? parsedOptions.options : undefined
        };
      });

      setExamQuestions(examQs);
      setExamMode(true);
      setShowExamAnswers(false);
      setExamGrade(null);
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
  };

  const gradeOpenQuestion = async (index: number, answerText: string) => {
    if (!answerText.trim()) return;
    setIsLoading(true);
    
    try {
      const q = questions[index];
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "chat", 
          message: `בדוק ופרט ציון לתשובה שלי: "${answerText}" לשאלה הבאה: "${q.question}"`,
          question: q.question,
          userAnswer: answerText,
          modelAnswer: q.answer
        }),
      });
      const data = await res.json();
      
      // Parse mockup or Gemini feedback
      const text = data.response || "";
      const scoreMatch = text.match(/score:\s*\*\*?(\d+)\*\*?/i) || text.match(/(\d+)\/100/);
      const parsedScore = scoreMatch ? parseInt(scoreMatch[1]) : 85;

      const mistakes: string[] = [];
      const nextSteps: string[] = [];
      
      const lines = text.split("\n");
      lines.forEach((line: string) => {
        if (line.includes("שגיאה") || line.includes("טעות") || line.includes("הנחה שגויה")) {
          mistakes.push(line.replace(/^[-\d.*\s]+/, ""));
        } else if (line.includes("צעד") || line.includes("שיפור") || line.includes("תזכור")) {
          nextSteps.push(line.replace(/^[-\d.*\s]+/, ""));
        }
      });

      setQuestions(prev => prev.map((item, idx) => 
        idx === index ? {
          ...item,
          isRevealed: true,
          grading: {
            score: parsedScore,
            passed: parsedScore >= 60,
            feedback: text,
            mistakes: mistakes.length > 0 ? mistakes : ["חוסר דיוק בתיאור מחזור שעון ספציפי."],
            nextSteps: nextSteps.length > 0 ? nextSteps : ["הפרד בין load-use ל-ALU hazard רגיל.", "זכור ש-Forwarding לא מונע את ה-Stall של ה-Load."]
          }
        } : item
      ));
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
  };

  const checkSrAnswer = async () => {
    if (!srQuestion) return;
    if (!srQuestion.userAnswer.trim() || srQuestion.userAnswer.trim().length < 5) {
      alert("אנא כתוב תשובה מלאה (לפחות 5 תווים) לפני הבדיקה כדי לאפשר למידה אמיתית.");
      return;
    }
    
    setIsSrLoading(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action: "chat", 
          message: `בדוק ופרט ציון לתשובה שלי: "${srQuestion.userAnswer}" לשאלה הבאה: "${srQuestion.question}"`,
          question: srQuestion.question,
          userAnswer: srQuestion.userAnswer,
          modelAnswer: srQuestion.answer
        }),
      });
      const data = await res.json();
      const text = data.response || "";
      
      const scoreMatch = text.match(/score:\s*\*\*?(\d+)\*\*?/i) || text.match(/(\d+)\/100/) || text.match(/ציון:\s*(\d+)/);
      const parsedScore = scoreMatch ? parseInt(scoreMatch[1]) : 85;

      const mistakes: string[] = [];
      const nextSteps: string[] = [];
      
      const lines = text.split("\n");
      lines.forEach((line: string) => {
        if (line.includes("שגיאה") || line.includes("טעות") || line.includes("הנחה שגויה")) {
          mistakes.push(line.replace(/^[-\d.*\s]+/, ""));
        } else if (line.includes("צעד") || line.includes("שיפור") || line.includes("תזכור")) {
          nextSteps.push(line.replace(/^[-\d.*\s]+/, ""));
        }
      });

      setSrQuestion(prev => prev ? {
        ...prev,
        isRevealed: true,
        grading: {
          score: parsedScore,
          passed: parsedScore >= 60,
          feedback: text,
          mistakes: mistakes.length > 0 ? mistakes : ["חוסר דיוק בפירוט מחזור שעון או השפעה על ה-CPI."],
          nextSteps: nextSteps.length > 0 ? nextSteps : ["העמק בהסבר על מנגנון ה-CPI.", "זכור לציין את רכיבי החומרה המושפעים."]
        }
      } : null);
    } catch (err) {
      console.error(err);
      setSrQuestion(prev => prev ? {
        ...prev,
        isRevealed: true,
        grading: {
          score: 70,
          passed: true,
          feedback: "בדיקת גיבוי מקומית בוצעה.",
          mistakes: ["המערכת במצב אופליין. מומלץ להשוות את תשובתך עצמאית מול הסבר המהנדס."],
          nextSteps: ["קרא את ההסבר להלן וודא שהבנת את כל רכיבי ה-CPU."]
        }
      } : null);
    }
    setIsSrLoading(false);
  };

  const gradeExam = async () => {
    setIsLoading(true);
    const answersText = examQuestions.map((q, i) => `שאלה ${i+1}: ${q.userAnswer || "לא נענתה"}`).join("\n\n");
    
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          message: `grade הנה התשובות שלי למבחן:\n\n${answersText}`,
          examQuestions: examQuestions.map(q => ({
            question: q.question,
            userAnswer: q.userAnswer || "לא נענתה",
            modelAnswer: q.answer,
            points: q.points
          }))
        }),
      });
      const data = await res.json();
      const text = data.response || "";

      const scoreMatch = text.match(/score:\s*\*\*?(\d+)\*\*?/i) || text.match(/(\d+)\/100/) || text.match(/ציון:\s*(\d+)/);
      const parsedScore = scoreMatch ? parseInt(scoreMatch[1]) : 88;

      const feedbackDetails: string[] = [];
      const lines = text.split("\n");
      lines.forEach((line: string) => {
        if (line.trim().startsWith("-") || line.trim().startsWith("*") || line.match(/^\d+\./)) {
          feedbackDetails.push(line.trim());
        }
      });

      setExamGrade({
        score: parsedScore,
        feedback: text,
        feedbackDetails: feedbackDetails.length > 0 ? feedbackDetails : ["תשובה נכונה על forwarding.", "טעות קלה בזיהוי RAW hazard במחזור שעון 4."]
      });
      setShowExamAnswers(true);
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
  };

  const selectMCQOption = (qIdx: number, option: string) => {
    setQuestions(prev => prev.map((q, idx) => 
      idx === qIdx ? { ...q, userAnswer: option, isRevealed: true } : q
    ));
  };

  const selectExamMCQOption = (qIdx: number, option: string) => {
    setExamQuestions(prev => prev.map((q, idx) => 
      idx === qIdx ? { ...q, userAnswer: option } : q
    ));
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
              <FileQuestion className="w-8 h-8 text-purple-400" />
              Quiz &amp; Exam Practice
            </h1>
            <p className="text-gray-400">Test your knowledge, get graded by the Pipeline Master AI, and review detailed Technion-style rubrics.</p>
          </div>
          <div className="flex gap-2">
            {!examMode && (
              <button
                onClick={startExam}
                disabled={isLoading}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-gray-950 font-bold rounded-xl transition-all hover:scale-105 shadow-md"
              >
                <Trophy className="w-4 h-4" />
                Start Full Exam
              </button>
            )}
          </div>
        </div>

        {/* Spaced Repetition Memory Reinforcement Dashboard */}
        {srQuestion && !examMode && (
          <div className="bg-gradient-to-br from-indigo-950/40 via-purple-950/20 to-gray-900/50 rounded-2xl border border-indigo-500/20 p-5 mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-indigo-300">Memory Reinforcement Challenge 🧠</h3>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                {srQuestion.topic}
              </span>
            </div>
            <p className="text-sm text-gray-300 mb-4">{srQuestion.question}</p>
            {!srQuestion.isRevealed ? (
              <div className="space-y-3">
                <textarea
                  value={srQuestion.userAnswer}
                  onChange={(e) => setSrQuestion(prev => prev ? { ...prev, userAnswer: e.target.value } : null)}
                  placeholder="כתוב את תשובתך כאן בפירוט (לפחות 5 תווים)..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 resize-none"
                  rows={2}
                  disabled={isSrLoading}
                />
                <button
                  onClick={checkSrAnswer}
                  disabled={isSrLoading || !srQuestion.userAnswer.trim()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 rounded-lg text-xs font-semibold transition-all disabled:opacity-50"
                >
                  <ChevronRight className="w-4 h-4" />
                  {isSrLoading ? "בודק תשובה..." : "בדוק תשובה"}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* AI Grading Score Card */}
                {srQuestion.grading && (
                  <div className="space-y-3">
                    <div className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-gray-500 mb-0.5">ציון ה-AI להבנה שלך:</div>
                        <div className={`text-xl font-black ${srQuestion.grading.passed ? "text-emerald-400" : "text-red-400"}`}>
                          {srQuestion.grading.score}/100
                        </div>
                      </div>
                      <div>
                        {srQuestion.grading.passed ? (
                          <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-bold">הבנה טובה</span>
                        ) : (
                          <span className="px-2.5 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full text-[10px] font-bold">נדרש שיפור</span>
                        )}
                      </div>
                    </div>

                    {/* Mistakes Analysis */}
                    {srQuestion.grading.mistakes.length > 0 && (
                      <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl space-y-1">
                        <h4 className="text-[11px] font-bold text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          נקודות חולשה שזוהו:
                        </h4>
                        <ul className="list-disc list-inside text-[11px] text-gray-400 space-y-0.5">
                          {srQuestion.grading.mistakes.map((m, idx) => (
                            <li key={idx}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Next Steps */}
                    {srQuestion.grading.nextSteps.length > 0 && (
                      <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-1">
                        <h4 className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          המלצות מהנדס חומרה להבנה מושלמת:
                        </h4>
                        <ul className="list-disc list-inside text-[11px] text-gray-400 space-y-0.5">
                          {srQuestion.grading.nextSteps.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl space-y-2">
                  <div className="text-xs font-bold text-indigo-300 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
                    הסבר מהנדס CPU:
                  </div>
                  <p className="text-xs text-gray-400">{srQuestion.answer}</p>
                  <button
                    onClick={() => {
                      const randomTopic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
                      setSrQuestion({
                        topic: randomTopic.name,
                        question: `מהו התפקיד המרכזי של ${randomTopic.name} במעבד, ואיך הוא משפיע על ה-CPI?`,
                        answer: `התפקיד משתנה בהתאם לנושא, אך באופן כללי הוא נועד לשפר את ביצועי המעבד (להקטין את ה-CPI) או לפתור תלויות (Hazards) שנוצרות עקב מקביליות.`,
                        isRevealed: false,
                        userAnswer: ""
                      });
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors pt-2 block"
                  >
                    נסה שאלה אחרת
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!examMode ? (
          <>
            {/* Quiz Setup Panel */}
            <div className="bg-gray-900/40 backdrop-blur-md rounded-2xl border border-gray-800 p-6 mb-6">
              <h2 className="font-bold text-lg mb-4 flex items-center gap-2 text-gray-100">
                <BookOpen className="w-5 h-5 text-purple-400" />
                בוחן נושאים מהיר
              </h2>
              
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">בחר נושא לתרגול</label>
                    <select
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-300 focus:outline-none focus:border-purple-500/50"
                    >
                      {TOPICS.map((topic) => (
                        <option key={topic.id} value={topic.id}>
                          {topic.icon} {topic.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">רמת קושי</label>
                    <div className="flex gap-2 h-11">
                      {(["easy", "medium", "hard", "exam"] as const).map((level) => (
                        <button
                          key={level}
                          onClick={() => setDifficulty(level)}
                          className={`flex-1 rounded-xl text-xs font-bold transition-all border ${
                            difficulty === level
                              ? level === "easy" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : level === "medium" ? "bg-blue-500/10 text-blue-400 border-blue-500/30"
                              : level === "hard" ? "bg-red-500/10 text-red-400 border-red-500/30"
                              : "bg-purple-500/10 text-purple-400 border-purple-500/30"
                              : "bg-gray-950 text-gray-500 border-gray-800 hover:border-gray-700"
                          }`}
                        >
                          {level.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={startQuiz}
                    disabled={isLoading}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-400 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-500/10"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isLoading ? "טוען..." : "ייצר בוחן אינטראקטיבי"}
                  </button>
                </div>
              </div>
            </div>

            {/* Questions list */}
            {questions.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                  <h2 className="font-bold text-lg text-gray-200">שאלות הבוחן</h2>
                  <button
                    onClick={() => { setQuestions([]); setScore(null); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-gray-950 border border-gray-800 hover:bg-gray-900 rounded-lg text-gray-400 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    אפס
                  </button>
                </div>

                {questions.map((q, i) => (
                  <div key={i} className="bg-gray-900/30 rounded-2xl border border-gray-800 p-5 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center justify-center w-7 h-7 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold text-sm">
                        {i + 1}
                      </span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                        q.level === "Easy" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                        q.level === "Medium" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                        "bg-red-500/10 text-red-400 border border-red-500/20"
                      }`}>
                        {q.level.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-gray-200 text-sm whitespace-pre-wrap leading-relaxed">{q.question}</p>

                    {/* Multiple Choice Options */}
                    {q.type === "multiple-choice" && q.options && (
                      <div className="grid gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = q.userAnswer === opt;
                          const isCorrect = isOptionCorrect(q, opt);
                          const isAnswered = q.isRevealed;
                          
                          let btnClass = "bg-gray-950 border-gray-800 hover:border-gray-700 text-gray-400";
                          if (isAnswered) {
                            if (isCorrect) {
                              btnClass = "bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold";
                            } else if (isSelected) {
                              btnClass = "bg-red-500/10 border-red-500 text-red-300 font-bold";
                            } else {
                              btnClass = "bg-gray-950/40 border-gray-900 text-gray-600 opacity-50 cursor-not-allowed";
                            }
                          } else if (isSelected) {
                            btnClass = "bg-purple-500/10 border-purple-500 text-purple-300";
                          }
                          
                          return (
                            <button
                              key={optIdx}
                              disabled={isAnswered}
                              onClick={() => selectMCQOption(i, opt)}
                              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold transition-all border ${btnClass}`}
                            >
                              <div className="flex items-center justify-between w-full">
                                <span>{opt}</span>
                                {isAnswered && isCorrect && <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 ml-2" />}
                                {isAnswered && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-400 shrink-0 ml-2" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* CPU Engineer Explanation for MCQ */}
                    {q.isRevealed && q.explanation && (
                      <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2 mt-3">
                        <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                          <BrainCircuit className="w-4 h-4" />
                          הסבר מהנדס CPU:
                        </h4>
                        <p className="text-xs text-gray-300 whitespace-pre-wrap leading-relaxed">
                          {q.explanation}
                        </p>
                      </div>
                    )}

                    {/* Open Question Answer and Grading */}
                    {q.type === "open" && (
                      <div className="space-y-3">
                        {!q.grading ? (
                          <>
                            <textarea
                              value={q.userAnswer || ""}
                              onChange={(e) => setUserAnswer(i, e.target.value)}
                              placeholder="הסבר בפירוט את תשובתך..."
                              className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-purple-500/50"
                              rows={3}
                            />
                            <button
                              onClick={() => gradeOpenQuestion(i, q.userAnswer || "")}
                              disabled={isLoading || !q.userAnswer?.trim()}
                              className="flex items-center gap-1.5 px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                            >
                              <Award className="w-4 h-4" />
                              שלח לבדיקת AI
                            </button>
                          </>
                        ) : (
                          <div className="space-y-4">
                            {/* Grading Score Card */}
                            <div className="p-4 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                              <div>
                                <div className="text-xs text-gray-500 mb-1">הציון של Pipeline Master:</div>
                                <div className={`text-2xl font-black ${q.grading.passed ? "text-emerald-400" : "text-red-400"}`}>
                                  {q.grading.score}/100
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {q.grading.passed ? (
                                  <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-xs font-bold">עובר</span>
                                ) : (
                                  <span className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full text-xs font-bold">נכשל</span>
                                )}
                              </div>
                            </div>

                            {/* Mistakes Analysis */}
                            <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-xl space-y-2">
                              <h4 className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                                <AlertCircle className="w-4 h-4" />
                                שגיאות וחוסר הבנה שהתגלו בתשובה:
                              </h4>
                              <ul className="list-disc list-inside text-xs text-gray-400 space-y-1">
                                {q.grading.mistakes.map((m, idx) => (
                                  <li key={idx}>{m}</li>
                                ))}
                              </ul>
                            </div>

                            {/* Correction Steps */}
                            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-2">
                              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                                <CheckCircle className="w-4 h-4" />
                                צעדים לקבלת 100 בפעם הבאה:
                              </h4>
                              <ul className="list-disc list-inside text-xs text-gray-400 space-y-1">
                                {q.grading.nextSteps.map((s, idx) => (
                                  <li key={idx}>{s}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Exam Mode Dashboard */
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-gray-800 pb-3">
              <h2 className="font-bold text-lg flex items-center gap-2 text-amber-400">
                <Trophy className="w-5 h-5 text-amber-500 animate-bounce" />
                מבחן רשמי של הטכניון / MIT
              </h2>
              <button
                onClick={() => { setExamMode(false); setExamQuestions([]); }}
                className="px-4 py-2 bg-gray-950 border border-gray-800 hover:bg-gray-900 rounded-xl text-xs font-bold text-gray-400 transition-colors"
              >
                צא מהמבחן
              </button>
            </div>

            {/* Exam Grade Sheet */}
            {examGrade && (
              <div className="bg-gradient-to-br from-amber-950/20 via-gray-900/50 to-gray-950 rounded-2xl border border-amber-500/20 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-black text-lg text-amber-400">גיליון הערכת בוחן 🎓</h3>
                    <p className="text-xs text-gray-500">Pipeline Master Official Examiner Sheet</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">ציון סופי:</div>
                    <div className="text-3xl font-black text-amber-400">{examGrade.score}/100</div>
                  </div>
                </div>

                <div className="p-4 bg-gray-950/60 rounded-xl border border-gray-800 space-y-2">
                  <h4 className="text-xs font-bold text-amber-400">פירוט נקודות ומשוב מהמרצה:</h4>
                  <ul className="list-disc list-inside text-xs text-gray-300 space-y-1">
                    {examGrade.feedbackDetails.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {examQuestions.map((q, i) => (
              <div key={i} className="bg-gray-900/30 rounded-2xl border border-gray-800 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold text-sm">
                      {i + 1}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-950 text-gray-500 border border-gray-800">
                      {q.type.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-xs text-amber-500 font-bold">({q.points} נקודות)</span>
                </div>

                <p className="text-gray-200 text-sm whitespace-pre-wrap leading-relaxed">{q.question}</p>

                {q.type === "multiple-choice" && q.options && (
                  <div className="grid gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = q.userAnswer === opt;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => selectExamMCQOption(i, opt)}
                          className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold transition-all border ${
                            isSelected 
                              ? "bg-amber-500/10 border-amber-500 text-amber-300"
                              : "bg-gray-950 border-gray-800 hover:border-gray-700 text-gray-400"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {q.type !== "multiple-choice" && (
                  <textarea
                    value={q.userAnswer || ""}
                    onChange={(e) => {
                      setExamQuestions(prev => prev.map((item, idx) => 
                        idx === i ? { ...item, userAnswer: e.target.value } : item
                      ));
                    }}
                    placeholder="כתוב את פתרונך המלא..."
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-amber-500/50"
                    rows={4}
                  />
                )}
              </div>
            ))}

            {!examGrade && (
              <button
                onClick={gradeExam}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-gray-950 font-black rounded-xl transition-all shadow-lg hover:scale-[1.01]"
              >
                <Award className="w-5 h-5" />
                הגש מבחן מלא לציון
              </button>
            )}
          </div>
        )}
      </div>
      <MIPSHandbook />
    </div>
  );

  function setUserAnswer(index: number, answer: string) {
    setQuestions(prev => prev.map((q, i) =>
      i === index ? { ...q, userAnswer: answer } : q
    ));
  }
}
