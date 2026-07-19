// =============================================================================
// Pseudo-Instruction → Assembly Trainer — Data Library
// Covers all standard MIPS pseudo-instructions from Beginner to Master level
// =============================================================================

export type DifficultyLevel = "beginner" | "intermediate" | "advanced" | "master";

export interface PseudoExercise {
  id: string;
  level: DifficultyLevel;
  levelOrder: number; // 1-4
  /** The pseudo-instruction shown to the user */
  pseudoCode: string;
  /** Human-readable meaning in Hebrew */
  meaning: string;
  /** Why this pseudo doesn't exist in real MIPS hardware */
  whyPseudo: string;
  /** The canonical assembly expansion (array of lines) */
  correctExpansion: string[];
  /** Alternative accepted answers (semantic equivalents) */
  alternativeExpansions?: string[][];
  /** Explanation of WHY this is the correct translation */
  explanation: string;
  /** Step-by-step breakdown */
  steps: string[];
  /** Common mistakes students make */
  commonMistakes: string[];
  /** Keywords the answer must contain (for smart local grading) */
  requiredKeywords: string[];
  /** Optional hint text */
  hint?: string;
  /** Special notes (e.g. assembler register $at / $1) */
  notes?: string;
  /** Register side effects to be aware of */
  sideEffects?: string;
}

