// Comprehensive Computer Architecture Knowledge Engine
import { TopicId, TOPICS } from "./tutor";

interface TopicContent {
  intuition: string;
  engineering: string;
  animation: string;
  table: string;
  diagram: string;
  signals: string;
  questions: { q: string; level: string; answer: string }[];
  connections: string[];
}

function makeContent(
  intuition: string,
  engineering: string,
  animation: string,
  table: string,
  diagram: string,
  signals: string,
  questions: { q: string; level: string; answer: string }[],
  connections: string[]
): TopicContent {
  return { intuition, engineering, animation, table, diagram, signals, questions, connections };
}

const ISA_CONTENT = makeContent(
  "🎯 **ISA - החוזה בין התוכנה לחומרה**\n\nדמיין שאתה מזמין אוכל במסעדה. אינך צריך לדעת כיצד המטבח פועל פיזית - אתה רק צריך לדעת מה יש בתפריט ואיך להזמין. התפריט הוא 'החוזה' בינך לבין המטבח.\n\nISA (Instruction Set Architecture) הוא בדיוק זה - התפריט של המעבד. הוא מגדיר למתכנת:\n- אילו פקודות המעבד מבין (ADD, SUB, LW, SW, BEQ...)\n- אילו רגיסטרים זמינים ($t0-$t9, $s0-$s7, $zero, $ra...)\n- כיצד ניגשים לזיכרון (כתובות בתים, יישור מילים...)\n- אילו סוגי נתונים נתמכים (שלמים של 32 ביט, נקודה צפה...)\n\nהיופי ב-ISA הוא ההפשטה: חומרות שונות ממיצרנים שונים יכולות לממש את אותו ה-ISA! מעבד MIPS של חברות שונות יכול להריץ את אותה תוכנית בדיוק, גם אם המעגלים הפנימיים שלהם שונים לחלוטין.\n\nחשוב על זה כמו חיבור USB - כל מכשיר USB עובד עם כל יציאה, ללא קשר ליצרן. ISA הוא 'תקן ה-USB' של המעבדים.",

  "🔧 **פרטים הנדסיים - ISA**\n\nה-ISA מגדיר:\n\n1. **מבנה הפקודה (Instruction Format)**: כיצד מסודרים הביטים בפקודה\n   - R-type: [opcode(6)][rs(5)][rt(5)][rd(5)][shamt(5)][funct(6)]\n   - I-type: [opcode(6)][rs(5)][rt(5)][immediate(16)]\n   - J-type: [opcode(6)][address(26)]\n\n2. **רגיסטרים (Registers)**: 32 רגיסטרים לשימוש כללי ($0-$31)\n   - $zero: תמיד 0 (חומרה)\n   - $at: זמני לאסמבלר\n   - $v0-$v1: ערכי החזרה\n   - $a0-$a3: ארגומנטים לקריאה\n   - $t0-$t9: זמניים\n   - $s0-$s7: שמורים\n   - $gp, $sp, $fp, $ra: רגיסטרים מיוחדים\n\n3. **מודל הזיכרון**: גישת בתים, מילה (Word) = 4 בתים\n\n4. **קטגוריות פקודות**:\n   - אריתמטיקה: ADD, SUB, AND, OR, SLT\n   - זיכרון: LW, SW, LB, SB\n   - בקרה: BEQ, BNE, J, JAL, JR\n   - מיידיים: ADDI, ANDI, ORI, SLTI\n\nה-ISA הוא הגבול המפריד בין מה שהקומפיילר צריך לדעת לבין חופש העיצוב של מהנדס החומרה.",

  "🎬 **ISA בפעולה**\n\nשלב 1: המתכנת כותב ← ADD $t0, $t1, $t2\nשלב 2: האסמבלר מתרגם ← 012A4020 (שפת מכונה)\nשלב 3: המעבד מביא (Fetch) → 32 ביטים מזיכרון ההוראות (Instruction Memory)\nשלב 4: יחידת הבקרה מפענחת (Decode) → funct=32, opcode=0 → ADD\nשלב 5: קובץ הרישומים (Register File) נקרא → $t1 ו-$t2\nשלב 6: ה-ALU מפתר → $t1 + $t2\nשלב 7: התוצאה נכתבת לקובץ הרישומים → $t0\n\nכל אחד מהשלבים הללו מוגדר היטב בחוזה ה-ISA!",

  "| רכיב | הגדרת ISA | חופש מימוש חומרתי |\n|---|---|---|\n| פקודות | ADD, SUB, LW, SW... | כיצד לבנות את ה-ALU |\n| רגיסטרים | 32 רישומים של 32 ביט | תכנון קובץ הרישומים |\n| זיכרון | גישת בתים (Byte-addressable) | היררכיית זיכרון מטמון (Cache) |\n| מבנה | טיפוסים R, I, J | תכנון יחידת הפענוח |\n| מיעון | בסיס + היסט (Base+displacement) | חישוב כתובת ב-ALU |",

  "┌─────────────────────────────────────────┐\n│              גבול ה-ISA                 │\n│    (מה שמתכנת רואה ומכיר)               │\n├─────────────────────────────────────────┤\n│  פקודות (Instructions) │ רישומים │ זיכרון│\n├─────────────────────────────────────────┤\n│             מימוש חומרתי                │\n│    (כיצד המהנדס מעצב את השבב)           │\n│  נתיב נתונים (Datapath) │ יחידת בקרה    │\n└─────────────────────────────────────────┘",

  "מיפוי אותות בקרה לפי ISA:\n\nADD: RegDst=1, ALUSrc=0, MemToReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10\nSUB: RegDst=1, ALUSrc=0, MemToReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10\nLW:  RegDst=0, ALUSrc=1, MemToReg=1, RegWrite=1, MemRead=1, MemWrite=0, Branch=0, ALUOp=00\nSW:  RegDst=X, ALUSrc=1, MemToReg=X, RegWrite=0, MemRead=0, MemWrite=1, Branch=0, ALUOp=00\nBEQ: RegDst=X, ALUSrc=0, MemToReg=X, RegWrite=0, MemRead=0, MemWrite=0, Branch=1, ALUOp=01",

  [
    { q: "מה ההבדל בין ISA למיקרו-ארכיטקטורה?", level: "Easy", answer: "ISA הוא החוזה/ממשק (אילו פקודות קיימות), מיקרו-ארכיטקטורה היא המימוש בפועל (צינור עיבוד, מטמון וכו')." },
    { q: "מדוע ניתן לממש את אותו ה-ISA בחומרות שונות?", level: "Medium", answer: "ISA מגדיר רק את ההתנהגות החיצונית ולא את המעגל החשמלי הפנימי." },
    { q: "מדוע $zero תמיד קבוע ל-0 במעבד MIPS? מה קורה אם מנסים לכתוב אליו?", level: "Hard", answer: "הוא מחובר פיזית לאדמה. כתיבות אליו נזרקות. זה מפשט פקודות רבות כמו MOVE (ממומש כ-ADD עם zero)." },
    { q: "אם ב-MIPS אין פקודת NOT, כיצד ניתן לבצע שלילה בינארית של רישום?", level: "Exam", answer: "מבצעים NOR $t0, $t1, $zero (מכיוון ש-A NOR 0 = NOT A). זו הסיבה שפקודת NOR נכללת ב-ISA." }
  ],
  ["ISA → Assembly → Machine Language", "ISA → Control Unit → Control Signals", "ISA → Datapath → Single/Multi Cycle CPU"]
);

