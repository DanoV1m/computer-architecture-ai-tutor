"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { TOPICS } from "@/lib/tutor";
import { BookOpen, ChevronLeft, Sparkles } from "lucide-react";

export default function TopicsPage() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [topicContent, setTopicContent] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const loadTopic = async (topicId: string) => {
    setSelectedTopic(topicId);
    setIsLoading(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "explain", topic: topicId }),
      });
      const data = await res.json();
      setTopicContent(data.response || "שגיאה בטעינת הנושא.");
    } catch {
      setTopicContent("שגיאה בטעינת הנושא. אנא נסה שוב.");
    }
    setIsLoading(false);
  };

  const renderContent = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("# ")) {
        return <h1 key={i} className="text-2xl font-bold mt-6 mb-3 text-cyan-400 text-right">{line.slice(2)}</h1>;
      }
      if (line.startsWith("## ")) {
        return <h2 key={i} className="text-xl font-bold mt-5 mb-2 text-blue-400 text-right">{line.slice(3)}</h2>;
      }
      if (line.startsWith("### ")) {
        return <h3 key={i} className="text-lg font-bold mt-4 mb-2 text-purple-400 text-right">{line.slice(4)}</h3>;
      }
      if (line.match(/^---+$/)) {
        return <hr key={i} className="border-gray-700 my-6" />;
      }
      if (line.startsWith("|") && line.endsWith("|")) {
        if (line.match(/^\|[\s-|]+\|$/)) return null;
        const cells = line.split("|").filter(c => c.trim());
        return (
          <div key={i} className="flex flex-row-reverse gap-4 text-xs font-mono py-1.5 border-b border-gray-800 text-right">
            {cells.map((cell, j) => (
              <span key={j} className={j === 0 ? "text-cyan-400 w-36 flex-shrink-0" : "text-gray-300 flex-1"}>
                {cell.trim()}
              </span>
            ))}
          </div>
        );
      }
      
      const rendered = line
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>')
        .replace(/`(.*?)`/g, '<code class="bg-gray-850 px-1.5 py-0.5 rounded text-cyan-300 text-xs font-mono">$1</code>');
      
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

  const topicCategories = [
    {
      title: "יסודות הארכיטקטורה",
      topics: TOPICS.filter(t => ["isa", "assembly", "machine-language", "alu", "register-file", "immediate-gen", "control-signals"].includes(t.id)),
    },
    {
      title: "תכנון מעבדים",
      topics: TOPICS.filter(t => ["datapath", "single-cycle", "multi-cycle", "control-unit"].includes(t.id)),
    },
    {
      title: "צינור עיבוד (Pipeline)",
      topics: TOPICS.filter(t => ["pipeline", "pipeline-registers", "pipeline-hazards"].includes(t.id)),
    },
    {
      title: "תקלות ופתרונות (Hazards)",
      topics: TOPICS.filter(t => ["structural-hazards", "data-hazards", "control-hazards", "hazard-detection", "forwarding", "stalls", "flush"].includes(t.id)),
    },
    {
      title: "הסתעפויות (Branches)",
      topics: TOPICS.filter(t => ["branches", "delayed-branch"].includes(t.id)),
    },
    {
      title: "ביצועים ונושאים מתקדמים",
      topics: TOPICS.filter(t => ["performance", "amdahl", "floating-point", "memory", "exceptions"].includes(t.id)),
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 text-right">
          <h1 className="text-3xl font-bold mb-2 flex items-center justify-end gap-2">
            נושאי לימוד
            <BookOpen className="w-8 h-8 text-emerald-400" />
          </h1>
          <p className="text-gray-400">עיין בכל נושאי ארכיטקטורת המחשבים. לחץ על נושא כלשהו כדי ללמוד אותו בשיטת 6 השלבים המלאה.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6" dir="rtl">
          {/* Topics List */}
          <div className="lg:col-span-1 space-y-4 text-right">
            {topicCategories.map((category) => (
              <div key={category.title} className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
                <h3 className="font-bold text-xs text-gray-500 mb-3 uppercase tracking-wider">{category.title}</h3>
                <div className="space-y-1">
                  {category.topics.map((topic) => (
                    <button
                      key={topic.id}
                      onClick={() => loadTopic(topic.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-right transition-all ${
                        selectedTopic === topic.id
                          ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-400"
                          : "hover:bg-gray-800 text-gray-300"
                      }`}
                    >
                      <span className="text-lg">{topic.icon}</span>
                      <span className="text-sm font-medium flex-1 text-right">{topic.name}</span>
                      <ChevronLeft className="w-4 h-4 text-gray-600" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Topic Content */}
          <div className="lg:col-span-2">
            {selectedTopic ? (
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-6">
                {isLoading ? (
                  <div className="flex items-center gap-3 py-12 justify-center">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                    <span className="text-gray-400 text-sm">טוען נושא...</span>
                  </div>
                ) : (
                  <div className="prose-invert max-w-none text-right">
                    {renderContent(topicContent)}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-8 text-center">
                <Sparkles className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-gray-400 mb-2">בחר נושא לימוד</h2>
                <p className="text-gray-500 text-sm leading-relaxed">
                  לחץ על נושא כלשהו מהרשימה כדי ללמוד אותו בעזרת שיטת 6 השלבים:
                  אינטואיציה ← הנדסה ← אנימציה ← טבלה ← תרשים ← מעקב אותות.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
