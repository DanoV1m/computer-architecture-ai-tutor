// =============================================================================
// Pipeline Hazards Trainer — Data Library
// =============================================================================

export type HazardDifficultyLevel = "level1" | "level2" | "level3" | "level4";

export interface HazardExercise {
  id: string;
  level: HazardDifficultyLevel;
  levelOrder: number;
  title: string;
  codeSnippet: string[]; // Lines of assembly code
  
  // The interactive question for the user
  questionText: string;
  questionType: "multiple-choice" | "number-input";
  
  // For multiple-choice questions
  options?: string[];
  correctOptionIndex?: number;
  
  // For number-input questions
  correctNumber?: number;
  
  // Explanations and theory
  theoryBrief: string;
  explanation: string;
  hint: string;
}

export interface HazardLevelInfo {
  id: HazardDifficultyLevel;
  order: number;
  title: string;
  titleHebrew: string;
  description: string;
  icon: string;
  color: string;
  xpPerExercise: number;
  xpToUnlock: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL METADATA
// ─────────────────────────────────────────────────────────────────────────────
export const HAZARD_LEVELS: HazardLevelInfo[] = [
  {
    id: "level1",
    order: 1,
    title: "Data Forwarding",
    titleHebrew: "רמה 1 — מעקפים (Forwarding)",
    description: "זיהוי תלויות נתונים (RAW) ופתרונן בעזרת מעקפים מ-EX/MEM ו-MEM/WB.",
    icon: "🔀",
    color: "emerald",
    xpPerExercise: 50,
    xpToUnlock: 0,
  },
  {
    id: "level2",
    order: 2,
    title: "Load-Use & Stalls",
    titleHebrew: "רמה 2 — עיכובים (Load-Use)",
    description: "הבנת מצבים בהם מעקף אינו מספיק ויש להכניס NOP (בועה) לצינור.",
    icon: "🛑",
    color: "blue",
    xpPerExercise: 100,
    xpToUnlock: 200,
  },
  {
    id: "level3",
    order: 3,
    title: "Control Hazards",
    titleHebrew: "רמה 3 — קפיצות וריקון (Flush)",
    description: "חישוב הפסדי מחזורי שעון כתוצאה מקפיצות וניקוי פקודות (Flush).",
    icon: "🗑️",
    color: "purple",
    xpPerExercise: 150,
    xpToUnlock: 500,
  },
  {
    id: "level4",
    order: 4,
    title: "Master Simulator",
    titleHebrew: "רמה 4 — מאסטר תלויות",
    description: "חישוב CPI כולל וניתוח משולב של קטעי קוד מלאים ולולאות.",
    icon: "👑",
    color: "amber",
    xpPerExercise: 250,
    xpToUnlock: 1000,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// EXERCISES
// ─────────────────────────────────────────────────────────────────────────────

export const HAZARD_EXERCISES: HazardExercise[] = [
  // LEVEL 1
  {
    id: "fw1",
    level: "level1",
    levelOrder: 1,
    title: "זיהוי תלות RAW בסיסית",
    codeSnippet: [
      "ADD $t0, $t1, $t2",
      "SUB $t3, $t0, $t4"
    ],
    questionText: "מאיזה שלב יתבצע המעקף (Forwarding) כדי שפקודת ה-SUB תוכל להשתמש בערך המעודכן של $t0 ללא עיכוב?",
    questionType: "multiple-choice",
    options: [
      "משלב ה-ID/EX",
      "משלב ה-EX/MEM",
      "משלב ה-MEM/WB",
      "אין צורך במעקף, הנתון מוכן"
    ],
    correctOptionIndex: 1,
    theoryBrief: "כאשר פקודה עוקבת מיד אחרי פקודה אריתמטית ודורשת את תוצאתה, התוצאה מוכנה בסוף שלב ה-EX של הפקודה הראשונה.",
    explanation: "פקודת ה-ADD מחשבת את התוצאה בסוף שלב EX (מחזור 3). פקודת ה-SUB צריכה את התוצאה בתחילת שלב EX שלה (מחזור 4). לכן המעקף מתבצע מאוגר הצינור שבין EX ל-MEM (הנקרא EX/MEM) ישירות לכניסת ה-ALU.",
    hint: "היכן ה-ADD מסיים את חישוב המתמטיקה שלו?"
  },
  {
    id: "fw2",
    level: "level1",
    levelOrder: 2,
    title: "תלות במרחק 2 פקודות",
    codeSnippet: [
      "ADD $t0, $t1, $t2",
      "OR $t5, $t6, $t7",
      "SUB $t3, $t0, $t4"
    ],
    questionText: "מאיזה שלב יתבצע המעקף עבור פקודת ה-SUB?",
    questionType: "multiple-choice",
    options: [
      "משלב ה-EX/MEM",
      "משלב ה-MEM/WB",
      "מקובץ הרישומים (Register File)",
      "צריך NOP אחד ואז מעקף"
    ],
    correctOptionIndex: 1,
    theoryBrief: "תלות במרחק 2 פקודות אומרת שהפקודה הראשונה תהיה בסוף שלב MEM כשהפקודה התלויה צריכה את הנתון ב-EX.",
    explanation: "במחזור 5, פקודת ה-ADD מסיימת את שלב MEM ועומדת להיכתב לרישומים. באותו זמן, פקודת ה-SUB נמצאת בתחילת שלב EX וצריכה את הנתון. לכן המעקף מגיע מאוגר ה-MEM/WB.",
    hint: "חשוב באיזה שלב ה-ADD נמצאת כשפקודת ה-SUB מתחילה את ה-EX שלה."
  },
  
  // LEVEL 2
  {
    id: "lu1",
    level: "level2",
    levelOrder: 1,
    title: "תלות Load-Use",
    codeSnippet: [
      "LW $t0, 0($t1)",
      "ADD $t2, $t0, $t3"
    ],
    questionText: "כמה בועות (Stalls/NOPs) יש להכניס כדי לפתור את התלות, בהנחה שיש מעקפים (Forwarding)?",
    questionType: "number-input",
    correctNumber: 1,
    theoryBrief: "פקודת LW קוראת מזיכרון הנתונים רק בסוף שלב MEM. פקודה עוקבת צריכה את הנתון כבר בתחילת שלב EX. זה יוצר פער של מחזור אחד גם עם מעקפים.",
    explanation: "ה-LW מביא את הנתון מהזיכרון רק בסוף מחזור 4 (MEM). ה-ADD צריך את הנתון בתחילת מחזור 4 (EX). לכן יש לעכב את ה-ADD במחזור אחד (Stall), ואז להעביר את הנתון במעקף מ-MEM/WB ל-EX.",
    hint: "מתי פקודת LW באמת מקבלת את הנתון מהזיכרון?"
  },
  {
    id: "lu2",
    level: "level2",
    levelOrder: 2,
    title: "Load-Use במרחק",
    codeSnippet: [
      "LW $t0, 0($t1)",
      "SW $t5, 4($t6)",
      "ADD $t2, $t0, $t3"
    ],
    questionText: "כמה בועות (Stalls) נדרשות עכשיו (בהנחה שיש מעקפים)?",
    questionType: "number-input",
    correctNumber: 0,
    theoryBrief: "אם פריט מפריד בין ה-LW לפקודה התלויה, יש מספיק זמן למעקף לפעול ללא צורך ב-Stalls.",
    explanation: "בזכות פקודת ה-SW שמפרידה ביניהן, פקודת ה-ADD מגיעה לשלב EX בדיוק במחזור בו פקודת ה-LW סיימה את שלב MEM. ניתן להעביר את הנתון ישירות מ-MEM/WB ל-ALU ללא שום עיכוב.",
    hint: "האם פקודת ה-SW נותנת לנו 'זמן נשימה' לעקוף את הנתון ללא עיכוב?"
  },

  // LEVEL 3
  {
    id: "ctrl1",
    level: "level3",
    levelOrder: 1,
    title: "ריקון צינור (Flush) ב-Branch",
    codeSnippet: [
      "BEQ $t0, $t1, Target",
      "ADD $t2, $t3, $t4",
      "SUB $t5, $t6, $t7",
      "Target:",
      "OR $t8, $t9, $t0"
    ],
    questionText: "בהנחה שקפיצות מחושבות בסוף שלב ID, והקפיצה אכן מתרחשת (Taken), כמה פקודות יש לרוקן (Flush) מהצינור?",
    questionType: "number-input",
    correctNumber: 1,
    theoryBrief: "ההחלטה אם לקפוץ או לא קורית בשלב ID. בינתיים, הצינור כבר הביא את הפקודה הבאה בשלב IF (פעולת Branch Penalty).",
    explanation: "במחזור 2 ה-BEQ מבצעת ID ומגלה שצריך לקפוץ ל-Target. בינתיים, באותו מחזור 2, הצינור כבר הביא (IF) את פקודת ה-ADD. מכיוון שהקפיצה נלקחה, פקודת ה-ADD מיותרת ויש לרוקן אותה ולהחליפה ב-NOP (Flush של פקודה אחת).",
    hint: "בזמן שה-BEQ בשלב ה-ID מפענח את הקפיצה, איזה שלב מבצעת הפקודה שאחריו?"
  },
  
  // LEVEL 4
  {
    id: "master1",
    level: "level4",
    levelOrder: 1,
    title: "חישוב מחזורי שעון - קוד משולב",
    codeSnippet: [
      "LW $t0, 0($t1)",
      "ADD $t2, $t0, $t3",
      "SUB $t4, $t2, $t5",
      "SW $t4, 0($t6)"
    ],
    questionText: "כמה מחזורי שעון ייקח לבצע את רצף 4 הפקודות מתחילתן ועד שכל הפקודות מסיימות את הצינור? (הנח צינור 5 שלבים קלאסי, קיים Forwarding)",
    questionType: "number-input",
    correctNumber: 9,
    theoryBrief: "בצינור ללא בעיות, N פקודות דורשות 4 + N מחזורים. כל Stall מוסיף מחזור אחד.",
    explanation: "בסיס: 4 פקודות לוקחות 4 + 4 = 8 מחזורים. אבל, יש לנו תלות Load-Use בין LW ל-ADD שדורשת 1 Stall. תלות ה-RAW בין ADD ל-SUB נפתרת עם Forwarding ללא Stalls. תלות ה-RAW בין SUB ל-SW נפתרת גם עם Forwarding. סך הכל: 8 + 1 (Stall) = 9 מחזורים.",
    hint: "התחל מנוסחת הבסיס לפייפליין ריק (4 + כמות הפקודות). לאחר מכן הוסף מחזור עבור כל Stall (חפש תלויות Load-Use)."
  }
];

export function gradeHazardAnswer(exercise: HazardExercise, userAnswer: number | string): boolean {
  if (exercise.questionType === "multiple-choice") {
    // We get string representing the index
    return parseInt(userAnswer as string, 10) === exercise.correctOptionIndex;
  } else {
    // Number input
    return parseInt(userAnswer as string, 10) === exercise.correctNumber;
  }
}