const PIPELINE_CONTENT = makeContent(
  "🎯 **צינור עיבוד (Pipeline) - פס הייצור**\n\nדמיין מפעל לייצור מכוניות. במקום שפועל אחד יבנה מכונית שלמה מתחילה ועד סופה (לוקח 5 ימים), יש 5 תחנות עבודה:\n- תחנה 1: שלדה\n- תחנה 2: מנוע\n- תחנה 3: צבע\n- תחנה 4: פנים הרכב\n- תחנה 5: בקרת איכות\n\nכעת כל התחנות עובדות במקביל! מכונית חדשה מתחילה בכל יום במקום בכל 5 ימים. לאחר שפס הייצור מתמלא (5 ימים), מכונית שלמה יוצאת בכל יום.\n\nזה בדיוק מה שצינור עיבוד של מעבד עושה:\n- שלב 1: IF (Instruction Fetch) - הבאת ההוראה מהזיכרון\n- שלב 2: ID (Instruction Decode) - פענוח ההוראה וקריאת רישומים\n- שלב 3: EX (Execute) - ביצוע החישוב ב-ALU\n- שלב 4: MEM (Memory Access) - גישה לזיכרון הנתונים במידת הצורך\n- שלב 5: WB (Write Back) - כתיבת התוצאה חזרה לרישום\n\nללא Pipeline: ביצוע הוראה אחת לוקח 5 מחזורי שעון.\nעם Pipeline: לאחר מילוי הצינור, הוראה אחת מסתיימת בכל מחזור שעון!\n\nהבעיה? לעיתים פקודה צריכה מידע שפקודה קודמת עדיין לא סיימה לחשב. זוהי תקלה (HAZARD)!",

  "🔧 **הנדסת ה-Pipeline**\n\n5 שלבי צינור העיבוד ב-MIPS:\n\n1. **IF (Instruction Fetch)**: הבאת פקודה מזיכרון ההוראות לפי ה-PC, ועדכון ה-PC = PC + 4. שמירה באוגר IF/ID.\n\n2. **ID (Instruction Decode)**: פענוח הפקודה, קריאת רישומים (rs, rt) מקובץ הרישומים, הרחבת סימן של הערך המיידי, ושמירה באוגר ID/EX.\n\n3. **EX (Execute)**: ביצוע פעולת ה-ALU. R-type: חישוב על rs ו-rt. I-type: חישוב על rs והערך המיידי. LW/SW: חישוב כתובת הזיכרון. BEQ: חיסור לבדיקת שוויון. שמירה באוגר EX/MEM.\n\n4. **MEM (Memory Access)**: גישה לזיכרון הנתונים. קריאה עבור LW או כתיבה עבור SW. שמירה באוגר MEM/WB.\n\n5. **WB (Write Back)**: כתיבת התוצאה חזרה לקובץ הרישומים (ALU Result או הנתון שנטען מהזיכרון).\n\nאוגרי הצינור (IF/ID, ID/EX, EX/MEM, MEM/WB) מעבירים את המידע ואותות הבקרה בין השלבים השונים.",

  "🎬 **הצינור בפעולה - 4 הוראות**\n\n🟥 ADD  🟩 SUB  🟦 LW  🟨 SW\n\nמחזור 1: 🟥IF\nמחזור 2: 🟥ID  🟩IF\nמחזור 3: 🟥EX  🟩ID  🟦IF\nמחזור 4: 🟥MEM 🟩EX  🟦ID  🟨IF\nמחזור 5: 🟥WB  🟩MEM 🟦EX  🟨ID\nמחזור 6:       🟩WB  🟦MEM 🟨EX\nמחזור 7:             🟦WB  🟨MEM\nמחזור 8:                   🟨WB\n\nסך הכל: 8 מחזורי שעון ל-4 הוראות (CPI = 1.25)\nללא פייפליין: 20 מחזורי שעון (5 × 4)\nשיפור ביצועים: 20/8 = 2.5×",

  "| מחזור | 🟥 ADD | 🟩 SUB | 🟦 LW | 🟨 SW |\n|---|---|---|---|---|\n| 1 | IF | | | |\n| 2 | ID | IF | | |\n| 3 | EX | ID | IF | |\n| 4 | MEM | EX | ID | IF |\n| 5 | WB | MEM | EX | ID |\n| 6 | | WB | MEM | EX |\n| 7 | | | WB | MEM |\n| 8 | | | | WB |",

  "    ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐\n    │ IF  │→│ ID  │→│ EX  │→│ MEM │→│ WB  │\n    └──┬──┘  └──┬──┘  └──┬──┘  └──┬──┘  └──┬──┘\n       │        │        │        │        │\n  InstMem   RegFile    ALU    DataMem   RegFile\n  PC+4     CtrlUnit   MUXes   MemR/W    MUX\n           SignExt\n\n  אוגרי צינור (Pipeline Registers):\n  IF/ID ─── ID/EX ─── EX/MEM ─── MEM/WB",

  "מעקב אותות לפי מחזור:\n\nCycle 1: IF → PCWrite=1, InstMemRead=1\nCycle 2: ID+IF → RegRead=1, CtrlDecode, SignExtend, PCWrite=1\nCycle 3: EX+ID+IF → ALUOp=10(R-type), RegDst=1, RegRead, PCWrite\nCycle 4: MEM+EX+ID+IF → MemRead=0, MemWrite=0, ALUOp, RegRead, PCWrite\nCycle 5: WB+MEM+EX+ID → RegWrite=1, MemToReg=0, MemRead=0, ALUOp\nCycle 6: WB+MEM+EX → RegWrite=1, MemToReg=0\nCycle 7: WB+MEM → RegWrite=1\nCycle 8: WB → RegWrite=1",

  [
    { q: "מהו ה-CPI האידיאלי של צינור עיבוד בעל 5 שלבים?", level: "Easy", answer: "1.0 - הוראה אחת מסתיימת בכל מחזור שעון לאחר שהצינור מתמלא." },
    { q: "מדוע אנו זקוקים לאוגרי צינור (Pipeline Registers) בין השלבים?", level: "Medium", answer: "כדי להחזיק ערכי ביניים של הוראה אחת כך שהשלב הבא או הקודם יוכלו לעבוד על הוראות אחרות במקביל." },
    { q: "מהו שיפור הביצועים המרבי של צינור בעל 5 שלבים על פני מעבד חד-מחזורי, בהנחה שאין Hazards?", level: "Hard", answer: "השיפור המרבי הוא פי 5 (מספר השלבים). אך השהיית אוגרי הצינור מקטינה זאת במעט." },
    { q: "בצינור בעל k שלבים, כמה מחזורי שעון נדרשים להרצת n הוראות ללא Hazards?", level: "Exam", answer: "נדרשים k + n - 1 מחזורים. התפוקה שואפת להוראה אחת למחזור עבור n גדול." }
  ],
  ["Pipeline → CPI → Performance", "Pipeline → Hazards → Stalls → Forwarding", "Pipeline → Pipeline Registers → Control Signals"]
);

const DATA_HAZARDS_CONTENT = makeContent(
  "🎯 **תקלות ננתונים (Data Hazards) - בעיית התלות**\n\nדמיין שאתה מבשל ומתכון אומר 'השתמש ברוטב שהכנת בשלב 1.' אבל שלב 1 עדיין לא הסתיים! אתה חייב להמתין.\n\nתקלות נתונים (Data Hazards) מתרחשות כאשר הוראה צריכה להשתמש בתוצאה של הוראה קודמת שעדיין לא נכתבה חזרה לקובץ הרישומים.\n\n**שלושה סוגים:**\n\n1. **RAW (Read After Write)** — הנפוץ ביותר! 'אני מנסה לקרוא רגיסטר שעדיין לא נכתב רשמית'. דוגמה: ADD כותב ל-$t0, ואז SUB מנסה לקרוא את $t0.\n\n2. **WAR (Write After Read)** — לא קורה בצינור עיבוד פשוט. 'כתיבה לרגיסטר שמישהו אחר עדיין קורא'.\n\n3. **WAW (Write After Write)** — כתיבה לרגיסטר שמישהו אחר כותב אליו במקביל (עלול לשנות את סדר הכתיבה).",

  "🔧 **הנדסת Data Hazards**\n\n**זיהוי RAW Hazard:**\nיחידת זיהוי ה-Hazards בודקת בשלב ID:\n- האם ההוראה בשלב EX או MEM תכתוב לרישום (RegWrite=1)\n- והאם רישום היעד שלה זהה לאחד מרישום המקור (rs/rt) של ההוראה הנוכחית ב-ID.\n\n**פתרונות:**\n1. **עיכוב (Stall / Bubble)**: הקפאת ה-PC וה-IF/ID והחדרת פקודת NOP (מאופסת) לשלב EX.\n2. **מעקפים (Forwarding)**: חיווט ישיר של הנתונים מאוגרי הצינור (EX/MEM או MEM/WB) ישירות לכניסות ה-ALU.\n3. **תזמון קוד (Scheduling)**: הקומפיילר מסדר מחדש את הפקודות כדי להרחיק פקודות תלויות.\n\n**Load-Use Hazard**: מקרה מיוחד של RAW בו פקודת LW טוענת ערך שדרוש מיד לפקודה הבאה. לא ניתן לפתור זאת רק בעזרת מעקף כיוון שהמידע לא מוכן עד סוף שלב MEM. חייבים להכניס 1 Stall ולאחר מכן לבצע מעקף (Forward).",

  "🎬 **אנימציית Data Hazards**\n\n🟥 ADD $t0, $t1, $t2    (כותב ל-$t0)\n🟩 SUB $t3, $t0, $t4    (קורא את $t0 - HAZARD!)\n\nללא מעקפים (Stall):\nCycle: 1    2    3    4    5    6    7    8\n🟥:   IF   ID   EX   MEM  WB\n🟩:        IF   ID   ··   ··   EX   MEM  WB\n                    STALL STALL\n\nעם מעקפים (Forwarding):\nCycle: 1    2    3    4    5    6\n🟥:   IF   ID   EX   MEM  WB\n🟩:        IF   ID   EX   MEM  WB\n                      ↑\n                   מעקף משלב EX/MEM ל-ALU\n\nLoad-Use (LW ואחריו ADD):\n🟥 LW $t0, 0($t1)     (טוען ל-$t0 בשלב MEM)\n🟩 ADD $t2, $t0, $t3  (צריך את $t0)\n\nCycle: 1    2    3    4    5    6    7\n🟥:   IF   ID   EX   MEM  WB\n🟩:        IF   ID   ··   EX   MEM  WB\n                      STALL  (מעקף משלב MEM/WB ל-EX)",

  "| מרחק (בפקודות) | עם מעקפים | ללא מעקפים |\n|---|---|---|\n| פקודה 1 (LW) | 1 stall + מעקף | 2 stalls |\n| פקודה 1 (ALU) | מעקף EX/MEM | 2 stalls |\n| 2 פקודות | מעקף MEM/WB | 1 stall |\n| 3+ פקודות | אין תקלה | אין תקלה |",

  "נתיב מעקפים:\n\n    EX/MEM Register ──────────┐\n         │                    │\n         ▼                    ▼\n       MEM stage    ┌─────────────────┐\n                    │   ALU Input     │\n                    │   MUX           │\n    MEM/WB Register─│ ForwardA, FwdB  │\n         │          └─────────────────┘\n         ▼\n       WB stage\n\nStall (בועה):\n\n    IF   ID   EX   MEM   WB\n    ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐\n    │ I2 │→│ I1 │→│NOP │→│ I1 │→│ I1 │\n    └────┘ └────┘ └────┘ └────┘ └────┘\n                   בועת עיכוב",

  "אותות זיהוי Hazard:\n\nכאשר מזוהה RAW Hazard:\n- PCWrite = 0 (אל תקדם את ה-PC)\n- IF/IDWrite = 0 (אל תעדכן את אוגר IF/ID)\n- אותות בקרה ב-ID/EX מאופסים ל-0 (החדרת NOP)",

  [
    { q: "איזה Data Hazard הוא הנפוץ ביותר בצינור עיבוד פשוט?", level: "Easy", answer: "RAW (Read After Write)" },
    { q: "מדוע מעקפים (Forwarding) אינם יכולים לפתור Load-Use Hazards ללא Stall?", level: "Medium", answer: "כי פקודת LW מקבלת את המידע מהזיכרון רק בסוף שלב MEM, בעוד הפקודה התלויה צריכה אותו כבר בתחילת שלב EX." },
    { q: "כמה מחזורי Stall נדרשים עבור LW ואחריה ADD המשתמשת בערך שנטען, כאשר מעקפים פעילים?", level: "Hard", answer: "מחזור עיכוב (Stall) 1. לאחר מכן ניתן לבצע מעקף ישירות משלב MEM/WB." },
    { q: "כתוב את תנאי הלוגיקה עבור מעקף משלב EX/MEM ל-ALU.", level: "Exam", answer: "EX/MEM.RegWrite && EX/MEM.RegisterRd != 0 && EX/MEM.RegisterRd == ID/EX.RegisterRs" }
  ],
  ["Data Hazards → Forwarding → Pipeline Performance", "RAW → Register Dependencies → Pipeline Registers", "Load-Use → Stalls → CPI Degradation"]
);

