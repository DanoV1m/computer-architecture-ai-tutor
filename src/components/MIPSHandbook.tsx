"use client";

import { useState } from "react";
import { BookOpen, X, Search, Cpu, Layers, HelpCircle, Check, AlertCircle } from "lucide-react";

export default function MIPSHandbook() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"registers" | "instructions" | "pseudo" | "pipeline">("registers");
  const [searchQuery, setSearchQuery] = useState("");

  const registers = [
    { name: "$zero", num: 0, role: "קבוע אפס (Hardwired to 0)", preserved: "לא רלוונטי" },
    { name: "$at", num: 1, role: "זמני עבור האסמבלר (Assembler Temporary)", preserved: "לא" },
    { name: "$v0", num: 2, role: "ערך החזרה מפונקציה 1 / קוד קריאת מערכת", preserved: "לא" },
    { name: "$v1", num: 3, role: "ערך החזרה מפונקציה 2", preserved: "לא" },
    { name: "$a0", num: 4, role: "ארגומנט פונקציה 1 / קלט לקריאות מערכת", preserved: "לא" },
    { name: "$a1", num: 5, role: "ארגומנט פונקציה 2", preserved: "לא" },
    { name: "$a2", num: 6, role: "ארגומנט פונקציה 3", preserved: "לא" },
    { name: "$a3", num: 7, role: "ארגומנט פונקציה 4", preserved: "לא" },
    { name: "$t0", num: 8, role: "רגיסטר זמני 1 (Temporary - Caller Saved)", preserved: "לא" },
    { name: "$t1", num: 9, role: "רגיסטר זמני 2", preserved: "לא" },
    { name: "$t2", num: 10, role: "רגיסטר זמני 3", preserved: "לא" },
    { name: "$t3", num: 11, role: "רגיסטר זמני 4", preserved: "לא" },
    { name: "$t4", num: 12, role: "רגיסטר זמני 5", preserved: "לא" },
    { name: "$t5", num: 13, role: "רגיסטר זמני 6", preserved: "לא" },
    { name: "$t6", num: 14, role: "רגיסטר זמני 7", preserved: "לא" },
    { name: "$t7", num: 15, role: "רגיסטר זמני 8", preserved: "לא" },
    { name: "$s0", num: 16, role: "רגיסטר שמור 1 (Saved - Callee Saved)", preserved: "כן" },
    { name: "$s1", num: 17, role: "רגיסטר שמור 2", preserved: "כן" },
    { name: "$s2", num: 18, role: "רגיסטר שמור 3", preserved: "כן" },
    { name: "$s3", num: 19, role: "רגיסטר שמור 4", preserved: "כן" },
    { name: "$s4", num: 20, role: "רגיסטר שמור 5", preserved: "כן" },
    { name: "$s5", num: 21, role: "רגיסטר שמור 6", preserved: "כן" },
    { name: "$s6", num: 22, role: "רגיסטר שמור 7", preserved: "כן" },
    { name: "$s7", num: 23, role: "רגיסטר שמור 8", preserved: "כן" },
    { name: "$t8", num: 24, role: "רגיסטר זמני 9", preserved: "לא" },
    { name: "$t9", num: 25, role: "רגיסטר זמני 10", preserved: "לא" },
    { name: "$k0", num: 26, role: "שמור עבור ליבת מערכת ההפעלה (OS Kernel)", preserved: "לא" },
    { name: "$k1", num: 27, role: "שמור עבור ליבת מערכת ההפעלה", preserved: "לא" },
    { name: "$gp", num: 28, role: "מצביע גלובלי (Global Pointer)", preserved: "כן" },
    { name: "$sp", num: 29, role: "מצביע המחסנית (Stack Pointer)", preserved: "כן" },
    { name: "$fp", num: 30, role: "מצביע המסגרת (Frame Pointer)", preserved: "כן" },
    { name: "$ra", num: 31, role: "כתובת החזרה מפונקציה (Return Address)", preserved: "כן" },
  ];

  const instructions = [
    {
      name: "ADD",
      type: "R",
      syntax: "ADD $rd, $rs, $rt",
      op: "rd = rs + rt",
      signals: { RegDst: 1, ALUSrc: 0, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "10" },
      desc: "חיבור רישומים שלמים עם בדיקת גלישה (Overflow)."
    },
    {
      name: "SUB",
      type: "R",
      syntax: "SUB $rd, $rs, $rt",
      op: "rd = rs - rt",
      signals: { RegDst: 1, ALUSrc: 0, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "10" },
      desc: "חיסור רישומים שלמים עם בדיקת גלישה (Overflow)."
    },
    {
      name: "AND",
      type: "R",
      syntax: "AND $rd, $rs, $rt",
      op: "rd = rs & rt",
      signals: { RegDst: 1, ALUSrc: 0, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "10" },
      desc: "פעולת וגם (AND) בינארית על כל ביט בנפרד."
    },
    {
      name: "OR",
      type: "R",
      syntax: "OR $rd, $rs, $rt",
      op: "rd = rs | rt",
      signals: { RegDst: 1, ALUSrc: 0, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "10" },
      desc: "פעולת או (OR) בינארית על כל ביט בנפרד."
    },
    {
      name: "SLT",
      type: "R",
      syntax: "SLT $rd, $rs, $rt",
      op: "rd = (rs < rt) ? 1 : 0",
      signals: { RegDst: 1, ALUSrc: 0, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "10" },
      desc: "קבע רישום יעד ל-1 אם rs קטן מ-rt (בהתייחסות למספרים מכוונים - Signed)."
    },
    {
      name: "SLL",
      type: "R",
      syntax: "SLL $rd, $rt, shamt",
      op: "rd = rt << shamt",
      signals: { RegDst: 1, ALUSrc: 0, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "10" },
      desc: "הזזה לוגית שמאלה (Shift Left Logical) של רישום rt במספר ביטים קבוע (shamt) ומילוי באפסים."
    },
    {
      name: "SRL",
      type: "R",
      syntax: "SRL $rd, $rt, shamt",
      op: "rd = rt >> shamt",
      signals: { RegDst: 1, ALUSrc: 0, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "10" },
      desc: "הזזה לוגית ימינה (Shift Right Logical) של רישום rt במספר ביטים קבוע ומילוי באפסים."
    },
    {
      name: "ADDI",
      type: "I",
      syntax: "ADDI $rt, $rs, imm",
      op: "rt = rs + imm (Signed)",
      signals: { RegDst: 0, ALUSrc: 1, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "00" },
      desc: "חיבור ערך מיידי (עם הרחבת סימן - Sign Extend) לרישום rs."
    },
    {
      name: "ANDI",
      type: "I",
      syntax: "ANDI $rt, $rs, imm",
      op: "rt = rs & imm (Zero Extended)",
      signals: { RegDst: 0, ALUSrc: 1, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "00" },
      desc: "פעולת AND בינארית עם ערך מיידי (מורחב באפסים ל-32 ביט)."
    },
    {
      name: "ORI",
      type: "I",
      syntax: "ORI $rt, $rs, imm",
      op: "rt = rs | imm (Zero Extended)",
      signals: { RegDst: 0, ALUSrc: 1, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "00" },
      desc: "פעולת OR בינארית עם ערך מיידי (מורחב באפסים ל-32 ביט)."
    },
    {
      name: "SLTI",
      type: "I",
      syntax: "SLTI $rt, $rs, imm",
      op: "rt = (rs < imm) ? 1 : 0",
      signals: { RegDst: 0, ALUSrc: 1, MemToReg: 0, RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "00" },
      desc: "קבע רישום יעד ל-1 אם rs קטן מערך מיידי (במספרים מכוונים)."
    },
    {
      name: "LW",
      type: "I",
      syntax: "LW $rt, offset($rs)",
      op: "rt = MEM[rs + offset]",
      signals: { RegDst: 0, ALUSrc: 1, MemToReg: 1, RegWrite: 1, MemRead: 1, MemWrite: 0, Branch: 0, ALUOp: "00" },
      desc: "טעינת מילה (Word - 32 ביט) מהזיכרון לרישום rt. הכתובת מחושבת ע\"י סכימת rs וההיסט (offset)."
    },
    {
      name: "SW",
      type: "I",
      syntax: "SW $rt, offset($rs)",
      op: "MEM[rs + offset] = rt",
      signals: { RegDst: "X", ALUSrc: 1, MemToReg: "X", RegWrite: 0, MemRead: 0, MemWrite: 1, Branch: 0, ALUOp: "00" },
      desc: "שמירת מילה (32 ביט) מרישום rt לזיכרון בכתובת המחושבת."
    },
    {
      name: "BEQ",
      type: "I",
      syntax: "BEQ $rs, $rt, label",
      op: "if (rs == rt) PC = PC+4 + (imm<<2)",
      signals: { RegDst: "X", ALUSrc: 0, MemToReg: "X", RegWrite: 0, MemRead: 0, MemWrite: 0, Branch: 1, ALUOp: "01" },
      desc: "קפיצה מותנית: אם ערכי הרישומים rs ו-rt שווים, בצע קפיצה ליעד המבוקש."
    },
    {
      name: "BNE",
      type: "I",
      syntax: "BNE $rs, $rt, label",
      op: "if (rs != rt) PC = PC+4 + (imm<<2)",
      signals: { RegDst: "X", ALUSrc: 0, MemToReg: "X", RegWrite: 0, MemRead: 0, MemWrite: 0, Branch: 1, ALUOp: "01" },
      desc: "קפיצה מותנית: אם ערכי הרישומים rs ו-rt אינם שווים, בצע קפיצה ליעד המבוקש."
    },
    {
      name: "J",
      type: "J",
      syntax: "J label",
      op: "PC = (PC+4)[31:28] || (target<<2)",
      signals: { RegDst: "X", ALUSrc: "X", MemToReg: "X", RegWrite: 0, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "XX" },
      desc: "קפיצה לא-מותנית (Unconditional Jump) לכתובת היעד המיידית."
    },
    {
      name: "JAL",
      type: "J",
      syntax: "JAL label",
      op: "ra = PC + 4; PC = (PC+4)[31:28] || (target<<2)",
      signals: { RegDst: "X", ALUSrc: "X", MemToReg: "X", RegWrite: 1, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "XX" },
      desc: "קפיצה וקישור (Jump and Link): שומר את כתובת ההוראה הבאה ברגיסטר הקישור $ra, וקופץ ליעד. משמש לקריאה לפונקציות."
    },
    {
      name: "JR",
      type: "R",
      syntax: "JR $rs",
      op: "PC = rs",
      signals: { RegDst: "X", ALUSrc: "X", MemToReg: "X", RegWrite: 0, MemRead: 0, MemWrite: 0, Branch: 0, ALUOp: "XX" },
      desc: "קפיצה לכתובת השמורה בתוך רגיסטר rs. משמש לחזרה מפונקציות (למשל `JR $ra`)."
    }
  ];

  const filteredRegisters = registers.filter(
    (reg) =>
      reg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reg.num.toString().includes(searchQuery) ||
      reg.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredInstructions = instructions.filter(
    (inst) =>
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pseudoInstructions = [
    { name: "MOVE", syntax: "MOVE $rt, $rs", real: "ADD $rt, $rs, $zero", desc: "העתקת ערך מרגיסטר rs לרגיסטר rt (העתקה מהירה באמצעות חיבור לאפס)." },
    { name: "LI", syntax: "LI $rt, imm", real: "ADDI $rt, $zero, imm", desc: "טעינת ערך מיידי שלם (עד 16 ביט) לרגיסטר rt." },
    { name: "LA", syntax: "LA $rt, label", real: "LUI $rt, upper(label) + ORI $rt, $rt, lower(label)", desc: "טעינת כתובת זיכרון של תווית (label) לרגיסטר rt (מפוצל ל-2 פקודות פיזיות לטעינת 32 ביט)." },
    { name: "NOP", syntax: "NOP", real: "SLL $zero, $zero, 0", desc: "פקודת ריק (No Operation) - ביצוע הזזה של $zero ב-0 ביטים, אינו משנה דבר ומעכב מחזור אחד." },
    { name: "B", syntax: "B label", real: "BEQ $zero, $zero, label", desc: "קפיצה לא-מותנית לתווית (ממומש כקפיצה מותנית שתמיד מתקיימת כי zero שווה לעצמו)." },
    { name: "BLT", syntax: "BLT $rs, $rt, label", real: "SLT $at, $rs, $rt + BNE $at, $zero, label", desc: "קפיצה מותנית: קפוץ לתווית אם rs קטן מ-rt (משתמש ברגיסטר העזר $at)." },
    { name: "BGT", syntax: "BGT $rs, $rt, label", real: "SLT $at, $rt, $rs + BNE $at, $zero, label", desc: "קפיצה מותנית: קפוץ לתווית אם rs גדול מ-rt (ממומש על ידי הפיכת סדר הארגומנטים ב-SLT)." },
    { name: "BLE", syntax: "BLE $rs, $rt, label", real: "SLT $at, $rt, $rs + BEQ $at, $zero, label", desc: "קפיצה מותנית: קפוץ לתווית אם rs קטן או שווה ל-rt." },
    { name: "BGE", syntax: "BGE $rs, $rt, label", real: "SLT $at, $rs, $rt + BEQ $at, $zero, label", desc: "קפיצה מותנית: קפוץ לתווית אם rs גדול או שווה ל-rt." },
    { name: "MUL", syntax: "MUL $rd, $rs, $rt", real: "MULT $rs, $rt + MFLO $rd", desc: "כפל של rs ו-rt, ושמירת 32 הביטים הנמוכים של התוצאה ב-rd." },
    { name: "DIV", syntax: "DIV $rd, $rs, $rt", real: "DIV $rs, $rt + MFLO $rd", desc: "חילוק rs ב-rt, ושמירת מנת החילוק ב-rd." },
    { name: "SUBI", syntax: "SUBI $rt, $rs, imm", real: "ADDI $rt, $rs, -imm", desc: "חיסור ערך מיידי (ממומש כחיבור ערך מיידי שלילי, כיוון שאין פקודת SUBI פיזית במעבד MIPS)." },
  ];

  const filteredPseudo = pseudoInstructions.filter(
    (inst) =>
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.real.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-4 py-3 rounded-full shadow-lg shadow-cyan-900/30 hover:scale-105 transition-all text-sm font-bold border border-cyan-400/20"
      >
        <BookOpen className="w-5 h-5 animate-pulse" />
        <span>📖 ספרון עזר MIPS</span>
      </button>

      {/* Slide-over Drawer Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in">
          <div className="absolute inset-0" onClick={() => setIsOpen(false)} />
          
          {/* Drawer Content Container */}
          <div className="relative w-full max-w-2xl h-full bg-gray-950 border-l border-gray-800 shadow-2xl flex flex-col transition-transform duration-300 translate-x-0 text-right" dir="rtl">
            
            {/* Header */}
            <div className="p-4 border-b border-gray-800 flex items-center justify-between bg-gray-900/30">
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white p-1 hover:bg-gray-800 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">
                    מדריך MIPS וסיכום נוסחאות
                  </h2>
                  <p className="text-xs text-gray-400 font-medium">עזר לפתרון שאלות וביצוע סימולציות צינור עיבוד</p>
                </div>
                <div className="p-2 bg-cyan-950/50 rounded-lg border border-cyan-500/20">
                  <Cpu className="w-6 h-6 text-cyan-400" />
                </div>
              </div>
            </div>

            {/* Search and Tabs */}
            <div className="p-4 bg-gray-900/10 space-y-3 border-b border-gray-900">
              {/* Search */}
              <div className="relative">
                <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="חפש הוראה, רגיסטר או מילת מפתח..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg pr-9 pl-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>

              {/* Tabs */}
              <div className="flex gap-2 border-b border-gray-900 pb-1">
                <button
                  onClick={() => { setActiveTab("registers"); setSearchQuery(""); }}
                  className={`flex-1 py-2 text-center text-xs font-bold rounded-lg border transition-all ${
                    activeTab === "registers"
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-extrabold"
                      : "border-transparent text-gray-400 hover:text-gray-200"
                  }`}
                >
                  32 רגיסטרים MIPS
                </button>
                <button
                  onClick={() => { setActiveTab("instructions"); setSearchQuery(""); }}
                  className={`flex-1 py-2 text-center text-xs font-bold rounded-lg border transition-all ${
                    activeTab === "instructions"
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-extrabold"
                      : "border-transparent text-gray-400 hover:text-gray-200"
                  }`}
                >
                  סט פקודות
                </button>
                <button
                  onClick={() => { setActiveTab("pseudo"); setSearchQuery(""); }}
                  className={`flex-1 py-2 text-center text-xs font-bold rounded-lg border transition-all ${
                    activeTab === "pseudo"
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-extrabold"
                      : "border-transparent text-gray-400 hover:text-gray-200"
                  }`}
                >
                  פקודות דמה (Pseudo)
                </button>
                <button
                  onClick={() => { setActiveTab("pipeline"); setSearchQuery(""); }}
                  className={`flex-1 py-2 text-center text-xs font-bold rounded-lg border transition-all ${
                    activeTab === "pipeline"
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 font-extrabold"
                      : "border-transparent text-gray-400 hover:text-gray-200"
                  }`}
                >
                  צינור ונוסחאות
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              
              {/* TAB 1: REGISTERS */}
              {activeTab === "registers" && (
                <div className="space-y-3 animate-fade-in">
                  <div className="bg-gray-900/40 p-3 rounded-lg border border-gray-800/40 text-xs text-gray-400 leading-relaxed">
                    💡 **טיפ בחינה:** רגיסטרים השמורים על-ידי הקורא (Caller Saved) כגון `$t0-$t7` אינם נשמרים בעת קריאה לפונקציה (`JAL`). לעומת זאת, רגיסטרי `$s0-$s7` (Callee Saved) חייבים להישמר במחסנית על ידי הפונקציה הנקראת אם היא משנה אותם.
                  </div>
                  <div className="overflow-x-auto rounded-lg border border-gray-800">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="bg-gray-900 text-xs text-gray-400 border-b border-gray-850">
                          <th className="p-3">שם</th>
                          <th className="p-3 text-center">מספר</th>
                          <th className="p-3">תפקיד ושימוש</th>
                          <th className="p-3 text-center">שמור בקריאה?</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-900 text-sm">
                        {filteredRegisters.map((reg) => (
                          <tr key={reg.num} className="hover:bg-gray-900/30 transition-colors">
                            <td className="p-3 font-mono text-cyan-300 font-bold">{reg.name}</td>
                            <td className="p-3 text-center font-mono text-gray-500">{reg.num}</td>
                            <td className="p-3 text-gray-300 text-xs leading-normal">{reg.role}</td>
                            <td className="p-3 text-center text-xs">
                              <span
                                className={`px-2 py-0.5 rounded-full font-bold ${
                                  reg.preserved === "כן"
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                    : reg.preserved === "לא"
                                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                    : "bg-gray-800 text-gray-500"
                                }`}
                              >
                                {reg.preserved}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 2: INSTRUCTIONS */}
              {activeTab === "instructions" && (
                <div className="space-y-4 animate-fade-in">
                  {filteredInstructions.map((inst) => (
                    <div key={inst.name} className="bg-gray-900/30 rounded-xl border border-gray-800 p-4 space-y-3">
                      {/* Name & Syntax Header */}
                      <div className="flex items-start justify-between">
                        <span className="text-xs px-2 py-0.5 font-bold rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/20 font-mono">
                          {inst.type}-Type
                        </span>
                        <div className="flex flex-col">
                          <h3 className="text-md font-bold text-white font-mono flex items-center justify-end gap-2">
                            <span className="text-gray-400 text-xs font-normal">({inst.op})</span>
                            {inst.name}
                          </h3>
                          <code className="text-xs text-cyan-300 font-mono text-right mt-1" dir="ltr">
                            {inst.syntax}
                          </code>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-gray-400 leading-normal">{inst.desc}</p>

                      {/* Control Signals */}
                      <div className="bg-gray-950/60 p-2.5 rounded-lg border border-gray-900 space-y-2">
                        <div className="text-xs font-bold text-gray-450 border-b border-gray-900 pb-1.5 flex items-center justify-end gap-1.5">
                          <span>אותות בקרה (Control Signals) במחזור יחיד</span>
                          <Cpu className="w-3.5 h-3.5 text-gray-500" />
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-mono" dir="ltr">
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">RegDst</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.RegDst}</span>
                          </div>
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">ALUSrc</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.ALUSrc}</span>
                          </div>
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">MemToReg</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.MemToReg}</span>
                          </div>
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">RegWrite</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.RegWrite}</span>
                          </div>
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">MemRead</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.MemRead}</span>
                          </div>
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">MemWrite</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.MemWrite}</span>
                          </div>
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">Branch</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.Branch}</span>
                          </div>
                          <div className="bg-gray-900/50 p-1 rounded">
                            <span className="text-gray-500 block">ALUOp</span>
                            <span className="text-cyan-400 font-bold">{inst.signals.ALUOp}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
 
              {/* TAB 3: PSEUDO INSTRUCTIONS */}
              {activeTab === "pseudo" && (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-gray-900/40 p-3 rounded-lg border border-gray-800/40 text-xs text-gray-400 leading-relaxed">
                    💡 **הסבר פדגוגי:** פקודות דמה (Pseudo-Instructions) הן פקודות נוחות למתכנת שאינן קיימות פיזית בחומרת המעבד. האסמבלר (Assembler) מתרגם אותן אוטומטית לפקודה פיזית אחת או יותר של MIPS, לפעמים תוך שימוש ברגיסטר העזר השמור `$at` (רגיסטר מספר 1).
                  </div>
                  {filteredPseudo.map((inst) => (
                    <div key={inst.name} className="bg-gray-900/30 rounded-xl border border-gray-800 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] px-2 py-0.5 font-bold rounded bg-cyan-950 text-cyan-400 border border-cyan-500/20 font-mono">
                          Pseudo
                        </span>
                        <h3 className="text-md font-bold text-white font-mono">{inst.name}</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-xs font-mono py-1.5 border-b border-gray-900">
                        <div className="text-right">
                          <span className="text-gray-500 block text-[10px]">סינטקס דמה:</span>
                          <span className="text-cyan-300 font-bold" dir="ltr">{inst.syntax}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-gray-500 block text-[10px]">תרגום לחומרה (Real MIPS):</span>
                          <span className="text-emerald-400 font-bold" dir="ltr">{inst.real}</span>
                        </div>
                      </div>
 
                      <p className="text-xs text-gray-400 leading-normal mt-1">{inst.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: PIPELINE & FORMULAS */}
              {activeTab === "pipeline" && (
                <div className="space-y-4 text-xs leading-relaxed text-gray-300 animate-fade-in">
                  
                  {/* Performance Formulas */}
                  <div className="bg-gray-900/40 rounded-xl border border-gray-800 p-4 space-y-2.5">
                    <div className="flex items-center justify-end gap-2 border-b border-gray-800 pb-2">
                      <h3 className="font-bold text-white text-sm">מדדי ביצועים (Performance Metrics)</h3>
                      <Layers className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div className="space-y-2">
                      <div>
                        <span className="text-gray-400 font-bold">מדד ה-CPI (Cycles Per Instruction):</span>
                        <div className="bg-gray-950 p-2 rounded font-mono text-cyan-300 text-center my-1.5" dir="ltr">
                          CPI = Total Cycles / Instruction Count
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-400 font-bold">חוק אמדאהל (Amdahl&apos;s Law) לשיפור ביצועים:</span>
                        <div className="bg-gray-950 p-2 rounded font-mono text-cyan-300 text-center my-1.5" dir="ltr">
                          Speedup_overall = 1 / ((1 - F_enhanced) + (F_enhanced / Speedup_enhanced))
                        </div>
                        <p className="text-[10px] text-gray-500">כאשר `F_enhanced` הוא חלק התוכנה ששופר ו-`Speedup_enhanced` הוא פקטור השיפור שלו.</p>
                      </div>
                    </div>
                  </div>

                  {/* Load-Use Hazard Unit */}
                  <div className="bg-gray-900/40 rounded-xl border border-gray-800 p-4 space-y-2.5">
                    <div className="flex items-center justify-end gap-2 border-b border-gray-800 pb-2">
                      <h3 className="font-bold text-white text-sm">תלויות נתונים: יחידת זיהוי Hazard (LW Stall)</h3>
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                    </div>
                    <p>כאשר יש הוראת `LW` בשלב EX והוראה התלויה בה בשלב ID, חייבים להכניס בועה (1 Stall Cycle) כי המידע נטען מהזיכרון רק בסוף שלב MEM:</p>
                    <div className="bg-gray-950 p-3 rounded font-mono text-amber-400 text-left overflow-x-auto" dir="ltr">
                      {"if (ID/EX.MemRead && \n    ((ID/EX.RegisterRt == IF/ID.RegisterRs) || \n     (ID/EX.RegisterRt == IF/ID.RegisterRt)))\n{\n    // Stall 1 Cycle:\n    // PCWrite = 0\n    // IF/IDWrite = 0\n    // ControlSignals = 0\n}"}
                    </div>
                  </div>

                  {/* Forwarding Unit Conditions */}
                  <div className="bg-gray-900/40 rounded-xl border border-gray-800 p-4 space-y-2.5">
                    <div className="flex items-center justify-end gap-2 border-b border-gray-800 pb-2">
                      <h3 className="font-bold text-white text-sm">יחידת מעקפים (Forwarding Unit)</h3>
                      <Check className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="space-y-3">
                      <div>
                        <span className="text-gray-400 font-bold">1. מעקף משלב EX/MEM ל-EX (סיגנל מעקף = 10):</span>
                        <div className="bg-gray-950 p-3 rounded font-mono text-emerald-400 text-left overflow-x-auto mt-1" dir="ltr">
                          {"if (EX/MEM.RegWrite && EX/MEM.RegisterRd != 0 &&\n    EX/MEM.RegisterRd == ID/EX.RegisterRs) \n        ForwardA = 10;\n\nif (EX/MEM.RegWrite && EX/MEM.RegisterRd != 0 &&\n    EX/MEM.RegisterRd == ID/EX.RegisterRt) \n        ForwardB = 10;"}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-400 font-bold">2. מעקף משלב MEM/WB ל-EX (סיגנל מעקף = 01):</span>
                        <p className="text-[10px] text-gray-500 mb-1">כולל בדיקה למניעת מעקף כפול במקרה של תלות כפולה (הוראה קרובה עוקפת את הרחוקה):</p>
                        <div className="bg-gray-950 p-3 rounded font-mono text-emerald-400 text-left overflow-x-auto" dir="ltr">
                          {"if (MEM/WB.RegWrite && MEM/WB.RegisterRd != 0 &&\n    !(EX/MEM.RegWrite && EX/MEM.RegisterRd != 0 && \n      EX/MEM.RegisterRd == ID/EX.RegisterRs) &&\n    MEM/WB.RegisterRd == ID/EX.RegisterRs)\n        ForwardA = 01;"}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Branches flushes */}
                  <div className="bg-gray-900/40 rounded-xl border border-gray-800 p-4 space-y-2.5">
                    <div className="flex items-center justify-end gap-2 border-b border-gray-800 pb-2">
                      <h3 className="font-bold text-white text-sm">הסתעפויות (Branches) ועלויות עיכוב</h3>
                      <HelpCircle className="w-4 h-4 text-cyan-400" />
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-gray-400">
                      <li>**החלטה בשלב EX:** במעבד בסיסי, ההחלטה על התקינות והכתובת מתבצעת בשלב ה-EX. הדבר מוביל ל-**2 מחזורי עיכוב (Flush 2 Instructions)**.</li>
                      <li>**החלטה בשלב ID:** על ידי הוספת חומרת השוואה ישירה ברישומים ומחשב כתובת בשלב ה-ID, ניתן להקדים את ההחלטה למחזור השני. הדבר מפחית את העיכוב ל-**מחזור עיכוב יחיד (Flush 1 Instruction)**.</li>
                      <li>**חריץ קפיצה מעוכב (Delayed Branch):** האסמבלר דואג להכניס הוראה שימושית לחריץ שאחרי ה-Branch. הוראה זו תמיד מבוצעת, ולכן **אין פנדל עיכוב כלל (0 cycles penalty)**.</li>
                    </ul>
                  </div>

                </div>
              )}

            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-800 bg-gray-900/30 text-center text-xs text-gray-500">
              פותח כעזר לימודי מקיף לקורס ארכיטקטורת מחשבים בטכניון. בהצלחה בבחינה!
            </div>

          </div>
        </div>
      )}
    </>
  );
}
