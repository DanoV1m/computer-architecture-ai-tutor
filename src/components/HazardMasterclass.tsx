import React from "react";
import { AlertTriangle, Clock, Shuffle, ArrowRight, Zap, Target, GitBranch, Ban, BookOpen } from "lucide-react";

export default function HazardMasterclass({ onStartPractice }: { onStartPractice: () => void }) {
  return (
    <div className="space-y-12 pb-24 text-right" dir="rtl">
      
      {/* 1. Intro */}
      <section className="relative p-8 rounded-3xl border border-gray-800 bg-gradient-to-br from-gray-900 to-black overflow-hidden">
        <div className="absolute top-0 right-0 p-32 bg-amber-500/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="relative z-10 space-y-6 max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 font-bold text-sm">
            <AlertTriangle className="w-4 h-4" /> מבוא מאסטר
          </div>
          <h1 className="text-4xl font-black text-white leading-tight">
            האשליה של Pipeline נקי <br/>
            <span className="text-amber-500">והמציאות של תלויות (Hazards)</span>
          </h1>
          <p className="text-xl text-gray-300 leading-relaxed">
            הרעיון של Pipeline הוא פשוט: בזמן שפקודה אחת מתבצעת ב-ALU, הפקודה הבאה כבר מפוענחת, והבאה בתור רק נשלפת מהזיכרון. 
            על הנייר, כל פקודה חדשה מתחילה בכל מחזור שעון.
            אבל במציאות, הפקודות שלנו <strong>מדברות אחת עם השנייה</strong>. כשהן תלויות אחת בשנייה, האוטופיה הזו נשברת.
          </p>
        </div>
      </section>

      {/* 2. Data Hazards & Forwarding */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
            <Shuffle className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-bold text-white">1. מעקפים (Data Forwarding)</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 space-y-4">
            <h3 className="text-xl font-bold text-gray-200">הבעיה: תלות RAW</h3>
            <p className="text-gray-400 leading-relaxed">
              תלות &quot;קריאה אחרי כתיבה&quot; (Read After Write) מתרחשת כשפקודה אחת מחשבת ערך, והפקודה שמיד אחריה צריכה את הערך הזה.
            </p>
            <div className="bg-black p-4 rounded-xl border border-gray-800 font-mono text-sm ltr text-left">
              <span className="text-blue-400">ADD</span> <span className="text-emerald-400">$t0</span>, $t1, $t2 <br/>
              <span className="text-blue-400">SUB</span> $t3, <span className="text-red-400">$t0</span>, $t4
            </div>
            <p className="text-gray-400 text-sm">
              ה-ADD כותב לרישומים רק בשלב 5 (WB). ה-SUB צריך לקרוא אותו בשלב 2 (ID). זה פער של זמן!
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/40 to-gray-900 border border-emerald-500/30 space-y-4">
            <h3 className="text-xl font-bold text-emerald-400">הפתרון: Forwarding</h3>
            <p className="text-gray-300 leading-relaxed">
              למה לחכות עד שהערך ייכתב לרישומים? הרי התוצאה של ה-ADD מוכנה כבר ביציאה מה-ALU (שלב EX)!
              אנחנו נמתח כבל פיזי שיעביר את התוצאה ישר לפקודה הבאה.
            </p>
            <ul className="space-y-3 mt-4 text-sm">
              <li className="flex items-start gap-2">
                <ArrowRight className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                <span className="text-gray-300"><strong>EX/MEM:</strong> אם התלות היא צמודה (הפקודה הבאה בתור), נעביר את הנתון מהאוגר של סוף EX.</span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowRight className="w-5 h-5 text-emerald-500 mt-0.5 shrink-0" />
                <span className="text-gray-300"><strong>MEM/WB:</strong> אם התלות היא במרחק 2 פקודות, הנתון כבר עבר שלב, ולכן נעביר אותו מאוגר ה-MEM.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Load Use Stalls */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-400">
            <Clock className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-bold text-white">2. עיכובים של Load-Use (Stalls)</h2>
        </div>
        
        <div className="p-8 rounded-3xl bg-gray-900 border border-gray-800">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4 text-gray-300 leading-relaxed">
              <p>
                מה קורה כשאנחנו קוראים מהזיכרון? פקודת <code className="text-blue-400 bg-gray-800 px-1 rounded">lw</code> 
                מביאה את הנתון מהזיכרון רק בסוף שלב ה-MEM (השלב הרביעי).
              </p>
              <p>
                אם הפקודה שעוקבת אחריה צריכה את הנתון לחישוב (שלב EX - השלב השלישי), 
                יש לנו בעיה של &quot;נסיעה בזמן&quot; שאפילו Forwarding לא יכול לפתור — 
                הנתון פשוט <strong>עדיין לא קיים</strong>!
              </p>
              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                <h4 className="font-bold text-blue-400 mb-1">הפיתרון: בועה (NOP/Stall)</h4>
                <p className="text-sm">
                  החומרה עוצרת את הצינור למשך מחזור שעון אחד (Stall). זה נותן לפקודת ה-LW זמן לסיים להביא את המידע מהזיכרון, ואז מבצעים Forwarding משלב MEM/WB לשלב ה-EX של הפקודה הבאה.
                </p>
              </div>
            </div>
            
            <div className="bg-black p-6 rounded-2xl border border-gray-800 ltr font-mono text-left space-y-2 relative">
              <div className="text-blue-400">lw $t0, 0($t1)</div>
              <div className="text-gray-500 line-through">add $t2, $t0, $t3</div>
              <div className="text-yellow-500 bg-yellow-500/10 py-1 px-2 rounded w-fit text-sm flex items-center gap-2">
                <Ban className="w-4 h-4" /> NOP (Stall מחזור 1)
              </div>
              <div className="text-gray-300">add $t2, $t0, $t3 <span className="text-emerald-500 text-sm ml-2">← Forwarding here!</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Control Hazards & Flush */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400">
            <GitBranch className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-bold text-white">3. קפיצות וריקון (Control Hazards & Flush)</h2>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-gray-900 border border-gray-800 space-y-4">
            <h3 className="text-xl font-bold text-purple-400">פקודות Branch</h3>
            <p className="text-gray-300 leading-relaxed">
              כשהמעבד קורא פקודת <code className="text-purple-400 bg-gray-800 px-1 rounded">beq</code>, הוא לא יודע אם לקפוץ או לא עד סוף שלב הפענוח (ID).
              בינתיים, כדי לא לבזבז זמן, המעבד ממשיך להביא (Fetch) את הפקודה הבאה בזיכרון.
            </p>
            <p className="text-gray-300 leading-relaxed">
              אם גילינו שצריך לקפוץ לכתובת אחרת — הפקודה שכבר הבאנו היא <strong>הפקודה הלא נכונה</strong>!
            </p>
          </div>
          
          <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-900/40 to-gray-900 border border-purple-500/30 space-y-4">
            <h3 className="text-xl font-bold text-purple-400">מורידים את המים (Flush)</h3>
            <p className="text-gray-300 leading-relaxed">
              כשהמעבד מבין שהוא עשה טעות (הקפיצה התרחשה), הוא חייב לרוקן את הפקודה הלא נכונה מהצינור. הפעולה הזו נקראת <strong>Flush</strong>.
              אובדן הפקודה עולה לנו במחזור שעון מבוזבז (Branch Penalty). 
              כדי להקטין את הנזק ב-MIPS קלאסי משתמשים ב-Branch Delay Slot, אבל בסימולציות בסיסיות לרוב מתעלמים מזה ומחשבים את ה-Flush.
            </p>
          </div>
        </div>
      </section>

      {/* 5. The Formula */}
      <section className="p-8 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-center space-y-4">
        <Target className="w-12 h-12 text-amber-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white">הנוסחה המנצחת (חישוב מחזורים)</h2>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto">
          עבור תוכנית עם <code className="font-bold text-amber-400">N</code> פקודות בצינור של 5 שלבים:
        </p>
        <div className="text-3xl font-black text-amber-400 mt-4" dir="ltr">
          Cycles = (N + 4) + Stalls + Flushes
        </div>
        <p className="text-gray-400 text-sm max-w-xl mx-auto mt-4">
          אם אין שום בעיות, 5 פקודות ייקחו 9 מחזורים. כל Load-Use מוסיף Stall אחד (+1). כל קפיצה מוסיפה Flush (+1).
        </p>
      </section>

      {/* Final Call to Action */}
      <div className="pt-12 text-center">
        <h2 className="text-2xl font-bold text-white mb-6">מרגיש שאתה מבין את החומר?</h2>
        <button 
          onClick={onStartPractice}
          className="group inline-flex items-center gap-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-gray-950 font-black text-lg px-8 py-4 rounded-2xl transition-all hover:scale-105 shadow-xl shadow-orange-500/20"
        >
          <Zap className="w-6 h-6" />
          מעבר למשחקון ותרגול 
          <ArrowRight className="w-6 h-6 group-hover:-translate-x-2 transition-transform" />
        </button>
      </div>

    </div>
  );
}