const FORWARDING_CONTENT = makeContent(
  "➡️ **מעקפים (Forwarding) - קיצור הדרך**\n\nדמיין שאתה עומד בתור במאפייה. הזמנת לחם, והאדם שמאחוריך רוצה להכין כריך מהלחם שלך. בדרך כלל, הוא יצטרך להמתין עד שתקבל את הלחם, תשלם עליו, ותצא מהחנות כדי לקבל אותו ממך. זה טיפשי!\n\nמה אם האופה יכל פשוט להעביר את הלחם ישירות ליוצר הכריכים ברגע שהוא מוכן? זהו מעקף (Forwarding)!\n\nבמעבד, במקום להמתין שההוראה תכתוב את התוצאה שלה לקובץ הרישומים (שלב WB), אנו לוקחים את התוצאה ישירות משלבי הביניים (אוגרי הצינור EX/MEM או MEM/WB) ומעבירים אותה ישירות לכניסת ה-ALU בהוראה הבאה שמבצעת חישוב.",

  "🔧 **יחידת המעקפים (Forwarding Unit)**\n\nהיחידה יושבת בשלב EX ושולטת על מוקסים בכניסות ה-ALU.\n\n**שני נתיבי מעקף:**\n1. EX/MEM → כניסת ALU (מידע מההוראה הקודמת ישירות מתוצאת ה-ALU שלה).\n2. MEM/WB → כניסת ALU (מידע מההוראה שלפני שתי פקודות).\n\n**לוגיקת יחידת המעקפים עבור כניסה A (rs):**\n```\nif (EX/MEM.RegWrite && EX/MEM.RegisterRd != 0 && EX/MEM.RegisterRd == ID/EX.RegisterRs)\n    ForwardA = 10 (בחר בתוצאת ה-ALU של EX/MEM)\nelse if (MEM/WB.RegWrite && MEM/WB.RegisterRd != 0 && MEM/WB.RegisterRd == ID/EX.RegisterRs)\n    ForwardA = 01 (בחר בנתון משלב MEM/WB)\nelse\n    ForwardA = 00 (קרא כרגיל מקובץ הרישומים)\n```\nאותה לוגיקה מיושמת עבור כניסה B (rt).",

  "🎬 **מעקפים בפעולה**\n\n🟥 ADD $t0, $t1, $t2    (כותב ל-$t0)\n🟩 SUB $t3, $t0, $t4    (קורא את $t0)\n🟦 AND $t5, $t0, $t6    (קורא את $t0)\n\nעם מעקפים:\n\nמחזור 1: 🟥IF\nמחזור 2: 🟥ID  🟩IF\nמחזור 3: 🟥EX  🟩ID  🟦IF\nמחזור 4: 🟥MEM 🟩EX  🟦ID\n         │         ↑\n         └─────────┘  מעקף! EX/MEM ← ALU עבור 🟩\nמחזור 5: 🟥WB  🟩MEM 🟦EX\n                  │     ↑\n                  └─────┘  מעקף! MEM/WB ← ALU עבור 🟦\n\nאפס עיכובים! שתי תקלות הנתונים נפתרו ללא Stalls.",

  "| תרחיש | ForwardA | ForwardB | מקור המידע ל-ALU |\n|---|---|---|---|\n| אין תקלה | 00 | 00 | קובץ הרישומים (Register File) |\n| התאמה ב-EX/MEM ל-Rs | 10 | - | תוצאת ה-ALU בשלב EX/MEM |\n| התאמה ב-EX/MEM ל-Rt | - | 10 | תוצאת ה-ALU בשלב EX/MEM |\n| התאמה ב-MEM/WB ל-Rs | 01 | - | אוגר MEM/WB (זיכרון או ALU) |\n| התאמה ב-MEM/WB ל-Rt | - | 01 | אוגר MEM/WB (זיכרון או ALU) |\n| התאמה כפולה (שניהם) | 10 | 10 | שלב EX/MEM מנצח (הכי מעודכן) |",

  "תרשים נתיבי מעקפים:\n\n                    EX/MEM Register\n                    ┌──────────────┐\n                    │ ALUResult    │────┐\n                    │ WriteData    │    │ Forward A/B\n                    │ RegRd        │    │ MUX control\n                    └──────────────┘    │\n                                        ▼\n    ID/EX           ┌──────────────────────────┐\n    ┌──────────┐    │      ALU                  │\n    │ RegRs ───┼───→│ Input A MUX               │\n    │ RegRt ───┼───→│ Input B MUX               │\n    │ Imm      │    │         │                 │\n    │ Control  │    │      Result               │\n    └──────────┘    └──────────────────────────┘\n                                        ▲\n                    ┌──────────────┐    │\n                    │ ALUResult    │────┘ Forward A/B\n                    │ ReadData     │    MUX control\n                    │ RegRd        │\n                    └──────────────┘\n                    MEM/WB Register",

  "ערכי בחירה במוקס המעקפים:\n\nForwardA/B = 00 → קרא ישירות מקובץ הרישומים\nForwardA/B = 10 → קרא מאוגר הצינור EX/MEM\nForwardA/B = 01 → קרא מאוגר הצינור MEM/WB",

  [
    { q: "מדוע למעקף משלב EX/MEM יש עדיפות על פני מעקף משלב MEM/WB?", level: "Medium", answer: "כי שלב EX/MEM מחזיק בתוצאה המעודכנת ביותר. במקרה של תלות כפולה, הפקודה המאוחרת יותר היא הקובעת." },
    { q: "האם מעקפים יכולים למנוע לחלוטין את כל העיכובים במעבד?", level: "Hard", answer: "לא. תלויות מסוג Load-Use עדיין דורשות מחזור עיכוב 1." },
    { q: "מה קורה אם אנו מנסים לבצע מעקף מרגיסטר $zero?", level: "Easy", answer: "המעקף נמנע. יחידת המעקפים בודקת במפורש שרגיסטר היעד אינו 0 (Rd != 0) מכיוון ש-$zero הוא תמיד 0 קבוע." }
  ],
  ["Forwarding → Data Hazards → RAW", "Forwarding → Pipeline Registers → EX/MEM, MEM/WB", "Forwarding → Hazard Detection Unit → Stalls"]
);

