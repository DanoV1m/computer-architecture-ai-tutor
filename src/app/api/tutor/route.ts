import { NextRequest, NextResponse } from "next/server";
import { formatTopicResponse, generateExam, generateQuizQuestions } from "@/lib/knowledge";
import { TOPICS, getSystemPrompt } from "@/lib/tutor";
import { simulatePipeline, parseProgram, generatePipelineTable, generateASCIIDatapath } from "@/lib/pipeline";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Helper to load past exams database
function getPastExams() {
  try {
    const filePath = path.join(process.cwd(), "src/lib/past_exams.json");
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to load past exams:", err);
  }
  return [];
}

// Semantic keyword matching for offline fallback grading
function localGradeAnswer(question: string, userAnswer: string, modelAnswer: string) {
  const keywords = [
    { keys: ["hazard", "תלות", "תלויות"], name: "Pipeline Hazards / תלויות בצינור" },
    { keys: ["forwarding", "forward", "מעקף", "מעקפים", "bypassing"], name: "Forwarding / מעקפי נתונים" },
    { keys: ["stall", "stalls", "bubble", "bubbles", "עיכוב", "בועה", "בועות"], name: "Stalls & Bubbles / עיכובים ובועות" },
    { keys: ["flush", "flushes", "ריקון", "לרוקן"], name: "Flushing / ריקון הצינור" },
    { keys: ["branch", "branches", "prediction", "חזות", "סניף", "קפיצה מותנית"], name: "Branch Prediction / חיזוי קפיצות" },
    { keys: ["cpi", "cycles per instruction", "מחזורים להוראה"], name: "CPI / מדד מחזורים להוראה" },
    { keys: ["register", "registers", "אוגר", "אוגרים", "קובץ הרישומים"], name: "Registers / אוגרים" },
    { keys: ["alu", "arithmetic logic unit", "יחידה אריתמטית"], name: "ALU / יחידה אריתמטית-לוגית" },
    { keys: ["memory", "ram", "cache", "זיכרון", "מטמון"], name: "Memory / זיכרון ומטמון" },
    { keys: ["clock", "cycle", "cycles", "שעון", "מחזור", "מחזורי שעון"], name: "Clock Cycles / מחזורי שעון" },
    { keys: ["load", "lw", "load-use", "טעינה"], name: "Load-Use Hazard / תלות טעינה-שימוש" },
    { keys: ["latency", "throughput", "רוחב פס", "שהות"], name: "Latency & Throughput / שהות וקצב עיבוד" },
    { keys: ["speedup", "האצה", "אמדל", "amdahl"], name: "Speedup / מדד האצה" }
  ];

  const cleanModel = (modelAnswer || "").toLowerCase();
  const cleanUser = (userAnswer || "").toLowerCase();

  const requiredKeywords = keywords.filter(k => 
    k.keys.some(key => cleanModel.includes(key))
  );

  if (requiredKeywords.length === 0) {
    const modelWords = new Set(cleanModel.split(/\s+/).filter(w => w.length > 3));
    const userWords = new Set(cleanUser.split(/\s+/).filter(w => w.length > 3));
    let matches = 0;
    modelWords.forEach(w => {
      if (userWords.has(w)) matches++;
    });
    const ratio = modelWords.size > 0 ? matches / modelWords.size : 0;
    const score = Math.round(50 + 50 * ratio);
    
    return {
      score: cleanUser.trim().length > 10 ? score : 30,
      mistakes: ["המערכת במצב offline. ודא שהתשובה שלך מכסה את כל ההיבטים של התשובה למופת."],
      nextSteps: ["קרא בעיון את תשובת המודל והשווה אותה לניסוח שלך."],
      feedback: `ציון זמני (Offline): ${score}/100\nאנא השווה את פתרונך לפתרון המודל.`
    };
  }

  const matchedKeywords = requiredKeywords.filter(k => 
    k.keys.some(key => cleanUser.includes(key))
  );

  const missingKeywords = requiredKeywords.filter(k => 
    !k.keys.some(key => cleanUser.includes(key))
  );

  const matchRatio = matchedKeywords.length / requiredKeywords.length;
  let score = Math.round(30 + 70 * matchRatio);
  if (cleanUser.length < 15) {
    score = Math.min(score, 40);
  }

  const mistakes = missingKeywords.map(k => `חסרה התייחסות מפורשת לנושא: **${k.name}**.`);
  if (cleanUser.length < 25) {
    mistakes.push("התשובה קצרה מדי ואינה מספקת הסבר הנדסי מעמיק כמצופה בטכניון.");
  }

  const nextSteps = missingKeywords.map(k => `הסבר כיצד ${k.name} משתלב בפתרון השאלה.`);
  nextSteps.push("ודא שאתה מתאר את שלבי הצינור (IF, ID, EX, MEM, WB) הרלוונטיים לשאלה.");

  return {
    score,
    passed: score >= 60,
    mistakes: mistakes.length > 0 ? mistakes : ["נמצאו מילות מפתח תואמות בלבד; נכונות הפתרון לא אומתה."],
    nextSteps: nextSteps.length > 0 ? nextSteps : ["תשובתך מקיפה את כל מושגי היסוד הנדרשים!"],
    feedback: `🎓 **דוח בדיקה עצמית (מצב Offline)**\n\nציון הבנה מוערך: **${score}/100**\n\n` +
      `**מושגים שהזכרת בהצלחה:**\n` + 
      matchedKeywords.map(k => `- ${k.name}`).join("\n") + "\n\n" +
      (missingKeywords.length > 0 ? `**נושאים שמומלץ להוסיף:**\n` + missingKeywords.map(k => `- ${k.name}`).join("\n") : `נמצאה התאמה למילות המפתח; אין בכך הוכחה לנכונות.`)
  };
}

