import Navbar from "@/components/Navbar";
import Link from "next/link";
import { MessageSquare, FlaskConical, FileQuestion, BookOpen, Zap, Brain, Target, ChevronRight, Code2, AlertTriangle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-purple-500/10" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-20 text-right">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 text-sm mb-8">
              <Zap className="w-4 h-4" />
              מורה מיומן אינטראקטיבי לארכיטקטורת מחשבים מבוסס AI
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Pipeline Master
              </span>
            </h1>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-4 leading-relaxed">
              שלוט בארכיטקטורת מחשבים — מ-ISA ועד לצינור עיבוד (Pipeline), ומ-Hazards ועד למעקפים (Forwarding).
              למד בעזרת סימולציות אינטראקטיביות, דיאגרמות חזותיות, והסברי AI מבוססי שלבים.
            </p>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-10">
              תלמד ארכיטקטורת מחשבים מהיסוד ועד לרמה של מהנדס CPU ב-Intel ו-AMD
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/tutor"
                className="inline-flex items-center gap-2 px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-bold rounded-xl transition-all hover:scale-105 shadow-lg shadow-cyan-500/25"
              >
                <MessageSquare className="w-5 h-5" />
                התחל ללמוד
              </Link>
              <Link
                href="/simulator"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold rounded-xl transition-all hover:scale-105 border border-gray-700"
              >
                <FlaskConical className="w-5 h-5" />
                פתח סימולטור
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: MessageSquare,
              title: "הסבר בינה מלאכותית",
              desc: "שוחח עם מורה AI מומחה שמסביר כל נושא בארכיטקטורת מחשבים ב-6 שלבים: אינטואיציה יומיומית, הסבר הנדסי, אנימציה מחזורית, טבלת מצב, דיאגרמת בלוקים ומעקב אותות בקרה.",
              href: "/tutor",
              color: "cyan",
            },
            {
              icon: FlaskConical,
              title: "סימולטור צינור עיבוד",
              desc: "הרץ קוד אסמבלי MIPS בצינור עיבוד של 5 שלבים. צפה בתלויות (Hazards), מעקפי נתונים (Forwarding), עיכובים (Stalls) וריקון צינור (Flush) בצורה ויזואלית ומחזורית.",
              href: "/simulator",
              color: "blue",
            },
            {
              icon: Code2,
              title: "Pseudo → Assembly Trainer",
              desc: "תרגל תרגום פסאודו-פקודות MIPS לאסמבלי אמיתי — מ-move ו-neg הבסיסיים דרך bgt/blt/bge ועד push/pop, mul, div ותבניות לולאה מורכבות. 4 רמות: מתחיל עד מאסטר.",
              href: "/pseudo-trainer",
              color: "orange",
            },
            {
              icon: AlertTriangle,
              title: "Pipeline Hazards Master",
              desc: "הפוך למאסטר בתלויות (Hazards) של צינור העיבוד. תרגל זיהוי תלויות נתונים, Load-Use, חישוב מתי צריך NOP (Stall), מעקפים (Forwarding) וריקון צינור בגלל קפיצות (Flush).",
              href: "/hazard-trainer",
              color: "amber",
            },
            {
              icon: FileQuestion,
              title: "בחנים ומבחנים",
              desc: "בחן את הידע שלך עם בחנים ברמות קושי שונות, או קח מבחן מלא בסגנון האוניברסיטה (הטכניון/MIT) עם מערכת בדיקה מתקדמת המזהה היכן החשיבה שלך נשברה.",
              href: "/quiz",
              color: "purple",
            },
            {
              icon: BookOpen,
              title: "28 נושאי לימוד",
              desc: "מ-Instruction Set Architecture ואסמבלי ועד חוק אמדל, רמות זיכרון מטמון ומבנה אוגרים. כל נושא מלווה בשאלות הכנה ודיאגרמות מפורטות.",
              href: "/topics",
              color: "emerald",
            },
          ].map((feature) => {
            const Icon = feature.icon;
            const colorMap: Record<string, string> = {
              cyan: "from-cyan-500/10 to-cyan-500/5 border-cyan-500/20 text-cyan-400",
              blue: "from-blue-500/10 to-blue-500/5 border-blue-500/20 text-blue-400",
              orange: "from-orange-500/10 to-orange-500/5 border-orange-500/20 text-orange-400",
              amber: "from-amber-500/10 to-amber-500/5 border-amber-500/20 text-amber-400",
              purple: "from-purple-500/10 to-purple-500/5 border-purple-500/20 text-purple-400",
              emerald: "from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 text-emerald-400",
            };
            const colors = colorMap[feature.color] || colorMap.cyan;
            return (
              <Link
                key={feature.title}
                href={feature.href}
                className={`group p-6 rounded-2xl border bg-gradient-to-br ${colors} hover:scale-[1.02] transition-all flex flex-col text-right`}
              >
                <Icon className="w-8 h-8 mb-4 ml-auto" />
                <h3 className="text-lg font-bold text-gray-100 mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-xs leading-relaxed flex-1">{feature.desc}</p>
                <ChevronRight className="w-4 h-4 mt-4 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Pipeline Demo Section */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="bg-gray-900/50 rounded-2xl border border-gray-800 p-8">
          <div className="flex items-center gap-3 mb-6 justify-end">
            <h2 className="text-2xl font-bold">איך הפלטפורמה הופכת אותך למהנדס CPU?</h2>
            <Brain className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="grid md:grid-cols-3 gap-8 text-right" dir="rtl">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 font-bold text-sm">1</span>
                <h3 className="font-bold">למידה אינטואיטיבית</h3>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">
                כל נושא מוסבר קודם כל ללא מונחים הנדסיים מורכבים - בעזרת אנלוגיות ומשלים מעולם היומיום. רק לאחר בניית הבסיס אנו צוללים למבנה החומרה הפיזי, אותות בקרה, ואוגרי הצינור.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 font-bold text-sm">2</span>
                <h3 className="font-bold">סימולציה ומעקב אותות</h3>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">
                מריצים קוד אסמבלי MIPS בסימולטור הצינור. צופים בקווי מעקף נדלקים, בועות מוכנסות באופן דינמי ואותות הבקרה מתעדכנים בכל מחזור שעון.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 font-bold text-sm">3</span>
                <h3 className="font-bold">בדיקה והסרת שגיאות חשיבה</h3>
              </div>
              <p className="text-gray-400 text-xs leading-relaxed">
                פתרון בחנים ומבחנים מלאים. במקום תשובות &apos;נכון/לא נכון&apos; פשטניות, ה-AI ינתח את פתרונך הפתוח, יחשוף את נקודת השבר בחשיבה שלך ויציג את הצעדים המדויקים להבנה מושלמת.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Topics Preview */}
      <section className="max-w-7xl mx-auto px-4 py-16 text-right">
        <div className="flex items-center gap-3 mb-8 justify-end">
          <h2 className="text-2xl font-bold">נושאי הלימוד המכוסים במערכת</h2>
          <Target className="w-6 h-6 text-purple-400" />
        </div>
        <div className="flex flex-wrap gap-3 justify-start" dir="rtl">
          {[
            "ISA (Instruction Set Architecture)", "Assembly Language", "Machine Language", "Datapath Design", "Single Cycle CPU",
            "Multi Cycle CPU", "Pipeline Basics", "Pipeline Hazards", "Structural Hazards",
            "Data Hazards (RAW/WAR/WAW)", "Control Hazards", "Forwarding & Bypassing",
            "Hazard Detection Unit", "Stalls & Bubbles", "Flush & Branch Penalty",
            "Branches & Branch Prediction", "Delayed Branch", "Pipeline Registers",
            "Control Signals", "ALU (Arithmetic Logic Unit)", "Register File", "Immediate Generator",
            "Control Unit & FSM", "Exceptions & Interrupts", "CPI & Speedup Equations",
            "Amdahl's Law", "Floating Point", "Memory Hierarchy & Caches"
          ].map((topic) => (
            <span
              key={topic}
              className="px-4 py-2 bg-gray-900/50 border border-gray-800 rounded-lg text-xs text-gray-400 hover:border-cyan-500/30 hover:text-cyan-400 transition-all cursor-default"
            >
              {topic}
            </span>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-xs space-y-1">
          <p>Pipeline Master AI Tutor — Computer Architecture Learning Platform</p>
          <p className="mt-1">נבנה עבור מהנדסי העתיד של מעבדי Intel, AMD ו-ARM</p>
        </div>
      </footer>
    </div>
  );
}