const STALLS_CONTENT = makeContent(
  "🫧 **עיכובים ובועות (Stalls) - ההמתנה**\n\nדמיין שאתה בנסיעה ברכב ועוצר ברמזור אדום. אתה לא יכול להתקדם. אתה פשוט ממתין. זהו Stall.\n\nבצינור העיבוד, כאשר הוראה אינה יכולה להתקדם כיוון שהמידע שלה עדיין לא מוכן, אנו מחדירים 'בועה' (Bubble/NOP). שלב הצינור הנוכחי לא מבצע דבר למשך מחזור אחד.\n\n**מתי נגרם Stall?**\n1. **Load-Use Hazard**: פקודת LW ואחריה פקודה המשתמשת ברגיסטר שנטען. דורש 1 Stall (עם Forwarding).\n2. **ללא Forwarding**: כל תלות RAW דורשת 2 Stalls (ההוראה הבאה ממתינה עד שלב ה-WB של הפקודה שכותבת).",

  "🔧 **הנדסת ה-Stalls**\n\nפעולת יחידת זיהוי ה-Hazards בזמן Stall:\n\nתנאי Stall (עבור Load-Use):\n`if (ID/EX.MemRead == 1) AND (ID/EX.RegisterRt == IF/ID.RegisterRs OR ID/EX.RegisterRt == IF/ID.RegisterRt)`\n\nפעולות החומרה:\n1. `PCWrite = 0` (ה-PC לא מתקדם, ההוראה הבאה נשארת ב-IF)\n2. `IF/IDWrite = 0` (אוגר הצינור לא מתעדכן, ההוראה הנוכחית נשארת ב-ID)\n3. איפוס אותות הבקרה ב-`ID/EX = 0` (מחדיר NOP / בועה לשלב EX)\n\nהתוצאה: ההוראה ב-IF וההוראה ב-ID מוקפאות למחזור אחד, בעוד ההוראות בשלבים המתקדמים ממשיכות לזרום. לאחר מחזור אחד הנתון מוכן באוגר MEM/WB וניתן לבצע מעקף.",

  "🎬 **אנימציית Stalls**\n\n🟥 LW $t0, 0($t1)    (טוען ל-$t0 בשלב MEM)\n🟩 ADD $t2, $t0, $t3  (צריך את $t0 - LOAD-USE!)\n\nמחזור 1: 🟥IF\nמחזור 2: 🟥ID  🟩IF\nמחזור 3: 🟥EX  🟩ID   ← תקלה זוהתה!\nמחזור 4: 🟥MEM ··(בועה)  🟩ID(קפוא)  ← החדרת בועת NOP\nמחזור 5: 🟥WB  🟩EX   ← ביצוע מעקף משלב MEM/WB\nמחזור 6:      🟩MEM\nמחזור 7:      🟩WB",

  "| מחזור | 🟥 LW | 🟩 ADD | בועת NOP |\n|---|---|---|---|\n| 1 | IF | | |\n| 2 | ID | IF | |\n| 3 | EX | ID | |\n| 4 | MEM | ID ⏸️ | ··NOP (Stall) |\n| 5 | WB | EX ⬅️ | |\n| 6 | | MEM | |\n| 7 | | WB | |",

  "הדמיית בועת Stall:\n\nמחזור 3:         מחזור 4:              מחזור 5:\n┌──────┐        ┌──────┐              ┌──────┐\n│ LW   │        │ LW   │              │ LW   │\n│  EX  │──→     │ MEM  │──→           │  WB  │\n├──────┤        ├──────┤              ├──────┤\n│ ADD  │        │ ADD  │  ⏸️ קפוא      │ ADD  │\n│  ID  │        │  ID  │              │  EX  │⬅️ מעקף\n├──────┤        ├──────┤              └──────┘\n│ הבאה │        │בועת  │\n│  IF  │        │ NOP  │\n└──────┘        └──────┘",

  "אותות בקרה בזמן Stall:\n\nרגיל: PCWrite = 1, IF/IDWrite = 1, ID/EX = אותות מפוענחים\nבזמן Stall: PCWrite = 0, IF/IDWrite = 0, ID/EX = 0 (בועת NOP)",

  [
    { q: "כמה מחזורי עיכוב נדרשים לפתרון Load-Use Hazard עם מעקפים?", level: "Easy", answer: "מחזור עיכוב (Stall) 1. לאחר מכן המידע מועבר משלב MEM/WB." },
    { q: "אילו שינויים בסימני הבקרה מבצעת יחידת זיהוי ה-Hazards בזמן Stall?", level: "Medium", answer: "RegWrite=0, MemWrite=0 (איפוס בקרה לשלב EX), וכן PCWrite=0 ו-IF/IDWrite=0 כדי להקפיא את השלבים הקודמים." },
    { q: "אם 30% מההוראות הן LW, ומחציתן מלוות מיד בהוראה תלויה, מהו ה-CPI הכולל?", level: "Hard", answer: "CPI = 1.0 + 0.30 * 0.50 * 1 = 1.15" }
  ],
  ["Stalls → CPI → Performance", "Stalls → Hazard Detection → Forwarding", "Stalls → Bubbles → Pipeline Efficiency"]
);

const FLUSH_CONTENT = makeContent(
  "🗑️ **ריקון הצינור (Flush) - להתחיל מחדש**\n\nדמיין שאתה נוסע בכביש וה-GPS מודיע שטעית בפנייה. הוא מוחק את מסלול הנסיעה הקודם שחושב, וטוען הוראות נסיעה חדשות לחלוטין.\n\nבמעבד, כאשר מבוצעת קפיצה (Branch/Jump), ההוראות שהובאו לצינור מיד אחרי הקפיצה הן שגויות (כיוון שהן הובאו בהנחה שלא נקפוץ). עלינו לרוקן (Flush) את ההוראות הללו ולהתחיל להביא פקודות מכתובת היעד של הקפיצה.\n\n**מתי מבוצע Flush?**\n1. קפיצה מותנית שנלקחה (Branch Taken)\n2. קפיצה לא מותנית (Jump)\n3. חריגות ופסיקות (Exceptions)",

  "🔧 **הנדסת ה-Flush**\n\nהחלטה בשלב ID (עיכוב של מחזור 1):\n- ההוראה שנמצאת בשלב IF היא שגויה.\n- מאפסים את אוגר ה-IF/ID ל-0 (הופך ל-NOP).\n- טוענים ל-PC את כתובת היעד.\n\nהחלטה בשלב EX (עיכוב של 2 מחזורים):\n- ההוראות שנמצאות בשלבים IF ו-ID הן שגויות.\n- מאפסים את אוגרי ה-IF/ID וה-ID/EX ל-0.\n- טוענים ל-PC את כתובת היעד.\n\nמשוואת הבקרה של Flush:\n```\nif (BranchTaken) {\n    IF/ID = 0; // ריקון שלב IF\n    if (BranchInEX) ID/EX = 0; // ריקון שלב ID\n    PC = BranchTarget;\n}\n```",

  "🎬 **אנימציית Flush (Branch Taken)**\n\n🟥 BEQ $t0, $t1, target   (הקפיצה נלקחת!)\n🟩 ADD $t2, $t3, $t4      (הוראה שגויה - הובאה בטעות)\n\nהחלטה בשלב ID:\n\nמחזור 1: 🟥IF\nמחזור 2: 🟥ID  🟩IF     ← קבלת החלטה: קופצים!\nמחזור 3: 🟥EX  🗑️NOP     ← ההוראה 🟩 בוטלה (Flushed). הבאת היעד.\nמחזור 4: 🟥MEM 🎯target_IF\nמחזור 5: 🟥WB  🎯target_ID",

  "| מחזור | 🟥 BEQ | 🟩 ADD (שגוי) | 🎯 יעד הקפיצה |\n|---|---|---|---|\n| 1 | IF | | |\n| 2 | ID | IF | |\n| 3 | EX | 🗑️ FLUSH → NOP | IF |\n| 4 | MEM | | ID |\n| 5 | WB | | EX |",

  "תרשים ריקון הצינור:\n\n    ┌──────┐    ┌──────┐    ┌──────┐\n    │ BEQ  │    │ BEQ  │    │ BEQ  │\n    │  ID  │──→ │  EX  │──→ │  MEM │\n    ├──────┤    ├──────┤    └──────┘\n    │ ADD  │    │ 🗑️   │\n    │  IF  │    │ FLUSH│\n    └──────┘    └──────┘    ┌──────┐\n                            │TARGET│\n                            │  IF  │\n                            └──────┘",

  "אותות ריקון הצינור:\n\nכאשר קפיצה מותנית נלקחת (Branch Taken):\n- PCSrc = 1 (המוקס בוחר בכתובת היעד עבור ה-PC)\n- IF/ID.Flush = 1 (אוגר הצינור IF/ID מאופס והופך ל-NOP)\n- במידה וההחלטה ב-EX: אות הבקרה ID/EX.Flush = 1 מופעל גם כן",

  [
    { q: "כמה מחזורי שעון מבוזבזים כאשר Branch נלקח ומפוענח בשלב ID?", level: "Easy", answer: "מחזור 1 בלבד - ההוראה שהובאה בשלב IF מבוטלת." },
    { q: "מדוע עדיף לפענח ולהחליט על Branches בשלב ID ולא בשלב EX?", level: "Medium", answer: "כי פתרון ב-ID גורר הפסד של מחזור 1 בלבד (ביטול IF), לעומת פתרון ב-EX הגורר הפסד של 2 מחזורים (ביטול IF ו-ID)." },
    { q: "כיצד חיזוי קפיצות (Branch Prediction) עוזר להקטין את עלות ה-Flush?", level: "Hard", answer: "אם החיזוי נכון, אין שום הפסד של מחזורי שעון. רק טעות חיזוי גוררת Flush." }
  ],
  ["Flush → Control Hazards → Branch Prediction", "Flush → Pipeline Registers → Control Signals", "Flush → CPI → Performance"]
);

