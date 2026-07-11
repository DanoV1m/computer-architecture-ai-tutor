"use client";

import { useState, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Send, Sparkles, BookOpen, FlaskConical, FileQuestion, Trash2 } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_ACTIONS = [
  { label: "למד צינור עיבוד", icon: BookOpen, prompt: "pipeline" },
  { label: "תקלות נתונים (RAW)", icon: Sparkles, prompt: "data hazards" },
  { label: "מעקפים (Forwarding)", icon: FlaskConical, prompt: "forwarding" },
  { label: "גש למבחן מלא", icon: FileQuestion, prompt: "exam" },
  { label: "הסתעפויות (Branches)", icon: BookOpen, prompt: "branches" },
  { label: "מדדי ביצועים ו-CPI", icon: Sparkles, prompt: "performance" },
];

export default function TutorPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "👋 ברוך הבא ל-**Pipeline Master AI Tutor**!\n\nאני מורה ה-AI המומחה שלך לארכיטקטורת מחשבים — המשלב את הידע של מרצה בכיר בטכניון, מתרגל מ-MIT, ומהנדס מיקרוארכיטקטורה ב-Intel ו-AMD.\n\nאני יכול לעזור לך ב:\n\n📚 **לימוד נושאים** — הקלד את שם הנושא ללמידה ב-6 שלבים (צינור עיבוד, מעקפים, תקלות, חוק אמדל ועוד)\n🔬 **סימולציה** — הדבק קוד MIPS Assembly להסבר צינור העיבוד\n📝 **בוחן עצמי** — בקש בוחן מהיר על כל נושא\n📋 **מבחן מלא** — הקלד 'exam' או 'מבחן'\n\nעל מה תרצה שנלמד עכשיו?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;
    
    const userMessage: Message = { role: "user", content: content.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const lower = content.toLowerCase();
      let action = "chat";
      let topic = "";
      let code = "";
      let difficulty = "medium";

      if (lower.includes("exam") || lower.includes("מבחן") || lower.includes("test")) {
        action = "exam";
      } else if (lower.includes("quiz") || lower.includes("בחן")) {
        action = "quiz";
        const topicWords = lower.replace(/quiz|me|on|בחן|אותי|על/g, "").trim();
        if (topicWords.includes("hazard")) topic = "data-hazards";
        else if (topicWords.includes("forward")) topic = "forwarding";
        else if (topicWords.includes("stall")) topic = "stalls";
        else if (topicWords.includes("flush")) topic = "flush";
        else if (topicWords.includes("branch")) topic = "branches";
        else if (topicWords.includes("pipeline")) topic = "pipeline";
        else if (topicWords.includes("isa")) topic = "isa";
        else if (topicWords.includes("performance") || topicWords.includes("cpi")) topic = "performance";
        else topic = "pipeline";

        if (lower.includes("hard")) difficulty = "hard";
        else if (lower.includes("easy")) difficulty = "easy";
        else if (lower.includes("exam")) difficulty = "exam";
      } else if (lower.includes("add") || lower.includes("sub") || lower.includes("lw") || lower.includes("sw") || lower.includes("beq") || lower.includes("$")) {
        action = "simulate";
        code = content;
      } else if (lower.includes("answer") && lower.match(/q?\d/)) {
        action = "reveal-answer";
        const match = lower.match(/q?(\d+)/);
        const idx = match ? parseInt(match[1]) - 1 : 0;
        topic = "pipeline";
      } else {
        if (lower.includes("pipeline") && !lower.includes("hazard")) topic = "pipeline";
        else if (lower.includes("hazard") || lower.includes("raw") || lower.includes("war") || lower.includes("waw")) topic = "data-hazards";
        else if (lower.includes("forward") || lower.includes("bypass")) topic = "forwarding";
        else if (lower.includes("stall") || lower.includes("bubble")) topic = "stalls";
        else if (lower.includes("flush")) topic = "flush";
        else if (lower.includes("branch") || lower.includes("predict")) topic = "branches";
        else if (lower.includes("performance") || lower.includes("cpi") || lower.includes("speedup") || lower.includes("amdahl") || lower.includes("throughput")) topic = "performance";
        else if (lower.includes("isa") || lower.includes("instruction set")) topic = "isa";
        
        if (topic) action = "explain";
      }

      // Include chat history
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, topic, code, difficulty, message: content, history: messages }),
      });

      const data = await res.json();
      const assistantMessage: Message = {
        role: "assistant",
        content: data.response || data.error || "לא הצלחתי לעבד את הבקשה. אנא נסה שוב.",
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "⚠️ אופס, נתקלתי בשגיאה בעיבוד הבקשה. אנא נסה שוב." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "👋 הצ'אט נמחק! על מה תרצה שנלמד עכשיו?",
      },
    ]);
  };

  const renderContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("# ")) {
        return <h1 key={i} className="text-2xl font-bold mt-4 mb-2 text-cyan-400 text-right">{line.slice(2)}</h1>;
      }
      if (line.startsWith("## ")) {
        return <h2 key={i} className="text-xl font-bold mt-4 mb-2 text-blue-400 text-right">{line.slice(3)}</h2>;
      }
      if (line.startsWith("### ")) {
        return <h3 key={i} className="text-lg font-bold mt-3 mb-1 text-purple-400 text-right">{line.slice(4)}</h3>;
      }
      if (line.match(/^---+$/)) {
        return <hr key={i} className="border-gray-700 my-4" />;
      }
      if (line.startsWith("|") && line.endsWith("|")) {
        if (line.match(/^\|[\s-|]+\|$/)) return null;
        const cells = line.split("|").filter(c => c.trim());
        return (
          <div key={i} className="flex flex-row-reverse gap-4 text-xs font-mono py-1 border-b border-gray-800 text-right">
            {cells.map((cell, j) => (
              <span key={j} className={j === 0 ? "text-cyan-400 w-20 flex-shrink-0" : "text-gray-300 flex-1"}>
                {cell.trim()}
              </span>
            ))}
          </div>
        );
      }

      const rendered = line
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>')
        .replace(/`(.*?)`/g, '<code class="bg-gray-850 px-1 py-0.5 rounded text-cyan-300 text-xs font-mono">$1</code>');
      
      if (!line.trim()) return <br key={i} />;

      return (
        <p
          key={i}
          className="text-gray-300 leading-relaxed text-sm text-right"
          dangerouslySetInnerHTML={{ __html: rendered }}
        />
      );
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full px-4">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-6 py-4 ${
                  msg.role === "user"
                    ? "bg-cyan-500/10 border border-cyan-500/20 text-gray-100"
                    : "bg-gray-900/40 border border-gray-800 backdrop-blur-md"
                }`}
              >
                {msg.role === "assistant" && (
                  <div className="flex items-center justify-end gap-2 mb-2 pb-2 border-b border-gray-800">
                    <span className="text-xs font-bold text-cyan-400">Pipeline Master</span>
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                  </div>
                )}
                <div className="text-sm whitespace-pre-wrap">
                  {renderContent(msg.content)}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-900/40 border border-gray-800 rounded-2xl px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400">הבקר המרכזי חושב...</span>
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        {messages.length <= 2 && (
          <div className="flex flex-wrap gap-2 pb-4 justify-center">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  onClick={() => sendMessage(action.prompt)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-900/50 border border-gray-800 rounded-xl text-xs font-semibold text-gray-400 hover:border-cyan-500/30 hover:text-cyan-400 transition-all cursor-pointer"
                >
                  <Icon className="w-4 h-4" />
                  {action.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Input Area */}
        <div className="py-4 border-t border-gray-800">
          <form onSubmit={handleSubmit} className="flex gap-3" dir="rtl">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="שאל על צינור עיבוד, Hazards, מעקפים... או הדבק קוד MIPS Assembly"
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 resize-none text-right"
                rows={2}
              />
            </div>
            <div className="flex flex-col gap-2">
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="flex items-center justify-center px-4 py-3 bg-cyan-500 hover:bg-cyan-400 disabled:bg-gray-800 disabled:text-gray-600 text-gray-950 font-bold rounded-xl transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={clearChat}
                className="flex items-center justify-center px-4 py-3 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded-xl transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