export interface LevelInfo {
  id: DifficultyLevel;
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
export const LEVELS: LevelInfo[] = [
  {
    id: "beginner",
    order: 1,
    title: "Beginner",
    titleHebrew: "מתחיל — פסאודו בסיסי",
    description: "פסאודו-פקודות פשוטות: העברת ערכים, שלילה, ניקוי רגיסטרים ו-NOT לוגי",
    icon: "🌱",
    color: "emerald",
    xpPerExercise: 50,
    xpToUnlock: 0,
  },
  {
    id: "intermediate",
    order: 2,
    title: "Intermediate",
    titleHebrew: "בינוני — קבועים ותנאים",
    description: "טעינת קבועים גדולים, השוואות מורכבות, קפיצות מותנות מורחבות (bgt, blt, bge, ble)",
    icon: "🔥",
    color: "blue",
    xpPerExercise: 100,
    xpToUnlock: 200,
  },
  {
    id: "advanced",
    order: 3,
    title: "Advanced",
    titleHebrew: "מתקדם — זיכרון ומחסנית",
    description: "פעולות מחסנית (push/pop), כפל/חילוק, החלפת ערכים, גישה לזיכרון מורכבת",
    icon: "⚡",
    color: "purple",
    xpPerExercise: 150,
    xpToUnlock: 500,
  },
  {
    id: "master",
    order: 4,
    title: "Master",
    titleHebrew: "מאסטר — לולאות ופונקציות",
    description: "תבניות לולאה מלאות, קריאה לפונקציות, ניהול $ra, מינוף מרובה של פסאודו-פקודות",
    icon: "👑",
    color: "amber",
    xpPerExercise: 250,
    xpToUnlock: 1000,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 1 — BEGINNER
// ─────────────────────────────────────────────────────────────────────────────
const BEGINNER_EXERCISES: PseudoExercise[] = [
  {
    id: "move",
    level: "beginner",
    levelOrder: 1,
    pseudoCode: "move $t0, $t1",
    meaning: "העתק את הערך של $t1 לתוך $t0",
    whyPseudo: "MIPS אין פקודת 'copy register' ישירה — חייבים להשתמש בחיבור עם $zero",
    correctExpansion: ["ADD $t0, $t1, $zero"],
    alternativeExpansions: [
      ["ADDI $t0, $t1, 0"],
      ["OR $t0, $t1, $zero"],
    ],
    explanation:
      "כיוון ש-$zero תמיד שווה 0, הפקודה ADD $t0, $t1, $zero מחשבת $t1 + 0 = $t1 ושומרת ב-$t0. " +
      "זהו בדיוק ה-'move'. האסמבלר מסתיר זאת מאיתנו כשאנחנו כותבים move.",
    steps: [
      "זהה: move $t0, $t1 — צריך להעתיק t1 → t0",
      "חשוב: MIPS אין copy — צריך חישוב שלא משנה את הערך",
      "הפתרון: $t1 + 0 = $t1 — משתמשים ב-$zero שתמיד = 0",
      "כתוב: ADD $t0, $t1, $zero",
    ],
    commonMistakes: [
      "MOV $t0, $t1 — פקודה שאינה קיימת ב-MIPS",
      "COPY $t0, $t1 — לא קיים ב-ISA",
      "ADD $t1, $t0, $zero — סדר הרגיסטרים הפוך! rd הוא היעד (ראשון)",
    ],
    requiredKeywords: ["add", "zero", "$zero", "$t0", "$t1"],
    hint: "חשוב: מה קורה כשמחברים מספר עם 0? ואיזה רגיסטר MIPS תמיד שווה 0?",
    notes: "רגיסטר $zero (גם $0) מחובר פיזית לאדמה — לא ניתן לשנות אותו",
  },
  {
    id: "clear",
    level: "beginner",
    levelOrder: 2,
    pseudoCode: "clear $t0",
    meaning: "אפס את הרגיסטר $t0 (הפוך אותו ל-0)",
    whyPseudo: "MIPS אין פקודת 'zero out register' — חייבים לחשב x + 0 = 0",
    correctExpansion: ["ADD $t0, $zero, $zero"],
    alternativeExpansions: [
      ["ADDI $t0, $zero, 0"],
      ["AND $t0, $zero, $zero"],
      ["XOR $t0, $t0, $t0"],
    ],
    explanation:
      "$zero + $zero = 0. כתיבה ל-$t0 שמה 0 בתוכו. " +
      "אלטרנטיבה: XOR $t0, $t0, $t0 — כי A XOR A = 0 תמיד.",
    steps: [
      "צריך לשים 0 ב-$t0",
      "$zero תמיד = 0",
      "ADD $t0, $zero, $zero → $t0 = 0 + 0 = 0",
    ],
    commonMistakes: [
      "CLEAR $t0 — לא פקודה אמיתית ב-ISA",
      "MOV $t0, 0 — לא קיים",
      "ADDI $t0, $t0, 0 — עובד רק אם $t0 כבר = 0!",
    ],
    requiredKeywords: ["add", "zero", "$zero", "$t0"],
    hint: "מה קורה כשמחברים $zero עם $zero?",
  },
  {
    id: "neg",
    level: "beginner",
    levelOrder: 3,
    pseudoCode: "neg $t0, $t1",
    meaning: "שמור ב-$t0 את הנגטיב של $t1 (כלומר: $t0 = -$t1)",
    whyPseudo: "MIPS אין פקודת 'negate' — משתמשים בחיסור מ-zero",
    correctExpansion: ["SUB $t0, $zero, $t1"],
    explanation:
      "0 - $t1 = -$t1. כיוון ש-$zero = 0 תמיד, הפקודה SUB $t0, $zero, $t1 מחשבת 0 - $t1 ומשימה את התוצאה ב-$t0.",
    steps: [
      "צריך: $t0 = -$t1",
      "מתמטיקה: -$t1 = 0 - $t1",
      "$zero תמיד = 0, אז: SUB $t0, $zero, $t1",
    ],
    commonMistakes: [
      "SUB $t0, $t1, $zero — זה $t1 - 0 = $t1, לא השלילה!",
      "NEG $t0, $t1 — לא קיים ב-ISA",
      "MUL $t0, $t1, -1 — לא ישיר ב-MIPS",
    ],
    requiredKeywords: ["sub", "zero", "$zero", "$t0", "$t1"],
    hint: "אם -X = 0 - X, ואנחנו יודעים ש-$zero = 0... SUB ___?",
    notes: "שים לב לסדר האופרנדים: SUB rd, rs, rt = rd ← rs - rt",
  },
  {
    id: "not",
    level: "beginner",
    levelOrder: 4,
    pseudoCode: "not $t0, $t1",
    meaning: "שמור ב-$t0 את ה-NOT הביטי של $t1 (היפוך כל הביטים)",
    whyPseudo: "MIPS אין NOR unary — אבל יש NOR binary: A NOR 0 = NOT A",
    correctExpansion: ["NOR $t0, $t1, $zero"],
    explanation:
      "פעולת NOR: A NOR B = NOT (A OR B). " +
      "כשנשתמש ב-B = $zero = 0: A NOR 0 = NOT (A OR 0) = NOT A. " +
      "לכן NOR $t0, $t1, $zero נותן NOT $t1.",
    steps: [
      "צריך NOT ביטי של $t1",
      "MIPS יש NOR: A NOR B = NOT(A OR B)",
      "שים B = $zero = 0: A NOR 0 = NOT(A OR 0) = NOT(A) = NOT A ✓",
      "כתוב: NOR $t0, $t1, $zero",
    ],
    commonMistakes: [
      "NOT $t0, $t1 — לא קיים ב-MIPS!",
      "XOR $t0, $t1, $zero — XOR עם 0 לא משנה כלום, לא NOT",
      "NOR $t0, $zero, $t1 — עובד (קומוטטיבי), אך שים לב לסדר הקריאה",
    ],
    requiredKeywords: ["nor", "$zero", "$t0", "$t1"],
    hint: "ב-MIPS יש NOR. מה קורה כש-NOR מקבל 0 כאחד האופרנדים? A NOR 0 = ?",
    notes: "זו הסיבה שה-ISA של MIPS כולל NOR! מאפשר NOT.",
  },
  {
    id: "li_small",
    level: "beginner",
    levelOrder: 5,
    pseudoCode: "li $t0, 42",
    meaning: "טען את הקבוע 42 לתוך $t0 (Load Immediate — ערך קטן, מתאים ל-16 ביט)",
    whyPseudo: "MIPS פקודת R-type לא תומכת בקבועים — משתמשים ב-ADDI עם $zero",
    correctExpansion: ["ADDI $t0, $zero, 42"],
    explanation:
      "ADDI $t0, $zero, 42 מחשב 0 + 42 = 42 ומשים ב-$t0. " +
      "עובד לכל ערך בין -32768 ל-+32767 (16 ביט עם סימן). " +
      "לערכים גדולים יותר נדרשים LUI + ORI (יילמד ברמה 2).",
    steps: [
      "li = Load Immediate, צריך לשים 42 ב-$t0",
      "אין פקודה ישירה עם קבוע ב-R-type",
      "ADDI = Add Immediate: rt ← rs + imm",
      "ADDI $t0, $zero, 42 → $t0 = 0 + 42 = 42 ✓",
    ],
    commonMistakes: [
      "LI $t0, 42 — הפסאודו עצמו, לא תרגום",
      "ADD $t0, $zero, 42 — ADD R-type לא מקבל immediate!",
      "ADDI $t0, $t0, 42 — תלוי בערך הנוכחי של $t0, לא תמיד נכון",
    ],
    requiredKeywords: ["addi", "$zero", "42", "$t0"],
    hint: "ADDI = Add Immediate. מה + 42 = 42?",
    sideEffects: "עובד רק לערכים ≤ 16 ביט (−32768 עד +32767)",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 2 — INTERMEDIATE
// ─────────────────────────────────────────────────────────────────────────────
const INTERMEDIATE_EXERCISES: PseudoExercise[] = [
  {
    id: "li_large",
    level: "intermediate",
    levelOrder: 1,
    pseudoCode: "li $t0, 0xDEAD0000",
    meaning: "טען קבוע של 32 ביט לתוך $t0 — הערך גדול מדי ל-16 ביט",
    whyPseudo: "MIPS immediate field הוא רק 16 ביט — לא ניתן לשים 32 ביט בפקודה אחת",
    correctExpansion: ["LUI $t0, 0xDEAD", "ORI $t0, $t0, 0x0000"],
    alternativeExpansions: [["LUI $t0, 0xDEAD"]],
    explanation:
      "LUI (Load Upper Immediate) טוען 16 ביטים עליונים לחצי העליון של הרגיסטר ומאפס את 16 הביטים התחתונים. " +
      "ORI $t0, $t0, low16 מוסיף את ה-16 ביטים התחתונים. " +
      "לדוגמה: 0xABCD1234 → LUI $t0, 0xABCD + ORI $t0, $t0, 0x1234.",
    steps: [
      "ערך 0xDEAD0000 = 32 ביט — לא נכנס ל-ADDI (16 ביט)",
      "פוצלים: upper 16 bits = 0xDEAD, lower 16 bits = 0x0000",
      "LUI $t0, 0xDEAD → $t0 = 0xDEAD0000 (מאפס lower 16)",
      "כיוון שהחצי התחתון 0x0000, לא נדרש ORI",
    ],
    commonMistakes: [
      "ADDI $t0, $zero, 0xDEAD0000 — overflow! 32 ביט לא נכנסים ב-16 ביט",
      "לשכוח ש-LUI מאפס את הביטים התחתונים",
      "להחליף ORI ב-ADDI — ADDI מבצע sign-extension, עלול לקלקל ביטים עליונים",
    ],
    requiredKeywords: ["lui", "0xdead", "$t0"],
    hint: "LUI = Load Upper Immediate. הוא טוען 16 ביטים לחצי העליון. לאחר מכן אפשר OR עם חצי תחתון.",
    notes: "תמיד להשתמש ב-ORI (ולא ADDI) לחצי התחתון, כי ADDI מבצע sign-extension שעלול לקלקל ביטים עליונים!",
  },
  {
    id: "la",
    level: "intermediate",
    levelOrder: 2,
    pseudoCode: "la $t0, myArray",
    meaning: "טען לתוך $t0 את הכתובת (address) של הסמל myArray",
    whyPseudo: "כתובות הן 32 ביט — לא ניתן לקודד בפקודה אחת",
    correctExpansion: ["LUI $t0, %hi(myArray)", "ORI $t0, $t0, %lo(myArray)"],
    explanation:
      "הכתובת של myArray היא 32 ביט. האסמבלר מחשב את הכתובת ומפצל אותה: " +
      "LUI טוען 16 ביטים עליונים, ORI מוסיף 16 ביטים תחתונים. " +
      "האסמבלר מחשב את ה-%hi ו-%lo בזמן assembly.",
    steps: [
      "la = Load Address, צריך כתובת של myArray",
      "כתובת = 32 ביט",
      "LUI $t0, upper16(myArray)",
      "ORI $t0, $t0, lower16(myArray)",
    ],
    commonMistakes: [
      "LW $t0, myArray — LW טוען ערך, לא כתובת",
      "ADDI $t0, $zero, myArray — לא עובד לכתובות 32 ביט",
    ],
    requiredKeywords: ["lui", "ori", "$t0"],
    hint: "la דומה מאוד ל-li עם ערך גדול — LUI ואז ORI",
  },
  {
    id: "beqz",
    level: "intermediate",
    levelOrder: 3,
    pseudoCode: "beqz $t0, LOOP",
    meaning: "קפוץ ל-LOOP אם $t0 שווה לאפס",
    whyPseudo: "MIPS BEQ דורש שני רגיסטרים — אך אפשר להשתמש ב-$zero",
    correctExpansion: ["BEQ $t0, $zero, LOOP"],
    explanation:
      "BEQ בודק אם שני רגיסטרים שווים. " +
      "$zero תמיד = 0, אז BEQ $t0, $zero, LOOP בודק אם $t0 == 0.",
    steps: [
      "beqz = Branch if Equal to Zero",
      "BEQ rs, rt, label — קופץ אם rs == rt",
      "$zero = 0 תמיד",
      "BEQ $t0, $zero, LOOP → קופץ אם $t0 == 0 ✓",
    ],
    commonMistakes: [
      "BEQZ $t0, LOOP — הפסאודו עצמו",
      "BEQ $t0, 0, LOOP — BEQ לא מקבל immediate",
      "BNE $t0, $zero, LOOP — זה קופץ אם t0 ≠ 0, הפוך!",
    ],
    requiredKeywords: ["beq", "$zero", "loop", "$t0"],
    hint: "BEQ בודק שוויון בין שני רגיסטרים. איזה רגיסטר תמיד = 0?",
  },
  {
    id: "bnez",
    level: "intermediate",
    levelOrder: 4,
    pseudoCode: "bnez $t0, LOOP",
    meaning: "קפוץ ל-LOOP אם $t0 אינו שווה לאפס",
    whyPseudo: "BNE דורש שני רגיסטרים — השתמש ב-$zero",
    correctExpansion: ["BNE $t0, $zero, LOOP"],
    explanation:
      "BNE קופץ אם rs ≠ rt. עם $zero: BNE $t0, $zero, LOOP קופץ אם $t0 ≠ 0.",
    steps: [
      "bnez = Branch if Not Equal to Zero",
      "BNE rs, rt, label — קופץ אם rs ≠ rt",
      "BNE $t0, $zero, LOOP → קופץ אם $t0 ≠ 0 ✓",
    ],
    commonMistakes: [
      "BEQ $t0, $zero, LOOP — הפוך! זה קופץ אם שווה לאפס",
      "BNE $t0, 0, LOOP — BNE לא מקבל immediate",
    ],
    requiredKeywords: ["bne", "$zero", "loop", "$t0"],
    hint: "כמו beqz אבל הפוך — BNE במקום BEQ",
  },
  {
    id: "bgt",
    level: "intermediate",
    levelOrder: 5,
    pseudoCode: "bgt $t0, $t1, LOOP",
    meaning: "קפוץ ל-LOOP אם $t0 > $t1 (Branch if Greater Than)",
    whyPseudo: "MIPS אין BGT — חייבים לבדוק עם SLT ואחר כך BNE",
    correctExpansion: ["SLT $at, $t1, $t0", "BNE $at, $zero, LOOP"],
    explanation:
      "BGT $t0, $t1 = קפוץ אם $t0 > $t1. " +
      "זה שקול ל: קפוץ אם $t1 < $t0. " +
      "SLT $at, $t1, $t0 מציב 1 ב-$at אם $t1 < $t0. " +
      "BNE $at, $zero, LOOP קופץ אם $at ≠ 0 (כלומר, אם התנאי מתקיים).",
    steps: [
      "$t0 > $t1 שקול ל-$t1 < $t0",
      "SLT $at, $t1, $t0 → $at = ($t1 < $t0) ? 1 : 0",
      "BNE $at, $zero, LOOP → קופץ אם $at = 1 (כלומר $t1 < $t0)",
      "שים לב: $at = $1 הוא רגיסטר שמור לאסמבלר",
    ],
    commonMistakes: [
      "SLT $at, $t0, $t1 + BNE — סדר הפוך! זה BLT לא BGT",
      "BGT $t0, $t1, LOOP — לא קיים ב-ISA",
      "לשכוח את BNE ולכתוב רק SLT",
    ],
    requiredKeywords: ["slt", "bne", "$at", "$zero", "loop"],
    hint: "BGT צריך שני שלבים: SLT כדי לבדוק מי גדול יותר, ואז BNE כדי לקפוץ",
    notes: "$at (assembler temporary = $1) שמור לאסמבלר — לא לגעת בו בקוד ידני!",
    sideEffects: "משנה את $at ($1) — רגיסטר שמור לאסמבלר",
  },
  {
    id: "blt",
    level: "intermediate",
    levelOrder: 6,
    pseudoCode: "blt $t0, $t1, LOOP",
    meaning: "קפוץ ל-LOOP אם $t0 < $t1 (Branch if Less Than)",
    whyPseudo: "MIPS אין BLT — חייבים SLT + BNE",
    correctExpansion: ["SLT $at, $t0, $t1", "BNE $at, $zero, LOOP"],
    explanation:
      "BLT $t0, $t1 = קפוץ אם $t0 < $t1. " +
      "SLT $at, $t0, $t1 → $at = 1 אם $t0 < $t1. " +
      "BNE $at, $zero, LOOP → קופץ אם $at = 1.",
    steps: [
      "$t0 < $t1 — זה ישיר עם SLT",
      "SLT $at, $t0, $t1 → $at = ($t0 < $t1) ? 1 : 0",
      "BNE $at, $zero, LOOP → קופץ אם $at ≠ 0",
    ],
    commonMistakes: [
      "SLT $at, $t1, $t0 — סדר הפוך! זה בודק $t1 < $t0 = BGT",
      "BEQ $at, $zero, LOOP — BEQ קופץ אם $at=0 (כלומר כשהתנאי לא מתקיים)",
    ],
    requiredKeywords: ["slt", "bne", "$at", "$t0", "$t1"],
    hint: "SLT rs, rt, rd → rd = 1 אם rs < rd. לאחר מכן BNE לבדוק אם 1",
    sideEffects: "משנה את $at ($1)",
  },
  {
    id: "bge",
    level: "intermediate",
    levelOrder: 7,
    pseudoCode: "bge $t0, $t1, LOOP",
    meaning: "קפוץ ל-LOOP אם $t0 ≥ $t1 (Branch if Greater or Equal)",
    whyPseudo: "MIPS אין BGE — נגנוב את הלוגיקה של BLT ונהפוך",
    correctExpansion: ["SLT $at, $t0, $t1", "BEQ $at, $zero, LOOP"],
    explanation:
      "BGE $t0, $t1 = קפוץ אם $t0 ≥ $t1 = קפוץ אם NOT ($t0 < $t1). " +
      "SLT $at, $t0, $t1 → $at = 1 אם $t0 < $t1. " +
      "BEQ $at, $zero, LOOP → קופץ כש-$at = 0 (כלומר כש-$t0 אינו קטן מ-$t1, כלומר $t0 ≥ $t1).",
    steps: [
      "$t0 ≥ $t1 = NOT ($t0 < $t1)",
      "SLT $at, $t0, $t1 → $at = 1 אם $t0 < $t1",
      "אנחנו רוצים לקפוץ כשהתנאי FALSE (כלומר $at = 0)",
      "BEQ $at, $zero, LOOP → קופץ כש-$at = 0 ✓",
    ],
    commonMistakes: [
      "BNE $at, $zero, LOOP — זה קופץ כש-$t0 < $t1, הפוך!",
      "SLT $at, $t1, $t0 + BEQ — זה BGT, לא BGE",
      "לבלבל BGE עם BGT — BGE כולל שוויון, BGT לא",
    ],
    requiredKeywords: ["slt", "beq", "$at", "$zero"],
    hint: "BGE = NOT BLT. בנה BLT ואז הפוך את הענף (BNE → BEQ)",
    sideEffects: "משנה את $at ($1)",
  },
  {
    id: "ble",
    level: "intermediate",
    levelOrder: 8,
    pseudoCode: "ble $t0, $t1, LOOP",
    meaning: "קפוץ ל-LOOP אם $t0 ≤ $t1 (Branch if Less or Equal)",
    whyPseudo: "MIPS אין BLE — נשתמש ב-SLT בסדר הפוך + BEQ",
    correctExpansion: ["SLT $at, $t1, $t0", "BEQ $at, $zero, LOOP"],
    explanation:
      "BLE $t0, $t1 = קפוץ אם $t0 ≤ $t1 = קפוץ אם NOT ($t1 < $t0). " +
      "SLT $at, $t1, $t0 → $at = 1 אם $t1 < $t0 (כלומר אם $t0 > $t1). " +
      "BEQ $at, $zero, LOOP → קופץ כש-$at = 0 (כלומר $t0 ≤ $t1).",
    steps: [
      "$t0 ≤ $t1 = NOT ($t0 > $t1) = NOT ($t1 < $t0)",
      "SLT $at, $t1, $t0 → $at = 1 אם $t1 < $t0 (= $t0 > $t1)",
      "קפוץ כש $at = 0 → BEQ $at, $zero, LOOP",
    ],
    commonMistakes: [
      "SLT $at, $t0, $t1 + BEQ — זה BGE, לא BLE",
      "BNE $at, $zero, LOOP — הפוך!",
    ],
    requiredKeywords: ["slt", "beq", "$at", "$zero"],
    hint: "BLE הוא NOT BGT. בנה BGT (SLT $at, $t1, $t0 + BNE) ואז הפוך ל-BEQ",
    sideEffects: "משנה את $at ($1)",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 3 — ADVANCED
// ─────────────────────────────────────────────────────────────────────────────
const ADVANCED_EXERCISES: PseudoExercise[] = [
  {
    id: "push",
    level: "advanced",
    levelOrder: 1,
    pseudoCode: "push $t0",
    meaning: "דחוף את $t0 למחסנית (Stack) — שמור את ערכו מעל מצביע המחסנית",
    whyPseudo: "אין פקודת push ב-ISA — דורש הקטנת $sp ואחר כך כתיבה לזיכרון",
    correctExpansion: ["ADDI $sp, $sp, -4", "SW $t0, 0($sp)"],
    explanation:
      "המחסנית ב-MIPS גדלה כלפי מטה (כתובות קטנות). " +
      "כדי לדחוף: קודם מקטינים את $sp ב-4 (גודל מילה), ואז שומרים את $t0 בכתובת $sp החדשה. " +
      "סדר חשוב: קודם ADDI ואח'כ SW — כי SW $t0, 0($sp) שומר בכתובת $sp הנוכחית.",
    steps: [
      "מחסנית MIPS גדלה לכתובות קטנות יותר",
      "הקטן $sp ב-4: ADDI $sp, $sp, -4",
      "שמור $t0 בכתובת החדשה: SW $t0, 0($sp)",
      "סדר: ADDI קודם, SW אחר כך!",
    ],
    commonMistakes: [
      "SW $t0, 0($sp) לפני ADDI — דריסת נתונים קיימים במחסנית!",
      "ADDI $sp, $sp, 4 — צריך -4 לא +4 (מחסנית גדלה כלפי מטה)",
      "LW במקום SW — LW קורא, SW כותב",
    ],
    requiredKeywords: ["addi", "sw", "$sp", "$t0", "-4", "0"],
    hint: "מחסנית גדלה כלפי מטה: קודם להקטין $sp ב-4, ואחר כך לשמור",
    notes: "$sp = Stack Pointer = $29, תמיד מצביע לראש המחסנית",
    sideEffects: "משנה $sp ב-4-",
  },
  {
    id: "pop",
    level: "advanced",
    levelOrder: 2,
    pseudoCode: "pop $t0",
    meaning: "שלוף את הערך מראש המחסנית לתוך $t0",
    whyPseudo: "אין פקודת pop ב-ISA — דורש קריאה מהזיכרון ואז הגדלת $sp",
    correctExpansion: ["LW $t0, 0($sp)", "ADDI $sp, $sp, 4"],
    explanation:
      "כדי לשלוף ממחסנית: קודם קוראים את הערך בכתובת $sp, ואחר כך מגדילים $sp ב-4. " +
      "סדר הפוך מ-push: קודם LW, אחר כך ADDI +4.",
    steps: [
      "קרא מה שבראש המחסנית: LW $t0, 0($sp)",
      "הגדל $sp ב-4 (שחרר את מקום המחסנית): ADDI $sp, $sp, 4",
      "סדר הפוך מ-push!",
    ],
    commonMistakes: [
      "ADDI $sp, $sp, 4 לפני LW — $sp כבר הצביע לנתון הבא, נקרא נתון לא נכון",
      "ADDI $sp, $sp, -4 — כיוון הפוך! pop מגדיל $sp",
      "SW במקום LW — SW כותב, LW קורא",
    ],
    requiredKeywords: ["lw", "addi", "$sp", "$t0", "4", "0"],
    hint: "pop הוא ההפך מ-push: קודם LW לקרוא, אחר כך ADDI +4 לשחרר",
    sideEffects: "משנה $sp ב-+4",
  },
  {
    id: "mul",
    level: "advanced",
    levelOrder: 3,
    pseudoCode: "mul $t0, $t1, $t2",
    meaning: "כפול $t1 ב-$t2 ושמור תוצאה (32 ביט תחתונים) ב-$t0",
    whyPseudo: "פקודת MULT ב-MIPS כותבת לרגיסטרים מיוחדים HI/LO — לא ישירות לרגיסטר",
    correctExpansion: ["MULT $t1, $t2", "MFLO $t0"],
    explanation:
      "MULT $t1, $t2 מבצע כפל 32×32 ביט ושומר תוצאה של 64 ביט ב-HI:LO (שני רגיסטרים מיוחדים). " +
      "MFLO = Move From LO — מעתיק את 32 הביטים התחתונים לרגיסטר רגיל. " +
      "אם רוצים 32 ביטים עליונים (overflow): MFHI.",
    steps: [
      "MULT rs, rt — מכפיל ושומר 64-bit ב-HI:LO",
      "MFLO rd — מעתיק LO (32 ביטים תחתונים) ל-rd",
      "MFHI rd — מעתיק HI (32 ביטים עליונים) ל-rd",
    ],
    commonMistakes: [
      "MUL $t0, $t1, $t2 — הפסאודו עצמו",
      "MULT $t0, $t1, $t2 — MULT לוקח רק שני אופרנדים!",
      "לשכוח MFLO — בלי MFLO התוצאה נשארת ב-LO ואי אפשר לגשת אליה",
    ],
    requiredKeywords: ["mult", "mflo", "$t1", "$t2", "$t0"],
    hint: "MULT שומר ב-HI:LO. צריך להוציא את התוצאה עם MFLO",
    notes: "HI:LO הם רגיסטרים מיוחדים — לא ניתן לגשת אליהם ישירות",
    sideEffects: "משנה רגיסטרים מיוחדים HI ו-LO",
  },
  {
    id: "div_pseudo",
    level: "advanced",
    levelOrder: 4,
    pseudoCode: "div $t0, $t1, $t2",
    meaning: "חלק $t1 ב-$t2 ושמור מנה (Quotient) ב-$t0",
    whyPseudo: "כמו MULT — תוצאת DIV נשמרת ב-HI:LO",
    correctExpansion: ["DIV $t1, $t2", "MFLO $t0"],
    explanation:
      "DIV $t1, $t2 מחלק ושומר: מנה ב-LO, שארית ב-HI. " +
      "MFLO $t0 מוציא את המנה. " +
      "כדי לקבל שארית: MFHI $t0.",
    steps: [
      "DIV rs, rt — LO = rs / rt (מנה), HI = rs % rt (שארית)",
      "MFLO $t0 — מוציא מנה",
      "MFHI $t0 — מוציא שארית",
    ],
    commonMistakes: [
      "DIV $t0, $t1, $t2 — DIV לוקח שני אופרנדים בלבד",
      "MFHI במקום MFLO — MFHI מוציא שארית, לא מנה",
      "לשכוח ש-DIV עלול לגרום לחריגה (division by zero)",
    ],
    requiredKeywords: ["div", "mflo", "$t1", "$t2", "$t0"],
    hint: "DIV שומר מנה ב-LO, שארית ב-HI. אחר כך MFLO לקבלת המנה",
    sideEffects: "משנה HI (שארית) ו-LO (מנה)",
  },
  {
    id: "rem",
    level: "advanced",
    levelOrder: 5,
    pseudoCode: "rem $t0, $t1, $t2",
    meaning: "שמור ב-$t0 את השארית של $t1 מחולק ב-$t2",
    whyPseudo: "DIV שומר שארית ב-HI — צריך MFHI להוציא אותה",
    correctExpansion: ["DIV $t1, $t2", "MFHI $t0"],
    explanation:
      "rem = remainder = שארית. " +
      "DIV שומר שארית ב-HI (לא LO!). " +
      "MFHI $t0 מוציא את השארית.",
    steps: [
      "DIV $t1, $t2 — מחלק ושומר מנה ב-LO, שארית ב-HI",
      "רוצים שארית → MFHI $t0",
    ],
    commonMistakes: [
      "MFLO במקום MFHI — MFLO מוציא מנה, לא שארית",
      "לבלבל בין HI (שארית) ו-LO (מנה)",
    ],
    requiredKeywords: ["div", "mfhi", "$t1", "$t2", "$t0"],
    hint: "בדיוק כמו div אבל עם MFHI (High = שארית) במקום MFLO (Low = מנה)",
    sideEffects: "משנה HI ו-LO",
  },
  {
    id: "swap",
    level: "advanced",
    levelOrder: 6,
    pseudoCode: "swap $t0, $t1",
    meaning: "החלף את הערכים של $t0 ו-$t1 (ללא רגיסטר עזר נוסף)",
    whyPseudo: "MIPS אין פקודת החלפה — אבל אפשר עם XOR trick",
    correctExpansion: [
      "XOR $t0, $t0, $t1",
      "XOR $t1, $t1, $t0",
      "XOR $t0, $t0, $t1",
    ],
    alternativeExpansions: [
      ["ADD $t2, $t0, $zero", "ADD $t0, $t1, $zero", "ADD $t1, $t2, $zero"],
    ],
    explanation:
      "XOR swap trick — ללא רגיסטר עזר: " +
      "שלב 1: a = a XOR b. שלב 2: b = b XOR a (= b XOR (a XOR b) = a). שלב 3: a = a XOR b (= (a XOR b) XOR a = b). " +
      "אלטרנטיבה פשוטה: להשתמש ברגיסטר זמני $t2.",
    steps: [
      "XOR $t0, $t0, $t1  → $t0 = A XOR B",
      "XOR $t1, $t1, $t0  → $t1 = B XOR (A XOR B) = A",
      "XOR $t0, $t0, $t1  → $t0 = (A XOR B) XOR A = B",
      "תוצאה: $t0 = B_original, $t1 = A_original ✓",
    ],
    commonMistakes: [
      "שימוש ב-ADD במקום XOR לא עובד ב-XOR trick",
      "שגיאה בסדר השלבים — שלושת ה-XOR חייבים להיות בסדר הנכון",
    ],
    requiredKeywords: ["xor", "$t0", "$t1"],
    hint: "XOR trick: a^=b; b^=a; a^=b; — שלושה XOR ברצף",
    notes: "XOR swap עובד רק כש-$t0 ≠ $t1 (כתובת/רגיסטר שונה). זהה → אפס",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LEVEL 4 — MASTER
// ─────────────────────────────────────────────────────────────────────────────
const MASTER_EXERCISES: PseudoExercise[] = [
  {
    id: "abs",
    level: "master",
    levelOrder: 1,
    pseudoCode: "abs $t0, $t1",
    meaning: "שמור ב-$t0 את הערך המוחלט של $t1 (|$t1|)",
    whyPseudo: "MIPS אין abs — צריך בדיקה מותנית: אם שלילי, להפוך סימן",
    correctExpansion: [
      "ADD $t0, $t1, $zero",
      "SLT $at, $t1, $zero",
      "BEQ $at, $zero, done",
      "SUB $t0, $zero, $t1",
      "done:",
    ],
    alternativeExpansions: [
      [
        "SLT $at, $t1, $zero",
        "BEQ $at, $zero, abs_done",
        "SUB $t0, $zero, $t1",
        "J abs_end",
        "abs_done: ADD $t0, $t1, $zero",
        "abs_end:",
      ],
    ],
    explanation:
      "ערך מוחלט: אם $t1 ≥ 0 → $t0 = $t1, אם $t1 < 0 → $t0 = -$t1. " +
      "קודם מעתיקים $t1 ל-$t0 (ברירת מחדל). " +
      "SLT $at, $t1, $zero בודק אם $t1 < 0. " +
      "אם $at = 0 (כלומר $t1 ≥ 0) → BEQ קופץ ל-done, $t0 כבר נכון. " +
      "אם $at = 1 (כלומר $t1 < 0) → SUB $t0, $zero, $t1 = -$t1.",
    steps: [
      "העתק $t1 ל-$t0 (ברירת מחדל: חיובי)",
      "SLT $at, $t1, $zero — בדוק אם $t1 < 0",
      "BEQ $at, $zero, done — אם לא שלילי, סיים",
      "SUB $t0, $zero, $t1 — אם שלילי, הפוך סימן",
      "done: התוצאה ב-$t0",
    ],
    commonMistakes: [
      "לשכוח את ה-label done",
      "SUB $t0, $t1, $zero — זה $t1 - 0 = $t1, לא הנגטיב",
      "BNE במקום BEQ — הפוך!",
    ],
    requiredKeywords: ["slt", "beq", "sub", "$zero", "$at"],
    hint: "שלושה שלבים: העתקה, בדיקה (SLT), ואם שלילי — הפיכת סימן (SUB)",
    sideEffects: "משנה $at",
  },
  {
    id: "max",
    level: "master",
    levelOrder: 2,
    pseudoCode: "max $t0, $t1, $t2",
    meaning: "שמור ב-$t0 את המקסימום של $t1 ו-$t2",
    whyPseudo: "MIPS אין max — דורש השוואה + קפיצה מותנית",
    correctExpansion: [
      "ADD $t0, $t1, $zero",
      "SLT $at, $t1, $t2",
      "BEQ $at, $zero, max_done",
      "ADD $t0, $t2, $zero",
      "max_done:",
    ],
    explanation:
      "ברירת מחדל: $t0 = $t1. " +
      "SLT $at, $t1, $t2 בודק אם $t1 < $t2. " +
      "אם $at = 0 ($t1 ≥ $t2) → $t0 = $t1 כבר, קפוץ ל-max_done. " +
      "אם $at = 1 ($t1 < $t2) → $t0 = $t2.",
    steps: [
      "ברירת מחדל: ADD $t0, $t1, $zero (נניח t1 גדול)",
      "SLT $at, $t1, $t2 — בדוק אם t1 < t2",
      "BEQ $at, $zero, max_done — אם t1 ≥ t2, סיים",
      "ADD $t0, $t2, $zero — t2 גדול יותר, עדכן",
      "max_done:",
    ],
    commonMistakes: [
      "BNE במקום BEQ — הפוך!",
      "לשכוח את ה-label",
      "SLT $at, $t2, $t1 — סדר הפוך בודק MIN",
    ],
    requiredKeywords: ["slt", "beq", "add", "$zero"],
    hint: "ברירת מחדל = $t1, ואז בדוק אם $t2 גדול יותר",
    sideEffects: "משנה $at",
  },
  {
    id: "min",
    level: "master",
    levelOrder: 3,
    pseudoCode: "min $t0, $t1, $t2",
    meaning: "שמור ב-$t0 את המינימום של $t1 ו-$t2",
    whyPseudo: "MIPS אין min — כמו max אבל הפוך",
    correctExpansion: [
      "ADD $t0, $t1, $zero",
      "SLT $at, $t2, $t1",
      "BEQ $at, $zero, min_done",
      "ADD $t0, $t2, $zero",
      "min_done:",
    ],
    explanation:
      "ברירת מחדל: $t0 = $t1. " +
      "SLT $at, $t2, $t1 בודק אם $t2 < $t1 (כלומר $t2 הוא המינימום). " +
      "אם $at = 1 → $t2 קטן יותר → עדכן $t0 = $t2.",
    steps: [
      "ברירת מחדל: ADD $t0, $t1, $zero",
      "SLT $at, $t2, $t1 — בדוק אם $t2 < $t1",
      "BEQ $at, $zero, min_done — אם לא, $t1 הוא המינימום",
      "ADD $t0, $t2, $zero — $t2 קטן יותר, עדכן",
      "min_done:",
    ],
    commonMistakes: [
      "SLT $at, $t1, $t2 — זה max, לא min",
      "לבלבל בין max ו-min",
    ],
    requiredKeywords: ["slt", "beq", "add", "$zero"],
    hint: "כמו max אבל הפוך את הסדר ב-SLT",
    sideEffects: "משנה $at",
  },
  {
    id: "for_loop",
    level: "master",
    levelOrder: 4,
    pseudoCode: `# לולאת for: for(i=0; i<10; i++)\n# גוף הלולאה: ADDI $t1, $t1, 1`,
    meaning: "לולאת for שרצה 10 פעמים עם מונה $t0",
    whyPseudo: "מבנה לולאה שלם מתורגם לאתחול + תנאי + קפיצה",
    correctExpansion: [
      "ADDI $t0, $zero, 0",
      "ADDI $t3, $zero, 10",
      "loop:",
      "BEQ $t0, $t3, done",
      "ADDI $t1, $t1, 1",
      "ADDI $t0, $t0, 1",
      "J loop",
      "done:",
    ],
    explanation:
      "לולאת for: אתחול ($t0=0), בדיקת תנאי (BEQ כשמגיעים ל-10), גוף הלולאה, הגדלת מונה (ADDI +1), קפיצה חזרה (J). " +
      "BEQ בתחילת הלולאה בודק תנאי יציאה — אם $t0 = 10, קופץ ל-done.",
    steps: [
      "ADDI $t0, $zero, 0 — אתחול i=0",
      "ADDI $t3, $zero, 10 — סף יציאה",
      "loop: BEQ $t0, $t3, done — בדוק i==10",
      "ADDI $t1, $t1, 1 — גוף הלולאה",
      "ADDI $t0, $t0, 1 — i++",
      "J loop — חזור לתחילת הלולאה",
      "done:",
    ],
    commonMistakes: [
      "BNE במקום BEQ — לא יוצאים מהלולאה",
      "לשכוח את J loop בסוף",
      "לשים J לפני ADDI i++ — המונה לא מתעדכן",
    ],
    requiredKeywords: ["addi", "beq", "done", "loop", "j loop", "$zero"],
    hint: "אתחול → label → בדיקת יציאה → גוף → הגדלת מונה → J חזרה → label סיום",
    sideEffects: "משנה $t0 (מונה), $t1 (גוף הלולאה)",
  },
  {
    id: "function_call",
    level: "master",
    levelOrder: 5,
    pseudoCode: `# קריאה לפונקציה myFunc ממיקום הנוכחי\n# הפונקציה מקבלת $a0 ומחזירה ב-$v0`,
    meaning: "קריאה לפונקציה עם שמירת כתובת חזרה ב-$ra",
    whyPseudo: "קריאה ל-function מצריכה שמירת $ra ו-JAL",
    correctExpansion: [
      "JAL myFunc",
      "# --- גוף הפונקציה myFunc ---",
      "myFunc:",
      "ADDI $sp, $sp, -4",
      "SW $ra, 0($sp)",
      "# ... גוף הפונקציה ...",
      "LW $ra, 0($sp)",
      "ADDI $sp, $sp, 4",
      "JR $ra",
    ],
    explanation:
      "JAL (Jump And Link) קופץ לפונקציה ושומר כתובת החזרה (PC+4) ב-$ra. " +
      "תוך הפונקציה, שומרים $ra במחסנית (כי קריאה נוספת תדרוס $ra). " +
      "JR $ra (Jump Register) קופץ חזרה לכתובת ב-$ra.",
    steps: [
      "JAL myFunc — קופץ ל-myFunc, שומר PC+4 ב-$ra",
      "myFunc: ADDI $sp, $sp, -4 + SW $ra, 0($sp) — שמור $ra",
      "... גוף הפונקציה ...",
      "LW $ra, 0($sp) + ADDI $sp, $sp, 4 — שחזר $ra",
      "JR $ra — חזור לקורא",
    ],
    commonMistakes: [
      "J myFunc במקום JAL — J לא שומר כתובת חזרה!",
      "לשכוח לשמור $ra — קריאות nested מדרסות את $ra",
      "JR $t0 במקום JR $ra — $ra הוא שמור כתובת החזרה",
      "לשכוח לשחזר $ra לפני JR",
    ],
    requiredKeywords: ["jal", "jr", "$ra", "sw", "lw", "$sp"],
    hint: "JAL = Jump And Link (שומר PC+4 ב-$ra). JR $ra = חזור. שמור $ra במחסנית לפני קריאות nested",
    notes: "$ra = $31 = Return Address Register",
    sideEffects: "משנה $ra, $sp",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// EXPORT — combined exercises by level
// ─────────────────────────────────────────────────────────────────────────────
export const ALL_EXERCISES: PseudoExercise[] = [
  ...BEGINNER_EXERCISES,
  ...INTERMEDIATE_EXERCISES,
  ...ADVANCED_EXERCISES,
  ...MASTER_EXERCISES,
];

export const EXERCISES_BY_LEVEL: Record<DifficultyLevel, PseudoExercise[]> = {
  beginner: BEGINNER_EXERCISES,
  intermediate: INTERMEDIATE_EXERCISES,
  advanced: ADVANCED_EXERCISES,
  master: MASTER_EXERCISES,
};

// ─────────────────────────────────────────────────────────────────────────────
// SMART LOCAL ANSWER CHECKER
// ─────────────────────────────────────────────────────────────────────────────

export interface GradeResult {
  score: number; // 0-100
  passed: boolean;
  feedback: string;
  lineErrors: { line: number; issue: string }[];
  missingKeywords: string[];
  hint?: string;
}

/** Normalize a single assembly line for comparison */
function normalizeLine(line: string): string {
  return line
    .trim()
    .toLowerCase()
    .replace(/\s*,\s*/g, ",")
    .replace(/\s+/g, " ")
    .replace(/#.*$/, "") // strip comments
    .trim();
}

/** Check if user answer is semantically equivalent to expected */
export function gradeAnswer(
  exercise: PseudoExercise,
  userInput: string
): GradeResult {
  const userLines = userInput
    .split("\n")
    .map((l) => normalizeLine(l))
    .filter((l) => l.length > 0 && !l.startsWith("#") && !l.endsWith(":"));

  const correctLines = exercise.correctExpansion
    .map((l) => normalizeLine(l))
    .filter((l) => l.length > 0 && !l.startsWith("#") && !l.endsWith(":"));

  // Check alternative expansions too
  const allCorrectExpansions = [
    exercise.correctExpansion,
    ...(exercise.alternativeExpansions || []),
  ].map((exp) =>
    exp
      .map((l) => normalizeLine(l))
      .filter((l) => l.length > 0 && !l.startsWith("#") && !l.endsWith(":"))
  );

  // Perfect match check
  for (const expansion of allCorrectExpansions) {
    if (
      userLines.length === expansion.length &&
      userLines.every((l, i) => l === expansion[i])
    ) {
      return {
        score: 100,
        passed: true,
        feedback: "✅ מושלם! תרגום מדויק לחלוטין.",
        lineErrors: [],
        missingKeywords: [],
      };
    }
  }

  // Keyword-based grading
  const userInputLower = userInput.toLowerCase();
  const missingKeywords = exercise.requiredKeywords.filter(
    (kw) => !userInputLower.includes(kw.toLowerCase())
  );

  const keywordScore = Math.round(
    ((exercise.requiredKeywords.length - missingKeywords.length) /
      Math.max(exercise.requiredKeywords.length, 1)) *
      70
  );

  // Line-level error detection
  const lineErrors: { line: number; issue: string }[] = [];

  userLines.forEach((userLine, idx) => {
    const expectedLine = correctLines[idx];
    if (!expectedLine) {
      lineErrors.push({ line: idx + 1, issue: "שורה נוספת שאינה נדרשת" });
      return;
    }
    if (userLine !== expectedLine) {
      // Check common mistake patterns
      for (const mistake of exercise.commonMistakes) {
        const mistakeNorm = normalizeLine(mistake.split("—")[0]);
        if (userLine.includes(mistakeNorm.split(" ")[0])) {
          lineErrors.push({
            line: idx + 1,
            issue: `שגיאה נפוצה: ${mistake}`,
          });
          return;
        }
      }
      lineErrors.push({
        line: idx + 1,
        issue: `שורה ${idx + 1} לא תואמת. ציפינו: \`${correctLines[idx]}\``,
      });
    }
  });

  // Missing lines
  if (userLines.length < correctLines.length) {
    for (let i = userLines.length; i < correctLines.length; i++) {
      lineErrors.push({ line: i + 1, issue: `שורה ${i + 1} חסרה` });
    }
  }

  const lineScore = Math.max(
    0,
    30 -
      lineErrors.length * 10
  );

  const totalScore = Math.min(95, keywordScore + lineScore);
  const passed = totalScore >= 70 && lineErrors.length === 0;

  let feedback = "";
  if (passed) {
    feedback = `✅ **כמעט מושלם!** ציון: ${totalScore}/100\n\nהתשובה שלך מכילה את הרכיבים הנכונים.`;
  } else if (totalScore >= 50) {
    feedback = `🟡 **תשובה חלקית.** ציון: ${totalScore}/100\n\nיש בסיס טוב אבל חסרים פרטים.`;
  } else {
    feedback = `🔴 **צריך עוד תרגול.** ציון: ${totalScore}/100\n\nעיין בהסבר ונסה שוב.`;
  }

  return { score: totalScore, passed, feedback, lineErrors, missingKeywords };
}

/** Get XP label based on score */
export function getXpEarned(exercise: PseudoExercise, score: number): number {
  const level = LEVELS.find((l) => l.id === exercise.level)!;
  return Math.round((score / 100) * level.xpPerExercise);
}