const BRANCHES_CONTENT = makeContent(
  "🌿 **הסתעפויות (Branches) - המזלג בדרכים**\n\nדמיין שאתה מגיע לצומת דרכים. עליך להחליט: ימינה או שמאלה? אבל מה אם תמרור ההכוונה נמצא רק במרחק של 100 מטרים לתוך הצומת? תצטרך להאט, לבדוק את התמרור, ורק אז להמשיך.\n\nבצינור העיבוד, פקודות קפיצה מותנית הן הצומת. המעבד אינו יודע לאן לקפוץ עד שהוא מעריך את התנאי. בינתיים הוא ממשיך להביא את הפקודות הבאות ברצף. אם הקפיצה נלקחת, הפקודות הללו נזרקות לפח.\n\n**חיזוי קפיצות (Branch Prediction)** מנחש לאן לפנות על בסיס העבר:\n- 'הצומת הזו תמיד פנתה שמאלה' ← חזה כלא נלקח (Not Taken)\n- 'בפעם שעברה פניתי ימינה' ← חזה לפי הפעם האחרונה\n- 'לולאות לרוב חוזרות אחורה' ← חזה קפיצות אחורה כנלקחות\n\nהמטרה: להפחית טעויות חיזוי שמאלצות ריקון של הצינור.",

  "🔧 **הנדסת קפיצות**\n\n**נקודות קבלת החלטה:**\n1. בשלב EX: השוואה ב-ALU, הפסד של 2 מחזורים בקפיצה שנלקחת.\n2. בשלב ID: השוואה מהירה ישירות ב-ID, הפסד של מחזור שעון 1 בלבד.\n3. בשלב IF (עם חיזוי): 0 מחזורי הפסד אם החיזוי נכון, ריקון הצינור אם טעינו.\n\n**שיטות חיזוי:**\n1. חיזוי סטטי (Predict Not Taken): פשוט וזול, יעיל לתוכניות קצרות.\n2. מנבא 1-ביט: זוכר רק את התוצאה האחרונה. בעייתי בלולאות כפולות.\n3. מנבא 2-ביטים: משנה כיוון רק לאחר שתי טעויות רצופות. אידיאלי ללולאות.\n4. Delayed Branch: חריץ קפיצה מעוכב - ההוראה מיד אחרי ה-Branch מבוצעת תמיד, והקומפיילר מציב בה הוראה שימושית.",

  "🎬 **אנימציית חיזוי קפיצות**\n\nBEQ $t0, $zero, loop  (קפיצה אחורה ללולאה - מנובא כנלקח)\n\nחיזוי סטטי (Predict Not Taken) כשהקפיצה נלקחת בפועל:\nCycle: 1    2    3    4    5    6    7\nBEQ:   IF   ID   EX   MEM  WB\nnext:       IF   ID   🗑️FLUSH     ← טעות חיזוי!\ntarget:                IF   ID   EX   MEM  WB\nבזבוז: 2 מחזורי שעון\n\nמנבא 2-ביטים (מנבא כנלקח בהצלחה):\nCycle: 1    2    3    4    5\nBEQ:   IF   ID   EX   MEM  WB\ntarget:     IF   ID   EX   MEM  WB\nאפס עיכובים! חיזוי נכון לחלוטין.",

  "| אסטרטגיה | עלות נלקח (Taken) | עלות לא-נלקח | מורכבות חומרה |\n|---|---|---|---|\n| פתרון ב-EX | 2 מחזורים | 0 מחזורים | אין |\n| פתרון ב-ID | 1 מחזור | 0 מחזורים | משווה מהיר ב-ID |\n| Predict Not Taken | 2 מחזורים | 0 מחזורים | אין |\n| Predict Taken | 0 מחזורים | 2 מחזורים | אין |\n| מנבא 1-ביט | 0 או 2 מחזורים | 0 או 2 מחזורים | ביט אחד לכל כניסה בטבלה |\n| מנבא 2-ביטים | 0 או 2 מחזורים | 0 או 2 מחזורים | 2 ביטים לכל כניסה בטבלה |",

  "מכונת מצבים של מנבא 2-ביטים:\n\n        ┌──────────┐\n    00  │ Strongly │──── miss ────→ 00\n        │ Not Taken│     hit       ↑\n        └────┬─────┘               │\n        hit  │                  miss│\n             ↓                      │\n        ┌──────────┐            ┌───┴──────┐\n    01  │ Weakly   │──miss──→  │ Weakly   │ 11\n        │ Not Taken│           │ Taken    │\n        └──────────┘           └────┬─────┘\n                                    │ hit\n                                    ↓\n                               ┌──────────┐\n                           11 │ Strongly │\n                               │ Taken    │\n                               └──────────┘",

  "אותות והגדרות מנבא קפיצות:\n\nBEQ: ALUOp=01, Branch=1\nBNE: ALUOp=01, Branch=1\nBranchTaken = Branch AND (Zero עבור BEQ או NOT Zero עבור BNE)",

  [
    { q: "מהו פנדל הקפיצה אם ההחלטה מתקבלת ב-ID והקפיצה נלקחת?", level: "Easy", answer: "מחזור שעון 1 - ההוראה בשלב IF מרוקנת." },
    { q: "מדוע מנבא 2-ביטים עדיף על מנבא 1-ביט עבור לולאות כפולות?", level: "Medium", answer: "מנבא 1-ביט טועה פעמיים בכל כניסה ויציאה מהלולאה הפנימית. מנבא 2-ביטים דורש שתי טעויות רצופות כדי להחליף כיוון ולכן שומר על יציבות." },
    { q: "חשב את ה-CPI של מעבד עם 20% קפיצות, מתוכן 65% נלקחות, כאשר פתרון הקפיצה מתבצע ב-ID וללא חיזוי דינמי.", level: "Hard", answer: "CPI = 1.0 + 0.20 * 0.65 * 1 = 1.13" }
  ],
  ["Branches → Control Hazards → Flush", "Branch Prediction → Misprediction Rate → CPI", "Delayed Branch → Code Scheduling → Compiler"]
);

const PERFORMANCE_CONTENT = makeContent(
  "📊 **מדדי ביצועים - כמה המעבד באמת מהיר?**\n\nדמיין שתי פיצריות:\n- פיצרייה א': מכינה פיצה ב-10 דקות, ומתחילה פיצה חדשה בכל 2 דקות.\n- פיצרייה ב': מכינה פיצה ב-5 דקות, ומתחילה פיצה חדשה בכל 5 דקות.\n\nמי מהירה יותר? פיצרייה א'! למרות שזמן ההמתנה לפיצה בודדת (Latency) ארוך יותר, קצב הייצור שלה (Throughput) מהיר פי 2.5.\n\n**מושגים מרכזיים:**\n- **Latency (זמן השהיה)**: הזמן שלוקח להוראה בודדת לסיים את הצינור.\n- **Throughput (קצב עיבוד)**: מספר ההוראות שמסתיימות ביחידת זמן.\n- **CPI (מחזורים להוראה)**: ממוצע מחזורי השעון הנדרש לביצוע הוראה אחת.\n\n**משוואת זמן הריצה הבסיסית:**\n`CPU Time = Instruction Count * CPI * Clock Cycle Time`\n\n**חוק אמדאל (Amdahl's Law)**: מראה כי השיפור הכולל של מערכת מוגבל על ידי החלק שלא שופר.",

  "🔧 **הנדסת ביצועים**\n\n`CPU Time = IC * CPI * T_clk = IC * CPI / f_clk`\n\nביצועי ה-Pipeline:\n- CPI אידיאלי = 1.0 (הוראה אחת מסתיימת בכל מחזור שעון).\n- CPI מעשי = 1.0 + עיכובים להוראה (Stalls per Instruction).\n\nמשוואת CPI מעשי:\n`CPI = 1.0 + (Load-Use Stalls * Freq) + (Branch Flushes * Freq) + (Structural Stalls * Freq)`\n\nSpeedup בעקבות Pipeline:\n`Speedup = (CPI_single * T_single) / (CPI_pipe * T_pipe)`",

  "🎬 **אנימציית חישוב ביצועים**\n\nדוגמה: מעבד פייפליין 5 שלבים, 1000 הוראות.\n\nCPI בסיסי = 1.0\nעיכובי Load-Use: 30% הוראות LW, מתוכן 50% גוררות stall של מחזור 1 ← תוספת של 0.15 ל-CPI.\nעיכובי קפיצות: 20% קפיצות, 65% נלקחות, פנדל של מחזור 1 ← תוספת של 0.13 ל-CPI.\n\nסך הכל CPI מעשי = 1.0 + 0.15 + 0.13 = 1.28\nזמן ריצה = 1000 * 1.28 * 2ns = 2560ns.\nללא פייפליין (חד מחזורי 10ns): 1000 * 1 * 10ns = 10000ns.\nשיפור בפועל: 10000 / 2560 = 3.9×.\n\nהפעלת מעקפים מנעה ירידה בשיפור הביצועים ל-2.24× בלבד!",

  "| תצורה | CPI | זמן ריצה כולל | שיפור יחסי (Speedup) |\n|---|---|---|---|\n| ללא פייפליין | 5.0 | 10000ns | 1.0× |\n| פייפליין ללא מעקפים | 2.23 | 4460ns | 2.24× |\n| פייפליין עם מעקפים | 1.28 | 2560ns | 3.9× |\n| פייפליין עם מעקפים וחיזוי | 1.13 | 2260ns | 4.42× |\n| פייפליין אידיאלי (ללא עיכובים) | 1.0 | 2000ns | 5.0× |",

  "התפלגות מחזורי שעון של תוכנית:\n\n┌──────────────────────────────────────────────┐\n│               CPU Time                       │\n├──────────┬──────────┬───────────┬───────────┤\n│ Useful   │ Load-Use │  Branch   │Structural │\n│ Cycles   │  Stalls  │  Stalls   │  Stalls   │\n│  (1.0)   │  (0.15)  │  (0.13)   │  (0.00)   │\n└──────────┴──────────┴───────────┴───────────┘\n          CPI = 1.28\n\nחוק אמדאל:\n┌─────────────────────────────────────┐\n│▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░│\n│ חלק ששופר (f)  │   חלק שלא שופר    │\n└─────────────────────────────────────┘\nשיפור כולל = 1 / ((1-f) + f/s)",

  "מדדי ביצועים במעבדים:\n\nמדדי MIPS CPI לפי סוג פקודה:\n- R-type: 1 CPI (עם מעקפים, ללא Hazards)\n- LW: 1 CPI + 1 stall אם הפקודה העוקבת משתמשת בערך שנטען\n- SW: 1 CPI\n- BEQ/BNE: 1 CPI + 1 flush במידה והקפיצה נלקחת",

  [
    { q: "אם מעבד מריץ תוכנית המורכבת מ-50% פעולות ALU, 30% LW ו-20% Branches, כאשר קפיצות נלקחות ב-60% מהמקרים ומפוענחות ב-ID, מהו ה-CPI עם מעקפים?", level: "Medium", answer: "CPI = 1.0 + (0.30 * 0.50 * 1) + (0.20 * 0.60 * 1) = 1.0 + 0.15 + 0.12 = 1.27" },
    { q: "נשפר תכונה המשפיעה על 20% מזמן הריצה פי 10. מהו שיפור הביצועים הכולל?", level: "Hard", answer: "לפי חוק אמדאל: Speedup = 1 / ((1 - 0.20) + 0.20/10) = 1 / (0.8 + 0.02) = 1 / 0.82 = 1.22×" },
    { q: "צינור עיבוד 5 שלבים עובד בתדר 1GHz (מחזור שעון 1ns). מעבד חד-מחזורי ללא פייפליין דורש זמן מחזור של 5ns. מהו ה-Speedup עבור 1000 הוראות ב-CPI מעשי של 1.2?", level: "Exam", answer: "זמן פייפליין: 1000 * 1.2 * 1ns = 1200ns. זמן חד-מחזורי: 1000 * 5ns = 5000ns. שיפור: 5000/1200 = 4.17×" }
  ],
  ["CPI → Hazards → Stalls/Flushes", "Performance → Amdahl's Law → Optimization Strategy", "Throughput → Pipeline Depth → Clock Frequency"]
);

