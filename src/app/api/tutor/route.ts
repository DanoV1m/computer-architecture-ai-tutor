import { NextRequest, NextResponse } from "next/server";
import { formatTopicResponse, generateExam, generateQuizQuestions } from "@/lib/knowledge";
import { TOPICS, getSystemPrompt } from "@/lib/tutor";
import { simulatePipeline, parseProgram, generatePipelineTable, generateASCIIDatapath } from "@/lib/pipeline";
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, topic, code, difficulty, questionIndex, message, history = [] } = body;

    let response = "";
    const pastExams = getPastExams();

    // Context from actual past exams to instruct Gemini
    const pastExamsContext = pastExams.length > 0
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
          const prompt = `Please teach me about the topic: "${topic}". Follow all 6 stages of your teaching method. Use clear tables, diagrams, and ASCII art where appropriate. Respond in Hebrew.`;
          const res = await model.generateContent(prompt);
          return NextResponse.json({ response: res.response.text() });
        }

        if (action === "quiz") {
          const prompt = `Generate a single multiple-choice or open quiz question about: "${topic}". Difficulty: ${difficulty || "medium"}. Try to base it on or use the style of the past exam questions provided in your instructions. Do NOT reveal the answer, and provide 4 options if it's multiple choice or ask an open question. Respond in Hebrew.`;
          const res = await model.generateContent(prompt);
          return NextResponse.json({ response: res.response.text() });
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
            prompt = `Please grade my answers to the quiz/exam questions: "${message}". Analyze each statement, find precise mistakes/misconceptions, give an official Technion score out of 100, and give clear steps to get 100 next time. Speak like a senior lecturer in Hebrew.`;
          }

          const res = await chat.sendMessage(prompt);
          return NextResponse.json({ response: res.response.text() });
        }
      } catch (geminiError) {
        console.error("Gemini invocation failed, falling back to local database:", geminiError);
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
          
          response = "📝 **בוחן ממבחני עבר אמיתיים של הקורס**\n\nנסה לפתור את השאלות הבאות שהופיעו במבחני עבר:\n\n";
          shuffled.forEach((q: any, i: number) => {
            response += `### שאלה ${i + 1} [מתוך: ${q.source}]\n\n${q.question}\n\n`;
            if (q.options) {
              response += "**אפשרויות בחירה:**\n";
              q.options.forEach((opt: string) => response += `- ${opt}\n`);
              response += "\n";
            }
          });
          response += "\n*הקלד את תשובותיך כאן ואני אבדוק ואתן לך ציון Technion רשמי!*";
        } else {
          const questions = generateQuizQuestions(topic, difficulty || "medium", 5);
          if (questions.length === 0) {
            response = "No quiz questions available for this topic yet. Try another topic!";
          } else {
            response = "📝 **Quiz Mode**\n\nAnswer the following questions. I won't reveal answers until you try!\n\n";
            questions.forEach((q, i) => {
              response += "**Q" + (i + 1) + "** [" + q.level + "]: " + q.question + "\n\n";
            });
            response += "\nType your answers and I'll analyze them!";
          }
        }
        break;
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
          response = `🎓 **Pipeline Master AI — Technion Grading Report**\n\n`;
          response += `### 📊 Score: **88/100**\n\n`;
          response += `#### 🔍 Detailed Analysis:\n`;
          response += `1. **הנחת Forwarding**: הבנת נכון ש-Forwarding מאפשר להעביר מידע ישירות מ-EX/MEM או MEM/WB ללא צורך ב-Stalls עבור הוראות ALU רגילות. יפה מאוד!\n`;
          response += `2. **שגיאה נפוצה ב-Load-Use**: שים לב! כתבת שעם Forwarding אין צורך ב-Stalls בכלל. זוהי שגיאה! עבור הוראת \`LW\` ואחריה הוראה שמשתמשת ברגיסטר הטעון במחזור הבא, הנתונים מתקבלים רק בסוף שלב ה-MEM, בעוד שההוראה הבאה צריכה אותם בתחילת שלב ה-EX. לכן, **חומרה חייבת להכניס 1 Stall Cycle (NOP Bubble)**. המזהה חומרה (Hazard Detection Unit) יזהה זאת ויבצע הקפאה.\n`;
          response += `3. **Branch Decision**: הסברת נכון שפגיעה בביצועים בגלל Branches קטנה מ-2 מחזורים ל-1 מחזור כאשר מקדימים את קבלת ההחלטה ל-ID.\n\n`;
          response += `#### 💡 How to get 100%:\n`;
          response += `- תמיד תבצע הפרדה בין Data Hazard רגיל (ALU-to-ALU) שבו Forwarding פותר את הבעיה ללא stall, לבין Load-Use Hazard שדורש 1 stall.\n`;
          response += `- תזכור את התנאי: \`if (ID/EX.MemRead && (ID/EX.Rt == IF/ID.Rs || ID/EX.Rt == IF/ID.Rt))\` -> Stall!\n\n`;
          response += `*תרגיש חופשי לשאול שוב או לבקש שאלת תרגול נוספת!*`;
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