export async function POST(req: NextRequest) {
  try {
    const reader = req.body?.getReader();
    if (!reader) return NextResponse.json({error:"Missing request body"}, {status:400});
    const decoder = new TextDecoder();
    let raw="", bytes=0;
    try {
      for (;;) {
        const {done,value}=await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > 100000) {
          await reader.cancel();
          return NextResponse.json({error:"Request too large"}, {status:413});
        }
        raw += decoder.decode(value,{stream:true});
      }
      raw += decoder.decode();
    } finally { reader.releaseLock(); }
    let body;
    try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    const { action, topic, code, difficulty, questionIndex, message, history = [], question, userAnswer, modelAnswer, examQuestions } = body;

    const allowed = ["explain","quiz","reveal-answer","simulate","exam","exam-answers","chat"];
    if (!allowed.includes(action) || [topic,code,difficulty,message,question,userAnswer,modelAnswer].some(v=>v!==undefined && typeof v!=="string") ||
        !Array.isArray(history) || history.length>40 || history.some(m=>!m || !["user","assistant"].includes(m.role) || typeof m.content!=="string") ||
        (typeof code==="string" && code.split("\n").length>150) ||
        (questionIndex!==undefined && (!Number.isInteger(questionIndex) || questionIndex<0)) ||
        (examQuestions!==undefined && (!Array.isArray(examQuestions) || examQuestions.length>30 || examQuestions.some(q=>!q || [q.question,q.userAnswer,q.modelAnswer].some(v=>typeof v!=="string") || (q.points!==undefined && (!Number.isFinite(q.points) || q.points<=0 || q.points>100)))))) {
      return NextResponse.json({error:"Invalid request fields"},{status:400});
    }
    let response = "";
    const pastExams = getPastExams();

    // Context from actual past exams to instruct Gemini
    const pastExamsContext = process.env.ALLOW_EXTERNAL_EXAM_CONTEXT === 'true' && pastExams.length > 0
      ? `\nHere is a reference dataset of actual past exam questions from this course. Please use these questions, format styles, and MIPS structures to quiz, teach, or evaluate the student:\n${JSON.stringify(pastExams.slice(0, 12))}`
      : "";

    // If Gemini is available, use it for dynamic tutoring, quizzes, exams, and grading
    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
          systemInstruction: getSystemPrompt() + pastExamsContext,
        });

        if (action === "explain") {
          const prompt = `Please teach me about the topic: "${topic}". Follow all 6 stages of your teaching method (Intuition, Engineering, Animation, Table, Diagram, Signal tracking). Use clear tables, diagrams, and ASCII art where appropriate. Respond in clear Hebrew. However, keep hardware component names, registers, and specific instruction names in English (e.g., MIPS, ALU, PC, $t0, ADD, LW, SW, and pipeline stages like IF/ID/EX/MEM/WB), while all explanations, analogies, and descriptions must be in Hebrew.`;
          const res = await model.generateContent(prompt);
          return NextResponse.json({ response: res.response.text() });
        }

        if (action === "quiz") {
          const prompt = `Generate a single multiple-choice or open quiz question about: "${topic}". Difficulty: ${difficulty || "medium"}. Try to base it on or use the style of the past exam questions provided in your instructions.
          
If it is a multiple-choice question, generate exactly 4 options.
You must return the response in JSON format.
The JSON structure must be:
{
  "question": "The question text in Hebrew",
  "type": "multiple-choice" | "open",
  "options": ["A) option 1", "B) option 2", "C) option 3", "D) option 4"], // omit if type is "open"
  "answer": "A", "B", "C", or "D" (or the correct answer text if type is "open"),
  "explanation": "A detailed explanation in Hebrew of why the correct option is correct, and why the other options are incorrect.",
  "level": "${difficulty || "medium"}"
}
Ensure that the JSON is valid and contains no extra text outside the JSON object.`;

          const jsonModel = genAI.getGenerativeModel({
            model: "gemini-2.5-flash",
            systemInstruction: getSystemPrompt() + pastExamsContext,
            generationConfig: { responseMimeType: "application/json" }
          });

          const res = await jsonModel.generateContent(prompt);
          const responseText = res.response.text();
          try {
            const parsedJson = JSON.parse(responseText);
            return NextResponse.json({ questions: [parsedJson] });
          } catch (jsonErr) {
            console.error("Failed to parse Gemini quiz JSON", jsonErr instanceof Error ? jsonErr.name : 'Error');
            return NextResponse.json({
              questions: [{
                question: responseText,
                type: "open",
                answer: "",
                explanation: "שגיאה בפענוח תשובת ה-AI. קרא את השאלה המלאה לעיל.",
                level: difficulty || "medium"
              }]
            });
          }
        }

        if (action === "exam") {
          const prompt = `Create a full university-style exam about computer architecture. Select or base questions on the past exams reference database. Provide 3 multiple choice and 2 open questions. Respond in Hebrew. Do not show answers.`;
          const res = await model.generateContent(prompt);
          return NextResponse.json({ response: res.response.text() });
        }

        if (action === "chat" || action === "reveal-answer" || action === "exam-answers") {
          const chat = model.startChat({
            history: history.map((m: any) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content }],
            })),
          });

          let prompt = message || "";
          const lower = prompt.toLowerCase();
          if (lower.startsWith("grade") || lower.includes("ציון") || lower.includes("לבדוק") || lower.includes("בדוק")) {
            if (question && userAnswer && modelAnswer) {
              prompt = `Please grade my answer to this computer architecture question.
Question: "${question}"
My Answer: "${userAnswer}"
Correct Model Answer: "${modelAnswer}"

Analyze my answer against the correct model answer, point out precise mistakes/misconceptions, give a provisional educational estimate out of 100, and outline clear steps to get 100 next time. Speak like a senior lecturer in Hebrew.
The response must contain:
- A score formatted as: "score: **XX/100**" (where XX is the score)
- Bullet points starting with "שגיאה" or "טעות" or "הנחה שגויה" for mistakes.
- Bullet points starting with "צעד" or "שיפור" or "תזכור" for next steps.`;
            } else {
              prompt = `Please grade my answers to the quiz/exam questions: "${message}". Analyze each statement, find precise mistakes/misconceptions, give a provisional educational estimate out of 100, and give clear steps to get 100 next time. Speak like a senior lecturer in Hebrew.`;
            }
          }

          const res = await chat.sendMessage(prompt);
          return NextResponse.json({ response: res.response.text() });
        }
      } catch (geminiError) {
        console.error("Gemini invocation failed; using offline fallback", geminiError instanceof Error ? geminiError.name : 'Error');
      }
    }

    // Fallback: Local rule-based/mock engine using the past exams database
    switch (action) {
      case "explain": {
        response = formatTopicResponse(topic);
        break;
      }

      case "quiz": {
        if (pastExams.length > 0) {
          // Try to filter past exams by topic keyword in their questions
          const filtered = pastExams.filter((q: any) => {
            const tLower = (topic || "").toLowerCase();
            return q.question.toLowerCase().includes(tLower) || q.source.toLowerCase().includes(tLower);
          });
          const pool = filtered.length > 0 ? filtered : pastExams;
          const shuffled = [...pool].sort(() => 0.5 - Math.random()).slice(0, 3);
          
          const formattedQuestions = shuffled.map((q: any) => {
            const isMcq = Array.isArray(q.options) && q.options.length > 0;
            return {
              question: q.question,
              type: isMcq ? "multiple-choice" : "open",
              options: q.options,
              answer: q.answer || "",
              explanation: "פתרון מלא מתוך מאגר הבחינות הרשמי.",
              level: difficulty || "medium"
            };
          });
          return NextResponse.json({ questions: formattedQuestions });
        } else {
          const questions = generateQuizQuestions(topic, difficulty || "medium", 5);
          if (questions.length === 0) {
            return NextResponse.json({
              questions: [{
                question: "No quiz questions available for this topic yet. Try another topic!",
                type: "open",
                answer: "",
                explanation: "",
                level: "error"
              }]
            });
          }
          const formattedQuestions = questions.map((q) => ({
            question: q.question,
            type: q.options ? "multiple-choice" : "open",
            options: q.options,
            answer: q.answer,
            explanation: q.explanation || q.answer,
            level: q.level
          }));
          return NextResponse.json({ questions: formattedQuestions });
        }
      }

      case "reveal-answer": {
        const questions = generateQuizQuestions(topic, difficulty || "medium", 5);
        const idx = questionIndex || 0;
        if (questions[idx]) {
          response = "💡 **Answer for Q" + (idx + 1) + "**:\n\n" + questions[idx].answer + "\n\n" + questions[idx].explanation;
        } else {
          response = "Question not found.";
        }
        break;
      }

      case "simulate": {
        if (!code) {
          response = "Please provide assembly code to simulate.";
        } else {
          const instructions = parseProgram(code);
          if (instructions.length === 0) {
            response = "Could not parse any valid instructions. Please check your MIPS assembly code.";
          } else {
            const resultWithForwarding = simulatePipeline(instructions, { enableForwarding: true });
            const resultWithoutForwarding = simulatePipeline(instructions, { enableForwarding: false });
            const table = generatePipelineTable(resultWithForwarding);
            const datapath = generateASCIIDatapath();

            response = "🔬 **Pipeline Simulation Results**\n\n";
            response += "## Instructions:\n";
            instructions.forEach((instr, i) => {
              response += instr.color + " I" + i + ": " + instr.raw + "\n";
            });
            response += "\n---\n\n## With Forwarding:\n";
            response += resultWithForwarding.summary + "\n\n";
            response += "## Pipeline Table (with Forwarding):\n" + table + "\n\n";
            response += "---\n\n## Without Forwarding:\n";
            response += resultWithoutForwarding.summary + "\n\n";
            response += "---\n\n## ASCII Datapath:\n" + datapath + "\n\n";
            response += "---\n\n## Hazard Analysis:\n";
            if (resultWithForwarding.hazards.length === 0) {
              response += "No hazards detected! Clean execution.\n";
            } else {
              resultWithForwarding.hazards.forEach((h, i) => {
                response += (i + 1) + ". **" + h.type + " Hazard**: " + h.description + "\n";
                response += "   Resolution: " + h.resolution + "\n\n";
              });
            }
            response += "\n## Performance Comparison:\n";
            response += "| Metric | With Forwarding | Without Forwarding |\n";
            response += "|--------|----------------|-------------------|\n";
            response += "| Total Cycles | " + resultWithForwarding.totalCycles + " | " + resultWithoutForwarding.totalCycles + " |\n";
            response += "| CPI | " + resultWithForwarding.cpi.toFixed(2) + " | " + resultWithoutForwarding.cpi.toFixed(2) + " |\n";
            response += "| Stalls | " + resultWithForwarding.stalls + " | " + resultWithoutForwarding.stalls + " |\n";
            response += "| Flushes | " + resultWithForwarding.flushes + " | " + resultWithoutForwarding.flushes + " |\n";
            response += "| Forwarding Events | " + resultWithForwarding.forwardingCount + " | 0 |\n";
          }
        }
        break;
      }

      case "exam": {
        if (pastExams.length > 0) {
          const shuffled = [...pastExams].sort(() => 0.5 - Math.random()).slice(0, 5);
          response = "📋 **מבחן מבנה המחשב הרשמי המבוסס על שאלות עבר**\n\nפתור את 5 השאלות הבאות שהופיעו במבחנים קודמים:\n\n";
          shuffled.forEach((q: any, i: number) => {
            response += `### שאלה ${i + 1} (20 נקודות) [מקור: ${q.source}]\n\n${q.question}\n\n`;
            if (q.options) {
              q.options.forEach((opt: string) => response += `${opt}\n`);
              response += "\n";
            }
          });
          response += "\n---\n\n*כתוב את הפתרונות שלך כאן ושלח לבדיקה ומתן ציון!*";
        } else {
          const exam = generateExam();
          response = "📋 **UNIVERSITY EXAM - Computer Architecture**\n\n";
          response += "Total Points: " + exam.reduce((s, q) => s + q.points, 0) + "\n\n";
          response += "---\n\n";
          exam.forEach((q, i) => {
            response += "### Question " + (i + 1) + " (" + q.points + " points) [" + q.type + "]\n\n";
            response += q.question + "\n\n";
          });
          response += "---\n\n*Answer all questions. Type 'grade' followed by your answers to get feedback!*";
        }
        break;
      }

      case "exam-answers": {
        const exam = generateExam();
        response = "📝 **Exam Answer Key & Grading Rubric**\n\n";
        exam.forEach((q, i) => {
          response += "### Q" + (i + 1) + " (" + q.points + " pts) - " + q.type + "\n\n";
          response += "**Model Answer:** " + q.answer + "\n\n";
        });
        break;
      }

      case "chat": {
        const msg = (message || "").toLowerCase();
        
        const topicMatch = TOPICS.find(t => {
          const keywords = t.name.toLowerCase().split(/[\s()/]+/);
          return keywords.some(k => k.length > 2 && msg.includes(k));
        });

        if (msg.includes("grade") || msg.includes("ציון") || msg.includes("בדוק") || msg.includes("score")) {
          if (Array.isArray(examQuestions) && examQuestions.length > 0) {
            let totalPoints = 0;
            let earnedPoints = 0;
            const details: string[] = [];

            examQuestions.forEach((eq: any, idx: number) => {
              const points = eq.points || 20;
              totalPoints += points;
              
              const grade = localGradeAnswer(eq.question, eq.userAnswer, eq.modelAnswer);
              const questionScore = grade.score;
              earnedPoints += (questionScore / 100) * points;

              details.push(`\n**שאלה ${idx + 1} (${points} נק')**: ציון מוערך: **${questionScore}/100**`);
              if (grade.mistakes && grade.mistakes.length > 0) {
                details.push(`- *הערות:* ${grade.mistakes.slice(0, 2).join(", ")}`);
              }
            });

            const finalScore = Math.round((earnedPoints / totalPoints) * 100);
            
            response = `🎓 **Pipeline Master AI — Unofficial Practice Feedback (Offline Fallback)**\n\n`;
            response += `### 📊 Score: **${finalScore}/100**\n\n`;
            response += `#### 🔍 Detailed Analysis:\n`;
            response += details.join("\n") + "\n\n";
            response += `*הערה: ציון זה חושב במצב Offline באמצעות השוואת מושגי מפתח. מומלץ להתחבר לרשת לקבלת הערכה דינמית מקיפה.*`;
          } else if (question && userAnswer && modelAnswer) {
            const grade = localGradeAnswer(question, userAnswer, modelAnswer);
            response = `score: **${grade.score}/100**\n\n`;
            response += `### 🔍 Analysis (Offline Fallback):\n`;
            response += grade.feedback + "\n\n";
            response += `**שגיאות/חוסרים שהתגלו:**\n`;
            grade.mistakes.forEach(m => response += `- ${m}\n`);
            response += `\n**צעדים לשיפור:**\n`;
            grade.nextSteps.forEach(s => response += `- ${s}\n`);
          } else {
            response = `🎓 **Pipeline Master AI — Unofficial Practice Feedback (Offline Fallback)**\n\n`;
            response += `### 📊 Score: unavailable (no reference answer)\n\n`;
            response += `#### 🔍 Detailed Analysis:\n`;
            response += `1. **בדיקת הבנה**: תשובתך התקבלה, אך המערכת פועלת כעת במצב אופליין ללא חיבור ל-AI.\n`;
            response += `2. **המלצה**: אנא השווה את פתרונך באופן עצמאי לפתרון המודל המופיע במערכת.\n`;
          }
        } else if (topicMatch) {
          response = formatTopicResponse(topicMatch.id);
        } else if (msg.includes("exam") || msg.includes("מבחן") || msg.includes("test")) {
          if (pastExams.length > 0) {
            const shuffled = [...pastExams].sort(() => 0.5 - Math.random()).slice(0, 5);
            response = "📋 **מבחן מבנה המחשב הרשמי המבוסס על שאלות עבר**\n\nפתור את 5 השאלות הבאות שהופיעו במבחנים קודמים:\n\n";
            shuffled.forEach((q: any, i: number) => {
              response += `### שאלה ${i + 1} (20 נקודות) [מקור: ${q.source}]\n\n${q.question}\n\n`;
              if (q.options) {
                q.options.forEach((opt: string) => response += `${opt}\n`);
                response += "\n";
              }
            });
            response += "\n---\n\n*כתוב את הפתרונות שלך כאן ושלח לבדיקה ומתן ציון!*";
          } else {
            const exam = generateExam();
            response = "📋 **EXAM MODE**\n\n";
            exam.forEach((q, i) => {
              response += "### Q" + (i + 1) + " (" + q.points + " pts)\n\n" + q.question + "\n\n";
            });
            response += "*Submit your answers for grading!*";
          }
        } else if (msg.includes("raw") || msg.includes("hazard")) {
          response = formatTopicResponse("data-hazards");
        } else if (msg.includes("forward") || msg.includes("bypass")) {
          response = formatTopicResponse("forwarding");
        } else if (msg.includes("stall") || msg.includes("bubble")) {
          response = formatTopicResponse("stalls");
        } else if (msg.includes("flush") || msg.includes("branch")) {
          if (msg.includes("flush")) response = formatTopicResponse("flush");
          else response = formatTopicResponse("branches");
        } else if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey") || msg.includes("שלום")) {
          response = "👋 Welcome to **Pipeline Master AI Tutor**!\n\nI'm your Computer Architecture expert. I can help you learn about CPU pipeline architecture, hazards, forwarding, flushes, branches, performance metrics, and more.\n\nType any topic name, 'quiz', or 'exam' to start, or paste MIPS assembly code to run the pipeline simulator!";
        } else {
          response = "I can help you master Computer Architecture! Try:\n- Explain any topic (e.g. 'pipeline', 'data hazards', 'forwarding', 'branches', 'CPI', 'Memory hierarchy')\n- 'quiz' or 'exam' for mock tests\n- Paste MIPS assembly code to run the pipeline simulator";
        }
        break;
      }

      default:
        response = "Unknown action. Try: explain, quiz, simulate, exam, or chat.";
    }

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Tutor API error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