const KNOWLEDGE_BASE: Record<string, TopicContent> = {
  isa: ISA_CONTENT,
  pipeline: PIPELINE_CONTENT,
  "data-hazards": DATA_HAZARDS_CONTENT,
  forwarding: FORWARDING_CONTENT,
  stalls: STALLS_CONTENT,
  flush: FLUSH_CONTENT,
  branches: BRANCHES_CONTENT,
  performance: PERFORMANCE_CONTENT,
};

function getGenericContent(topicId: string): TopicContent {
  const topicInfo = TOPICS.find(t => t.id === topicId);
  const name = topicInfo?.name || topicId;

  const hebrewData: Record<string, {
    intuition: string;
    engineering: string;
    animation: string;
    table: string;
    diagram: string;
    signals: string;
    questions: { q: string; level: string; answer: string }[];
    connections: string[];
  }> = {
    "structural-hazards": {
      intuition: "🚧 **התנגשות משאבים - כמו תור למכונת קפה אחת במשרד**\n\nדמיין שיש רק מכונת קפה אחת במשרד, ומישהו מכין קפה (שלב ה-MEM של הוראה אחת) בעוד שמישהו אחר מנסה לקרוא את המתכון לקפה (שלב ה-IF של הוראה אחרת). שניהם צריכים את המשאב הפיזי באותו הזמן! התוצאה היא עיכוב.\n\nבמעבד, Structural Hazard קורה כאשר שתי הוראות שונות בצינור המעבד צריכות להשתמש באותו רכיב חומרה באותו מחזור שעון. דוגמה קלאסית: גישה לזיכרון עבור קריאת הוראה (Instruction Fetch) וגישה לזיכרון עבור קריאת/כתיבת נתונים (Data Memory) כאשר יש זיכרון אחוד אחד.",
      engineering: "1. **הבעיה**: שני שלבים שונים (IF ו-MEM) ניגשים לאותו זיכרון פיזי במחזור שעון אחד.\n2. **הפתרון בחומרה**: שימוש בארכיטקטורת הרווארד (Harvard Architecture) - הפרדה פיזית בין זיכרון הוראות (I-Cache) לזיכרון נתונים (D-Cache).\n3. **התנגשות נוספת**: כתיבה וקריאה מה-Register File באותו מחזור. פתרון: כתיבה בחצי הראשון של המחזור וקריאה בחצי השני.",
      animation: "Cycle 1: I1 (LW) - IF (Instruction Memory)\nCycle 2: I1 (LW) - ID, I2 (ADD) - IF\nCycle 3: I1 (LW) - EX, I2 (ADD) - ID\nCycle 4: I1 (LW) - MEM (Data Memory Access) 💥 התנגשות! I4 (SUB) ב-IF מנסה לגשת לזיכרון האחוד.\nCycle 5: הכנסת STALL (NOP) ל-I4 כדי לפנות את הזיכרון.",
      table: "| Cycle | I1 (LW) | I2 (ADD) | I3 (SUB) |\n|---|---|---|---|\n| 1 | IF | | |\n| 2 | ID | IF | |\n| 3 | EX | ID | IF |\n| 4 | MEM 💥 | EX | ID ⏸️ |\n| 5 | WB | MEM | EX |",
      diagram: "Inst Memory ──(IF stage)──┐\n                           ├───💥 SINGLE MEMORY CONTROLLER!\nData Memory ──(MEM stage)──┘",
      signals: "MemRead = 1 (עבור MEM stage)\nInstMemRead = 1 (עבור IF stage)\nStall = 1 (כאשר המשאב תפוס כדי להקפיא את המעבד)",
      questions: [
        { q: "כיצד פותרים Structural Hazard של גישה לזיכרון?", level: "Easy", answer: "מפרידים את הזיכרון ל-Instruction Cache ו-Data Cache." },
        { q: "כיצד פותרים Structural Hazard ברישומים (Register File)?", level: "Medium", answer: "כותבים ברישום בחצי הראשון של מחזור השעון וקוראים בחצי השני." }
      ],
      connections: ["Structural Hazards → Harvard Architecture", "Structural Hazards → Register File Phase Split"]
    },
    "control-signals": {
      intuition: "📡 **שלט רחוק של המעבד - קביעת נתיבי המידע**\n\nדמיין מסילת רכבת עם עשרות מפסקים ומסוטים. כדי שהרכבת תגיע ליעד הנכון, בקר מרכזי צריך ללחוץ על הכפתורים הנכונים בזמן הנכון.\n\nסימני הבקרה (Control Signals) הם הכפתורים האלו במעבד. הם קובעים האם לכתוב לרישום (RegWrite=1), האם לקרוא מהזיכרון (MemRead=1), או איזה קלט יכנס ל-ALU (ALUSrc).",
      engineering: "סימני בקרה מרכזיים במעבד MIPS:\n- **RegWrite**: מאפשר כתיבה ל-Register File.\n- **ALUSrc**: בוחר בין קלט הרישום השני (rt) לבין ערך קבוע (Immediate).\n- **RegDst**: בוחר האם רישום היעד הוא rd או rt.\n- **MemRead / MemWrite**: מאפשר קריאה/כתיבה לזיכרון הנתונים.\n- **MemToReg**: בוחר האם לכתוב לרישום את תוצאת ה-ALU או נתון מהזיכרון.",
      animation: "Cycle 1: Decode (ID) - ה-Control Unit מפענח את ה-Opcode ומפעיל סימנים.\nCycle 2: Execute (EX) - ALUSrc ו-ALUOp משפיעים על פעולת ה-ALU.\nCycle 3: Memory (MEM) - MemRead/MemWrite מופעלים לפי הצורך.\nCycle 4: Writeback (WB) - RegWrite ו-MemToReg מופעלים לכתיבת התוצאה.",
      table: "| Instruction | RegDst | ALUSrc | MemToReg | RegWrite | MemRead | MemWrite | Branch |\n|---|---|---|---|---|---|---|---|\n| ADD | 1 | 0 | 0 | 1 | 0 | 0 | 0 |\n| LW | 0 | 1 | 1 | 1 | 1 | 0 | 0 |\n| SW | X | 1 | X | 0 | 0 | 1 | 0 |",
      diagram: "Opcode ──→ [ Control Unit ] ──┬── RegWrite ──→ [ Register File ]\n                             ├── ALUSrc   ──→ [ ALU Input Mux ]\n                             └── MemRead  ──→ [ Data Memory ]",
      signals: "עבור הוראת LW: RegDst=0, ALUSrc=1, MemToReg=1, RegWrite=1, MemRead=1, MemWrite=0, Branch=0",
      questions: [
        { q: "מהו התפקיד של סימן הבקרה ALUSrc?", level: "Easy", answer: "לקבוע האם הקלט השני של ה-ALU יגיע מרישום (0) או מההרחבה של הנתון המיידי (1)." },
        { q: "מהם סימני הבקרה הפעילים עבור BEQ?", level: "Medium", answer: "Branch=1, RegWrite=0, MemRead=0, MemWrite=0, ALUSrc=0, ALUOp=01" }
      ],
      connections: ["Control Signals → Control Unit", "Control Signals → Datapath Multiplexers"]
    }
  };

  const data = hebrewData[topicId];
  if (data) {
    return makeContent(data.intuition, data.engineering, data.animation, data.table, data.diagram, data.signals, data.questions, data.connections);
  }

  return makeContent(
    `🎯 **הבנה אינטואיטיבית של ${name}**\n\nנושא זה הוא קריטי בארכיטקטורת מחשבים. כל רכיב במעבד נוצר כדי לפתור בעיה ספציפית או לשפר ביצועים. ${name} מייצג פשרה (tradeoff) עיצובית חשובה בין פשטות החומרה למהירות הביצוע.`,
    `🔧 **פרטים הנדסיים - ${name}**\n\n1. **מטרה**: שיפור קצב עיבוד ההוראות במעבד.\n2. **חומרה**: ממומש באמצעות לוגיקה דיגיטלית מתקדמת (שערים לוגיים, מוקסים, ורישומים).\n3. **בקרה**: מנוהל על ידי אותות בקרה מתוך ה-Control Unit.\n4. **ביצועים**: משפיע ישירות על ה-CPI, ה-Throughput וזמן המחזור של השעון.`,
    `🎬 **אנימציה טקסטואלית**\n\nמחזור 1: מידע נכנס לרכיב\nמחזור 2: עיבוד הנתונים וזיהוי תלויות\nמחזור 3: ביצוע החישוב ב-ALU\nמחזור 4: גישה לזיכרון הנתונים או מעקף\nמחזור 5: כתיבה חזרה לקובץ הרישומים`,
    `| היבט | תיאור | השפעה על המעבד |\n|---|---|---|\n| חומרה | רכיבים לוגיים וקווי חיווט | שטח סיליקון ועלות |\n| בקרה | אותות ומפענחים | מורכבות העיצוב |\n| ביצועים | שיפור CPI ומקביליות | מהירות ריצת תוכניות |`,
    `┌──────────────┐\n│   ${name.slice(0, 12).padEnd(12)}│\n│              │\n│  קלט ──→ עיבוד ──→ פלט  │\n│              │\n└──────────────┘`,
    `אותות בקרה עבור ${name}:\n- אותות אפשור (Enable/Disable)\n- בוררי מוקסים (MUX selection)\n- קריאה וכתיבה מסונכרנים לשעון`,
    [
      { q: `מהי המטרה המרכזית של ${name}?`, level: "Easy", answer: "לשפר את יעילות וקצב עיבוד ההוראות במעבד." },
      { q: `כיצד נושא זה קשור לביצועי המעבד?`, level: "Medium", answer: "הוא מקטין את ה-CPI על ידי מניעת עיכובים או האצת פעולות." }
    ],
    [`${name} → ביצועים → CPI`, `${name} → בקרה → אותות בקרה`]
  );
}

export function getTopicContent(topicId: string): TopicContent {
  return KNOWLEDGE_BASE[topicId] || getGenericContent(topicId);
}

export function generateQuizQuestions(
  topicId: string,
  difficulty: "easy" | "medium" | "hard" | "exam",
  count: number = 5
): { question: string; options?: string[]; answer: string; explanation: string; level: string }[] {
  const content = getTopicContent(topicId);
  const questions = content.questions.filter(q => {
    if (difficulty === "easy") return q.level === "Easy" || q.level === "Medium";
    if (difficulty === "medium") return q.level === "Medium" || q.level === "Hard";
    if (difficulty === "hard") return q.level === "Hard" || q.level === "Exam";
    return true;
  });

  return questions.slice(0, count).map(q => ({
    question: q.q,
    options: undefined as string[] | undefined,
    answer: q.answer,
    explanation: q.answer,
    level: q.level,
  }));
}

export function generateExam(): { question: string; type: "multiple-choice" | "open" | "pipeline-drawing"; answer: string; points: number }[] {
  const allQuestions: { question: string; type: "multiple-choice" | "open" | "pipeline-drawing"; answer: string; points: number }[] = [];

  const mcQuestions = [
    {
      question: "What is the CPI of a perfect 5-stage pipeline with no hazards?",
      options: ["5.0", "1.0", "0.2", "2.5"],
      answer: "1.0",
      points: 10,
    },
    {
      question: "Which hazard type is most common in a 5-stage in-order pipeline?",
      options: ["WAR", "WAW", "RAW", "Structural"],
      answer: "RAW",
      points: 10,
    },
    {
      question: "How many stall cycles for load-use hazard with forwarding?",
      options: ["0", "1", "2", "3"],
      answer: "1",
      points: 10,
    },
    {
      question: "What does the forwarding unit do when it detects an EX/MEM hazard?",
      options: [
        "Stalls the pipeline for 2 cycles",
        "Inserts a NOP bubble",
        "Routes data from EX/MEM register to ALU input",
        "Flushes the pipeline"
      ],
      answer: "Routes data from EX/MEM register to ALU input",
      points: 10,
    },
    {
      question: "In MIPS, what is the branch penalty if branches are resolved in ID?",
      options: ["0 cycles", "1 cycle", "2 cycles", "3 cycles"],
      answer: "1 cycle",
      points: 10,
    },
  ];

  mcQuestions.forEach(q => {
    allQuestions.push({
      question: q.question + "\n\nA) " + q.options[0] + "\nB) " + q.options[1] + "\nC) " + q.options[2] + "\nD) " + q.options[3],
      type: "multiple-choice",
      answer: q.answer,
      points: q.points,
    });
  });

  const openQuestions = [
    {
      question: "Explain the difference between a stall and a flush. When does each occur? What are the performance implications of each?",
      answer: "A stall pauses the pipeline (inserts NOP bubble) when data isn't available yet, typically for load-use hazards. A flush deletes instructions from the pipeline when they're wrong, typically for branch mispredictions. Stalls waste 1-2 cycles. Flushes waste 1-3 cycles.",
      points: 20,
    },
    {
      question: "Calculate the CPI: 30% LW, 25% of LW followed by dependent instruction (load-use), 15% branches with 60% taken rate, branch penalty 1 cycle. Forwarding enabled.",
      answer: "CPI = 1.0 + (0.30 × 0.25 × 1) + (0.15 × 0.60 × 1) = 1.0 + 0.075 + 0.09 = 1.165",
      points: 20,
    },
  ];

  openQuestions.forEach(q => {
    allQuestions.push({ ...q, type: "open" });
  });

  allQuestions.push({
    question: "Draw the complete pipeline diagram for:\n\nADD $t0, $t1, $t2\nLW $t3, 0($t0)\nSUB $t4, $t3, $t5\nADD $t6, $t4, $t7\nBEQ $t6, $t7, end\n\nShow all stalls, forwarding paths, and total cycles.",
    answer: "| Cycle | I0(ADD) | I1(LW) | I2(SUB) | I3(ADD) | I4(BEQ) |\n|-------|---------|--------|---------|---------|--------|\n| 1     | IF      |        |         |         |        |\n| 2     | ID      | IF     |         |         |        |\n| 3     | EX      | ID     | IF      |         |        |\n| 4     | MEM     | EX     | ID      | IF      |        |\n| 5     | WB      | MEM    | STALL   | ID      | IF     | Stall(load-use $t3)\n| 6     |         | WB     | EX(fwd) | ID      | IF     | Forward $t3\n| 7     |         |        | MEM     | EX(fwd) | ID     | Forward $t4\n| 8     |         |        | WB      | MEM     | EX     | Branch\n| 9     |         |        |         | WB      | MEM    |",
    type: "pipeline-drawing",
    points: 30,
  });

  return allQuestions;
}

function getExamTricks(topicId: string): string {
  const tricks: Record<string, string> = {
    "isa": `💡 **קוד זיכרון מהיר**: R-type = \`[op:6][rs:5][rt:5][rd:5][shamt:5][funct:6]\`. תמיד תזכור: \`rs\` ו-\`rt\` הם המקור (Source), ו-\`rd\` הוא היעד (Destination).
🔥 **טריק של מהנדסי CPU למבחן**: \`$zero\` (אוגר 0) תמיד מקובע חומרתית ל-0. כתיבה אליו נזרקת לפח. אם מבקשים במבחן לממש פעולת העתקה \`MOVE $t1, $t2\` ללא פקודת MOVE ב-ISA, הפתרון הוא: \`ADD $t1, $t2, $zero\`.
⚡ **עבודה זריזה מול שאלות טווחים**:
- **BEQ (Branch)**: משתמש בטווח 16-ביט יחסי (PC-relative) מוכפל ב-4. הטווח הוא \([-2^{17}, 2^{17}-4]\) בתים ביחס ל-\`PC+4\`.
- **J (Jump)**: משתמש ב-26 ביט ישיר. מוחלף ב-4 ביטים עליונים של \`PC+4\`, הטווח מוגבל למקטע של 256MB קבוע.`,

    "pipeline": `💡 **קוד זיכרון מהיר**: \`IF → ID → EX → MEM → WB\` (5 שלבים). 
🔥 **טריק של מהנדסי CPU למבחן**: עבור \(N\) הוראות רצופות ללא עיכובים (Stalls), מספר מחזורי השעון הנדרש בריצה הוא תמיד \(5 + (N - 1) = N + 4\).
⚡ **חישוב ביצועי צינור**: ה-CPI האידיאלי הוא תמיד 1.0. ה-CPI האמיתי מחושב לפי:
\[CPI = 1.0 + \\text{מחזורי השהייה להוראה (Stalls Per Instruction)}\]
המהירות היחסית (Speedup) מוגדרת כיחס זמני הריצה או:
\[Speedup = \\frac{CPI_{\\text{single}} \\times T_{\\text{single}}}{CPI_{\\text{pipeline}} \\times T_{\\text{pipeline}}}\]`,

    "data-hazards": `💡 **קוד זיכרון מהיר**: RAW (Read After Write) הוא ה-Hazard האמיתי היחיד בצינור MIPS הבסיסי (In-Order). WAR ו-WAW לא קורים כאן!
🔥 **טריק של מהנדסי CPU למבחן**:
- כדי למצוא RAW, חפש הוראה שכותבת לרישום (Rd/Rt) ואחריה בטווח של 3 הוראות יש הוראה שקוראת מאותו רישום (Rs/Rt).
- אם המרחק הוא הוראה 1 או 2: יש צורך ב-Forwarding.
- אם המרחק הוא 3 ומעלה: הנתון נכתב בשלב ה-WB ונקרא בשלב ה-ID באותו מחזור (נפתר אוטומטית ע\"י פיצול שלב הרישומים - כתיבה בחצי הראשון, קריאה בחצי השני).`,

    "forwarding": `💡 **קוד זיכרון מהיר**: \`EX/MEM → ALU\` (מעקף קצר - קלט ישיר מתוצאת ה-ALU הקודמת), \`MEM/WB → ALU\` (מעקף ארוך - קלט מתוצאת הזיכרון או ה-ALU שלפני שתי פקודות).
🔥 **טריק של מהנדסי CPU למבחן**: יחידת המעקפים בודקת אם להוראה המוקדמת יש \`RegWrite = 1\` ואם הרישום שהיא כותבת אליו הוא לא \`$zero\`. אם ההוראה המוקדמת היא למשל \`SW\` או \`BEQ\`, סימן הבקרה \`RegWrite\` שלהן הוא 0, ולכן **לא יתבצע מעקף מהן**!
⚡ **זיהוי אותות הבקרה למעקף**:
- \`ForwardA/B = 10\`: המידע מגיע משלב ה-EX של ההוראה הקודמת (אוגר EX/MEM).
- \`ForwardA/B = 01\`: המידע מגיע משלב ה-MEM של ההוראה שלפני שתי פקודות (אוגר MEM/WB).
- \`ForwardA/B = 00\`: אין מעקף, המידע מגיע מקובץ הרישומים.`,

    "stalls": `💡 **קוד זיכרון מהיר**: Load-Use Hazard הוא המקרה היחיד ב-MIPS עם Forwarding שחייב להכניס עיכוב חומרתי (Stall / NOP Bubble).
🔥 **טריק של מהנדסי CPU למבחן**: נוסחת הבקרה לזיהוי Load-Use:
\`if (ID/EX.MemRead && (ID/EX.Rt == IF/ID.Rs || ID/EX.Rt == IF/ID.Rt)) -> Stall!\`
בזמן Stall קורים 3 דברים בחומרה במקביל:
1. אוגר ה-PC קפוא (לא משתנה, \`PCWrite = 0\`).
2. אוגר ה-IF/ID קפוא (הוראת ה-Decode נשארת במקום, \`IF/IDWrite = 0\`).
3. אותות הבקרה ב-ID/EX מאופסים (נוצר NOP Bubble בשלב ה-Execute).`,

    "flush": `💡 **קוד זיכרון מהיר**: Flush = איפוס אותות בקרה ל-0 כדי לנקות הוראות שגויות מהצינור (קורה בגלל Branch Taken או Exception).
🔥 **טריק של מהנדסי CPU למבחן**: מספר מחזורי השעון שמבוזבזים (Branch Penalty) תלוי ישירות בשלב שבו מתקבלת החלטת ה-Branch:
- אם ההחלטה מתקבלת בשלב ה-**MEM (שלב 4)**: ה-Penalty הוא **3 מחזורים** (מרוקנים את שלבי IF, ID, EX).
- אם ההחלטה מתקבלת בשלב ה-**EX (שלב 3)**: ה-Penalty הוא **2 מחזורים** (מרוקנים את שלבי IF, ID).
- אם ההחלטה הוקדמה לשלב ה-**ID (שלב 2)**: ה-Penalty הוא **מחזור 1 בלבד** (מרוקנים רק את שלב ה-IF).`,

    "branches": `💡 **קוד זיכרון מהיר**: חיזוי סטטי (Always Not Taken / Taken) או חיזוי דינמי (אוגרי היסטוריית Branch Predictor).
🔥 **טריק של מהנדסי CPU למבחן**: בחיזוי דינמי של 2-ביטים (2-bit predictor), המנבא ישנה את החלטתו **רק לאחר 2 טעויות רצופות**. 
⚡ **חישוב CPI עם תקלות בקרה**:
\[CPI = 1.0 + (\\text{Branch Frequency} \\times \\text{Misprediction Rate} \\times \\text{Branch Penalty})\]`,

    "performance": `💡 **קוד זיכרון מהיר**: נוסחת המפתח לביצועים:
\[\\text{CPU Time} = \\text{Instruction Count} \\times CPI \\times T_{\\text{clock}}\]
🔥 **טריק של מהנדסי CPU למבחן**: חוק אמדל (Amdahl's Law) לחישוב שיפור ביצועים:
\[Speedup_{\\text{overall}} = \\frac{1}{(1 - f) + \\frac{f}{s}}\]
כאשר \(f\) הוא חלק התוכנה/הזמן שניתן לשפר, ו-\(s\) הוא מקדם השיפור שלו. 
*זכור*: החלק שלא ניתן לשפר (\(1-f\)) מהווה חסם עליון מוחלט לשיפור המרבי! גם אם נשפר את \(f\) לאינסוף (\(s \\to \\infty\)), ה-Speedup המקסימלי יהיה תמיד \(\\frac{1}{1-f}\).`
  };

  return tricks[topicId] || `💡 **טריקים לפתרון מהיר במבחן - ${topicId}**
- **זיהוי Hazards**: רשום תמיד את מחזורי השעון עבור כל שלב בטבלה. אל תעשה חישובים בראש!
- **חוק המעקפים**: Forwarding תמיד מונע Stalls עבור חישובי ALU רגילים.
- **שאלות חוק אמדל**: זהה תמיד איזה חלק מהריצה שופר והמר אותו לשבר עשרוני (\(f\)) לפני ההצבה בנוסחה.`;
}

export function formatTopicResponse(topicId: string): string {
  const content = getTopicContent(topicId);
  const topicInfo = TOPICS.find(t => t.id === topicId);
  const name = topicInfo?.name || topicId;

  let response = "# " + (topicInfo?.icon || "📚") + " " + name + "\n\n";
  response += "## 🎯 Stage 1: Intuitive Explanation\n\n" + content.intuition + "\n\n";
  response += "---\n\n## 🔧 Stage 2: Engineering Explanation\n\n" + content.engineering + "\n\n";
  response += "---\n\n## 🎬 Stage 3: Textual Animation\n\n" + content.animation + "\n\n";
  response += "---\n\n## 📊 Stage 4: Pipeline Table\n\n" + content.table + "\n\n";
  response += "---\n\n## 🏗️ Stage 5: ASCII Diagram\n\n" + content.diagram + "\n\n";
  response += "---\n\n## 📡 Stage 6: Signal Tracking\n\n" + content.signals + "\n\n";
  response += "---\n\n## 💡 Stage 7: Pipeline Master's Exam Tricks (טריקים לפתרון מהיר במבחן)\n\n" + getExamTricks(topicId) + "\n\n";
  response += "---\n\n## 🔗 Connections\n\n" + content.connections.map(c => "- " + c).join("\n") + "\n\n";
  response += "---\n\n## ❓ Practice Questions\n\n";
  content.questions.forEach((q, i) => {
    response += "**Q" + (i + 1) + "** [" + q.level + "]: " + q.q + "\n\n";
  });
  response += "\n*Type the question number to see the answer, or try answering first!*";

  return response;
}
