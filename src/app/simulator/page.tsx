"use client";

import { useState, useCallback } from "react";
import Navbar from "@/components/Navbar";
import { Play, RotateCcw, ChevronRight, ChevronLeft, Zap, AlertTriangle, ArrowRight, Settings } from "lucide-react";
import { SAMPLE_PROGRAMS } from "@/lib/tutor";
import MIPSHandbook from "@/components/MIPSHandbook";

interface SimResult {
  instructions: { raw: string; color: string; opcode: string; rd?: string; rs?: string; rt?: string; type: string }[];
  totalCycles: number;
  cpi: number;
  stalls: number;
  flushes: number;
  forwardingCount: number;
  hazards: { type: string; sourceInstruction: number; destInstruction: number; register: string; resolution: string; description: string }[];
  summary: string;
  pipelineDiagram: string[][];
  cycles: any[];
}

export default function SimulatorPage() {
  const [code, setCode] = useState(SAMPLE_PROGRAMS["forwarding-demo"]);
  const [result, setResult] = useState<SimResult | null>(null);
  const [currentCycle, setCurrentCycle] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [enableForwarding, setEnableForwarding] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [autoPlayInterval, setAutoPlayInterval] = useState<NodeJS.Timeout | null>(null);

  const runSimulation = useCallback(async () => {
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "simulate", code, difficulty: enableForwarding ? "forwarding" : "no-forwarding" }),
      });
      const data = await res.json();
      
      // Parse the simulation from the API response text
      // We need to re-run the simulation locally for interactive features
      const { simulatePipeline, parseProgram } = await import("@/lib/pipeline");
      const instructions = parseProgram(code);
      if (instructions.length === 0) {
        setResult(null);
        return;
      }
      const simResult = simulatePipeline(instructions, { enableForwarding });
      setResult({
        instructions: simResult.instructions.map(i => ({
          raw: i.raw,
          color: i.color,
          opcode: i.opcode,
          rd: i.rd,
          rs: i.rs,
          rt: i.rt,
          type: i.type,
        })),
        totalCycles: simResult.totalCycles,
        cpi: simResult.cpi,
        stalls: simResult.stalls,
        flushes: simResult.flushes,
        forwardingCount: simResult.forwardingCount,
        hazards: simResult.hazards.map(h => ({
          type: h.type,
          sourceInstruction: h.sourceInstruction,
          destInstruction: h.destInstruction,
          register: h.register,
          resolution: h.resolution,
          description: h.description,
        })),
        summary: simResult.summary,
        pipelineDiagram: simResult.pipelineDiagram,
        cycles: simResult.cycles,
      });
      setCurrentCycle(1);
    } catch (err) {
      console.error("Simulation error:", err);
    }
  }, [code, enableForwarding]);

  const stepForward = () => {
    if (result && currentCycle < result.totalCycles) {
      setCurrentCycle(prev => prev + 1);
    }
  };

  const stepBackward = () => {
    if (currentCycle > 1) {
      setCurrentCycle(prev => prev - 1);
    }
  };

  const toggleAutoPlay = () => {
    if (isRunning) {
      if (autoPlayInterval) clearInterval(autoPlayInterval);
      setAutoPlayInterval(null);
      setIsRunning(false);
    } else {
      if (!result) return;
      setIsRunning(true);
      const interval = setInterval(() => {
        setCurrentCycle(prev => {
          if (prev >= (result?.totalCycles || 1)) {
            clearInterval(interval);
            setIsRunning(false);
            return prev;
          }
          return prev + 1;
        });
      }, 800);
      setAutoPlayInterval(interval);
    }
  };

  const reset = () => {
    if (autoPlayInterval) clearInterval(autoPlayInterval);
    setAutoPlayInterval(null);
    setIsRunning(false);
    setResult(null);
    setCurrentCycle(1);
  };

  const loadSample = (key: string) => {
    setCode(SAMPLE_PROGRAMS[key] || "");
  };

  const STAGE_COLORS: Record<string, string> = {
    IF: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
    ID: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    EX: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    MEM: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    WB: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    STALL: "bg-red-500/20 text-red-400 border-red-500/30",
    "": "bg-gray-800/20 text-gray-600 border-gray-800",
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            <Zap className="w-8 h-8 inline-block text-cyan-400 mr-2" />
            סימולטור צינור עיבוד
          </h1>
          <p className="text-gray-400">סמלץ קוד MIPS Assembly בצינור עיבוד בן 5 שלבים הכולל יחידת מעקפים, זיהוי תקלות (Hazards), השהיות וריקון צינור.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Panel */}
          <div className="space-y-4">
            <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-lg">קוד אסמבלי MIPS</h2>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
                >
                  <Settings className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              
              {showSettings && (
                <div className="mb-4 p-3 bg-gray-800/50 rounded-lg border border-gray-700 space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableForwarding}
                      onChange={(e) => setEnableForwarding(e.target.checked)}
                      className="w-4 h-4 accent-cyan-500"
                    />
                    <span className="text-sm">אפשר יחידת מעקפים (Forwarding Unit)</span>
                  </label>
                </div>
              )}

              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-3 text-sm font-mono text-green-400 focus:outline-none focus:border-cyan-500/50 resize-none"
                rows={10}
                placeholder="הקלד קוד MIPS Assembly כאן..."
                spellCheck={false}
              />

              <div className="flex items-center gap-2 mt-3">
                <span className="text-xs text-gray-500">דוגמאות:</span>
                {Object.keys(SAMPLE_PROGRAMS).map((key) => (
                  <button
                    key={key}
                    onClick={() => loadSample(key)}
                    className="px-2 py-1 text-xs bg-gray-800 border border-gray-700 rounded text-gray-400 hover:border-cyan-500/30 hover:text-cyan-400 transition-all"
                  >
                    {key.replace(/-/g, " ")}
                  </button>
                ))}
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={runSimulation}
                  className="flex items-center gap-2 px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-bold rounded-lg transition-all"
                >
                  <Play className="w-4 h-4" />
                  סמלץ ריצה
                </button>
                <button
                  onClick={reset}
                  className="flex items-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  אפס ריצה
                </button>
              </div>
            </div>

            {/* Hazards & Info */}
            {result && (
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  תקלות (Hazards) שזוהו
                </h2>
                {result.hazards.length === 0 ? (
                  <p className="text-gray-500 text-sm">לא זוהו תקלות צינור! ריצה חלקה לחלוטין.</p>
                ) : (
                  <div className="space-y-3">
                    {result.hazards.map((hazard, i) => (
                      <div key={i} className="p-3 bg-gray-800/50 rounded-lg border border-gray-700">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                            hazard.type === "RAW" ? "bg-red-500/20 text-red-400" :
                            hazard.type === "CONTROL" ? "bg-amber-500/20 text-amber-400" :
                            "bg-purple-500/20 text-purple-400"
                          }`}>
                            {hazard.type}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            hazard.resolution.includes("FORWARD") ? "bg-emerald-500/20 text-emerald-400" :
                            hazard.resolution === "STALL" ? "bg-red-500/20 text-red-400" :
                            hazard.resolution === "FLUSH" ? "bg-amber-500/20 text-amber-400" :
                            "bg-gray-700 text-gray-400"
                          }`}>
                            {hazard.resolution}
                          </span>
                          {hazard.register && (
                            <span className="text-xs text-gray-400">${hazard.register}</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">{hazard.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "מחזורים", value: result.totalCycles, color: "text-cyan-400" },
                    { label: "CPI", value: result.cpi.toFixed(2), color: "text-blue-400" },
                    { label: "עיכובים (Stalls)", value: result.stalls, color: "text-red-400" },
                    { label: "ריקון צינור", value: result.flushes, color: "text-amber-400" },
                    { label: "מעקפים (Forwarding)", value: result.forwardingCount, color: "text-emerald-400" },
                    { label: "הוראות בתוכנית", value: result.instructions.length, color: "text-purple-400" },
                  ].map((stat) => (
                    <div key={stat.label} className="bg-gray-800/50 rounded-lg p-3">
                      <div className="text-xs text-gray-500">{stat.label}</div>
                      <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Pipeline Visualization */}
          <div className="space-y-4">
            {result ? (
              <>
                {/* Playback Controls */}
                <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-lg">ויזואליזציית הצינור</h2>
                    <div className="text-sm text-gray-400">
                      מחזור שעון <span className="text-cyan-400 font-bold">{currentCycle}</span> מתוך {result.totalCycles}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <button
                      onClick={stepBackward}
                      disabled={currentCycle <= 1}
                      className="p-2 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-900 disabled:text-gray-600 rounded-lg transition-all"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={toggleAutoPlay}
                      className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-all font-medium text-sm"
                    >
                      {isRunning ? "⏸ השהה" : "▶ הרץ אוטומטית"}
                    </button>
                    <button
                      onClick={stepForward}
                      disabled={currentCycle >= result.totalCycles}
                      className="p-2 bg-gray-800 hover:bg-gray-700 disabled:bg-gray-900 disabled:text-gray-600 rounded-lg transition-all"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    <div className="flex-1">
                      <input
                        type="range"
                        min={1}
                        max={result.totalCycles}
                        value={currentCycle}
                        onChange={(e) => setCurrentCycle(parseInt(e.target.value))}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                  </div>

                  {/* Pipeline Stage Labels */}
                  <div className="flex items-center gap-2 mb-4">
                    {["IF", "ID", "EX", "MEM", "WB"].map((stage) => (
                      <div
                        key={stage}
                        className={`flex-1 text-center py-1.5 rounded text-xs font-bold border ${STAGE_COLORS[stage]}`}
                      >
                        {stage}
                      </div>
                    ))}
                  </div>

                  {/* Pipeline Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr>
                          <th className="text-left py-2 px-3 text-gray-500 font-medium">Instr</th>
                          {Array.from({ length: result.totalCycles }, (_, i) => (
                            <th
                              key={i}
                              className={`py-2 px-1 text-center font-medium text-xs ${
                                i + 1 === currentCycle ? "text-cyan-400" : "text-gray-600"
                              }`}
                            >
                              {i + 1}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {result.instructions.map((instr, instrIdx) => (
                          <tr key={instrIdx} className={instrIdx % 2 === 0 ? "" : "bg-gray-800/20"}>
                            <td className="py-2 px-3 font-mono text-xs whitespace-nowrap">
                              {instr.color} I{instrIdx}: {instr.raw.length > 18 ? instr.raw.slice(0, 18) + "…" : instr.raw}
                            </td>
                            {result.pipelineDiagram[instrIdx]?.map((stage, cycleIdx) => (
                              <td
                                key={cycleIdx}
                                className={`py-1.5 px-1 text-center ${
                                  cycleIdx + 1 === currentCycle ? "bg-gray-800/80" : ""
                                }`}
                              >
                                {stage ? (
                                  <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-bold border ${STAGE_COLORS[stage] || STAGE_COLORS[""]}`}>
                                    {stage === "STALL" ? "·" : stage}
                                  </span>
                                ) : (
                                  <span className="text-gray-800 text-xs">·</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Current Cycle Details */}
                  <div className="mt-4 p-3 bg-gray-800/30 rounded-lg border border-gray-700">
                    <h3 className="text-sm font-bold text-cyan-400 mb-2">פרטי מחזור {currentCycle}:</h3>
                    <div className="space-y-1">
                      {result.instructions.map((instr, idx) => {
                        const stage = result.pipelineDiagram[idx]?.[currentCycle - 1];
                        if (!stage) return null;
                        return (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <span>{instr.color}</span>
                            <span className="text-gray-400">I{idx} ({instr.raw}):</span>
                            <span className={`font-bold ${stage === "STALL" ? "text-red-400" : "text-gray-200"}`}>
                              {stage === "STALL" ? "⏸ עיכוב (NOP Bubble)" : stage}
                            </span>
                            {stage === "EX" && (
                              <span className="text-purple-400">
                                ← חישוב ב-ALU{instr.type === "R" ? ` ${instr.rs || ""} op ${instr.rt || ""}` : ""}
                              </span>
                            )}
                            {stage === "MEM" && instr.opcode === "LW" && (
                              <span className="text-amber-400">← קריאה מהזיכרון</span>
                            )}
                            {stage === "MEM" && instr.opcode === "SW" && (
                              <span className="text-amber-400">← כתיבה לזיכרון</span>
                            )}
                            {stage === "WB" && (
                              <span className="text-emerald-400">→ כתיבה לאוגר ${instr.opcode === "LW" ? instr.rt : instr.rd || instr.rt || "?"}</span>
                            )}
                          </div>
                        );
                      })}
                      
                      {/* Active hazards at this cycle */}
                      {result.hazards
                        .filter(h => {
                          // Simple heuristic: show hazards relevant to current cycle
                          const instrIdx = h.destInstruction;
                          const stages = result.pipelineDiagram[instrIdx];
                          return stages && stages[currentCycle - 1] && stages[currentCycle - 1] !== "";
                        })
                        .map((h, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs mt-2 pt-2 border-t border-gray-700">
                            <ArrowRight className="w-3 h-3 text-red-400" />
                            <span className="text-red-400 font-medium">{h.type} Hazard</span>
                            <span className="text-gray-400">I{h.sourceInstruction} → I{h.destInstruction}</span>
                            {h.register && <span className="text-cyan-400">${h.register}</span>}
                            <span className={`${
                              h.resolution.includes("FORWARD") ? "text-emerald-400" : 
                              h.resolution === "STALL" ? "text-red-400" : "text-amber-400"
                            }`}>
                              [{h.resolution}]
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                 {/* Pipeline Diagram */}
                 {(() => {
                   const cycleData = result?.cycles?.[currentCycle - 1];
                   const stageDetails = cycleData?.stageDetails || {};
                   
                   const activeIF = !!stageDetails.IF;
                   const activeID = !!stageDetails.ID;
                   const activeEX = !!stageDetails.EX;
                   const activeMEM = !!stageDetails.MEM;
                   const activeWB = !!stageDetails.WB;
                   
                   // Forwarding paths active in this cycle
                   const forwardingPaths = cycleData?.forwardingPaths || [];
                   const activeForwardEX_MEM = forwardingPaths.some((f: any) => f.from === "EX/MEM");
                   const activeForwardMEM_WB = forwardingPaths.some((f: any) => f.from === "MEM/WB");
                   
                   // Stalls and Flushes
                   const isStallActive = result?.pipelineDiagram?.some(stages => stages[currentCycle - 1] === "STALL");
                   const isFlushActive = cycleData?.hazards?.some((h: any) => h.resolution === "FLUSH");

                   const ifInstr = stageDetails.IF ? `${stageDetails.IF.opcode}` : "Idle";
                   const idInstr = stageDetails.ID ? `${stageDetails.ID.opcode}` : "Idle";
                   const exInstr = stageDetails.EX ? `${stageDetails.EX.opcode}` : "Idle";
                   const memInstr = stageDetails.MEM ? `${stageDetails.MEM.opcode}` : "Idle";
                   const wbInstr = stageDetails.WB ? `${stageDetails.WB.opcode}` : "Idle";

                   return (
                     <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-4 space-y-4">
                       <div className="flex items-center justify-between">
                         <h2 className="font-bold text-lg">MIPS 5-Stage Pipeline Datapath</h2>
                         <div className="flex gap-2">
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-400/10 text-cyan-400 border border-cyan-400/20">
                             IF
                           </span>
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-400/10 text-blue-400 border border-blue-400/20">
                             ID
                           </span>
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-400/10 text-purple-400 border border-purple-400/20">
                             EX
                           </span>
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-400/10 text-amber-400 border border-amber-400/20">
                             MEM
                           </span>
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-400/10 text-emerald-400 border border-emerald-400/20">
                             WB
                           </span>
                         </div>
                       </div>
                       
                       <div className="relative overflow-x-auto bg-gray-950 rounded-xl border border-gray-800 p-4">
                         <svg width="800" height="320" viewBox="0 0 800 320" className="mx-auto font-sans">
                           <defs>
                             <linearGradient id="cyanGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                               <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.2"/>
                               <stop offset="100%" stopColor="#0891b2" stopOpacity="0.05"/>
                             </linearGradient>
                             <linearGradient id="blueGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                               <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.2"/>
                               <stop offset="100%" stopColor="#2563eb" stopOpacity="0.05"/>
                             </linearGradient>
                             <linearGradient id="purpleGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                               <stop offset="0%" stopColor="#c084fc" stopOpacity="0.2"/>
                               <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.05"/>
                             </linearGradient>
                             <linearGradient id="amberGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                               <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.2"/>
                               <stop offset="100%" stopColor="#d97706" stopOpacity="0.05"/>
                             </linearGradient>
                             <linearGradient id="emeraldGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                               <stop offset="0%" stopColor="#34d399" stopOpacity="0.2"/>
                               <stop offset="100%" stopColor="#059669" stopOpacity="0.05"/>
                             </linearGradient>
                             
                             <filter id="shadow">
                               <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#22d3ee" floodOpacity="0.3"/>
                             </filter>
                           </defs>
                           
                           <style>{`
                             @keyframes march {
                               to {
                                 stroke-dashoffset: -20;
                               }
                             }
                             .animate-wire {
                               stroke-dasharray: 6, 4;
                               animation: march 1.2s linear infinite;
                             }
                             .fwd-active {
                               stroke: #34d399 !important;
                               stroke-width: 2.5px !important;
                               filter: drop-shadow(0 0 3px #34d399);
                             }
                           `}</style>
                           
                           {/* Wires / Paths */}
                           <path d="M 45 150 L 70 150" stroke={activeIF ? "#22d3ee" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 170 150 L 200 150" stroke={activeIF ? "#22d3ee" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 215 150 L 240 150" stroke={activeID ? "#60a5fa" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 290 200 L 290 215" stroke={activeID ? "#60a5fa" : "#374151"} strokeWidth="1.5" fill="none"/>
                           <path d="M 340 150 L 365 150" stroke={activeID ? "#60a5fa" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 380 150 L 405 150" stroke={activeEX ? "#c084fc" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 505 150 L 530 150" stroke={activeEX ? "#c084fc" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 545 150 L 570 150" stroke={activeMEM ? "#fbbf24" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 670 150 L 695 150" stroke={activeMEM ? "#fbbf24" : "#374151"} strokeWidth="2" fill="none"/>
                           <path d="M 710 150 L 735 150" stroke={activeWB ? "#34d399" : "#374151"} strokeWidth="2" fill="none"/>
                           
                           {/* Forwarding Wires EX/MEM -> ALU */}
                           <path 
                             d="M 537 250 L 537 285 L 392 285 L 392 185 L 405 185" 
                             stroke="#374151" 
                             strokeWidth="1.5" 
                             fill="none"
                             className={activeForwardEX_MEM ? "animate-wire fwd-active" : ""}
                           />
                           {/* Forwarding Wires MEM/WB -> ALU */}
                           <path 
                             d="M 702 250 L 702 300 L 382 300 L 382 195 L 405 195" 
                             stroke="#374151" 
                             strokeWidth="1.5" 
                             fill="none"
                             className={activeForwardMEM_WB ? "animate-wire fwd-active" : ""}
                           />
                           
                           {/* Components */}
                           {/* PC */}
                           <rect 
                             x="10" y="125" width="35" height="50" rx="4"
                             fill={activeIF ? "url(#cyanGlow)" : "#111827"} 
                             stroke={activeIF ? "#22d3ee" : "#374151"} 
                             strokeWidth="2"
                           />
                           <text x="27" y="155" fill={activeIF ? "#22d3ee" : "#9ca3af"} fontSize="11" textAnchor="middle" fontWeight="bold">PC</text>
                           
                           {/* IF Stage: Instruction Memory */}
                           <rect 
                             x="70" y="100" width="100" height="100" rx="8"
                             fill={activeIF ? "url(#cyanGlow)" : "#111827"} 
                             stroke={activeIF ? "#22d3ee" : "#374151"} 
                             strokeWidth="2"
                             style={activeIF ? { filter: "url(#shadow)" } : {}}
                           />
                          <text x="120" y="130" fill={activeIF ? "#22d3ee" : "#9ca3af"} fontSize="12" textAnchor="middle" fontWeight="bold">Instruction</text>
                          <text x="120" y="145" fill={activeIF ? "#22d3ee" : "#9ca3af"} fontSize="12" textAnchor="middle" fontWeight="bold">Memory</text>
                          <text x="120" y="175" fill={activeIF ? "#e2e8f0" : "#6b7280"} fontSize="11" textAnchor="middle" fontFamily="monospace">
                            {ifInstr}
                          </text>
                          <text x="120" y="92" fill="#22d3ee" fontSize="10" textAnchor="middle" fontWeight="bold">IF (Fetch)</text>
                          
                          {/* IF/ID Register */}
                          <rect 
                            x="200" y="50" width="15" height="200" rx="2"
                            fill={isFlushActive ? "rgba(245, 158, 11, 0.2)" : activeID ? "#60a5fa" : "#1f2937"} 
                            stroke={isFlushActive ? "#fbbf24" : activeID ? "#60a5fa" : "#374151"} 
                            strokeWidth="1.5"
                            className={isFlushActive ? "animate-pulse" : ""}
                          />
                          <text x="208" y="42" fill="#9ca3af" fontSize="9" textAnchor="middle" fontWeight="bold">IF/ID</text>
                          {isFlushActive && (
                            <text x="208" y="262" fill="#fbbf24" fontSize="9" textAnchor="middle" fontWeight="bold">FLUSH</text>
                          )}
                          
                          {/* ID Stage: Register File & Decode */}
                          <rect 
                            x="240" y="100" width="100" height="100" rx="8"
                            fill={activeID ? "url(#blueGlow)" : "#111827"} 
                            stroke={activeID ? "#60a5fa" : "#374151"} 
                            strokeWidth="2"
                          />
                          <text x="290" y="130" fill={activeID ? "#60a5fa" : "#9ca3af"} fontSize="12" textAnchor="middle" fontWeight="bold">Reg File</text>
                          <text x="290" y="145" fill={activeID ? "#60a5fa" : "#9ca3af"} fontSize="12" textAnchor="middle" fontWeight="bold">&amp; Decode</text>
                          <text x="290" y="175" fill={activeID ? "#e2e8f0" : "#6b7280"} fontSize="11" textAnchor="middle" fontFamily="monospace">
                            {idInstr}
                          </text>
                          <text x="290" y="92" fill="#60a5fa" fontSize="10" textAnchor="middle" fontWeight="bold">ID (Decode)</text>
                          
                          {/* ID/EX Register */}
                          <rect 
                            x="365" y="50" width="15" height="200" rx="2"
                            fill={isStallActive ? "rgba(239, 68, 68, 0.2)" : activeEX ? "#c084fc" : "#1f2937"} 
                            stroke={isStallActive ? "#f87171" : activeEX ? "#c084fc" : "#374151"} 
                            strokeWidth="1.5"
                            className={isStallActive ? "animate-pulse" : ""}
                          />
                          <text x="373" y="42" fill="#9ca3af" fontSize="9" textAnchor="middle" fontWeight="bold">ID/EX</text>
                          {isStallActive && (
                            <text x="373" y="262" fill="#f87171" fontSize="9" textAnchor="middle" fontWeight="bold">STALL</text>
                          )}
                          
                          {/* EX Stage: ALU */}
                          <rect 
                            x="405" y="100" width="100" height="100" rx="8"
                            fill={activeEX ? "url(#purpleGlow)" : "#111827"} 
                            stroke={activeEX ? "#c084fc" : "#374151"} 
                            strokeWidth="2"
                          />
                          <text x="455" y="130" fill={activeEX ? "#c084fc" : "#9ca3af"} fontSize="12" textAnchor="middle" fontWeight="bold">ALU</text>
                          <text x="455" y="145" fill={activeEX ? "#c084fc" : "#9ca3af"} fontSize="10" textAnchor="middle">Arithmetic</text>
                          <text x="455" y="175" fill={activeEX ? "#e2e8f0" : "#6b7280"} fontSize="11" textAnchor="middle" fontFamily="monospace">
                            {exInstr}
                          </text>
                          <text x="455" y="92" fill="#c084fc" fontSize="10" textAnchor="middle" fontWeight="bold">EX (Execute)</text>
                          
                          {/* EX/MEM Register */}
                          <rect 
                            x="530" y="50" width="15" height="200" rx="2"
                            fill={activeMEM ? "#fbbf24" : "#1f2937"} 
                            stroke={activeMEM ? "#fbbf24" : "#374151"} 
                            strokeWidth="1.5"
                          />
                          <text x="538" y="42" fill="#9ca3af" fontSize="9" textAnchor="middle" fontWeight="bold">EX/MEM</text>
                          
                          {/* MEM Stage: Data Memory */}
                          <rect 
                            x="570" y="100" width="100" height="100" rx="8"
                            fill={activeMEM ? "url(#amberGlow)" : "#111827"} 
                            stroke={activeMEM ? "#fbbf24" : "#374151"} 
                            strokeWidth="2"
                          />
                          <text x="620" y="130" fill={activeMEM ? "#fbbf24" : "#9ca3af"} fontSize="12" textAnchor="middle" fontWeight="bold">Data Memory</text>
                          <text x="620" y="145" fill={activeMEM ? "#fbbf24" : "#9ca3af"} fontSize="10" textAnchor="middle">Read/Write</text>
                          <text x="620" y="175" fill={activeMEM ? "#e2e8f0" : "#6b7280"} fontSize="11" textAnchor="middle" fontFamily="monospace">
                            {memInstr}
                          </text>
                          <text x="620" y="92" fill="#fbbf24" fontSize="10" textAnchor="middle" fontWeight="bold">MEM (Memory)</text>
                          
                          {/* MEM/WB Register */}
                          <rect 
                            x="695" y="50" width="15" height="200" rx="2"
                            fill={activeWB ? "#34d399" : "#1f2937"} 
                            stroke={activeWB ? "#34d399" : "#374151"} 
                            strokeWidth="1.5"
                          />
                          <text x="703" y="42" fill="#9ca3af" fontSize="9" textAnchor="middle" fontWeight="bold">MEM/WB</text>
                          
                          {/* WB Stage: Write Back */}
                          <rect 
                            x="735" y="100" width="55" height="100" rx="8"
                            fill={activeWB ? "url(#emeraldGlow)" : "#111827"} 
                            stroke={activeWB ? "#34d399" : "#374151"} 
                            strokeWidth="2"
                          />
                          <text x="762" y="135" fill={activeWB ? "#34d399" : "#9ca3af"} fontSize="11" textAnchor="middle" fontWeight="bold">WriteBack</text>
                          <text x="762" y="175" fill={activeWB ? "#e2e8f0" : "#6b7280"} fontSize="11" textAnchor="middle" fontFamily="monospace">
                            {wbInstr}
                          </text>
                          <text x="762" y="92" fill="#34d399" fontSize="10" textAnchor="middle" fontWeight="bold">WB</text>
                        </svg>
                      </div>

                      {/* Control Panel */}
                      <div className="grid md:grid-cols-2 gap-4 mt-2">
                        <div className="p-3 bg-gray-950 rounded-lg border border-gray-800">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Active Control Signals</h4>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            {stageDetails.EX ? (
                              <>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">RegDst</span>
                                  <span className="font-mono text-purple-400 font-bold">{stageDetails.EX.signals.RegDst}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">ALUSrc</span>
                                  <span className="font-mono text-purple-400 font-bold">{stageDetails.EX.signals.ALUSrc}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">MemToReg</span>
                                  <span className="font-mono text-purple-400 font-bold">{stageDetails.EX.signals.MemToReg}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">RegWrite</span>
                                  <span className="font-mono text-purple-400 font-bold">{stageDetails.EX.signals.RegWrite}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">MemRead</span>
                                  <span className="font-mono text-purple-400 font-bold">{stageDetails.EX.signals.MemRead}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">MemWrite</span>
                                  <span className="font-mono text-purple-400 font-bold">{stageDetails.EX.signals.MemWrite}</span>
                                </div>
                              </>
                            ) : (
                              <div className="col-span-2 text-gray-600 text-center py-4">ALU / EX Stage is currently Idle. No active control signals.</div>
                            )}
                          </div>
                        </div>

                        <div className="p-3 bg-gray-950 rounded-lg border border-gray-800">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Multiplexer &amp; Forwarding Controls</h4>
                          <div className="space-y-1.5 text-xs">
                            {stageDetails.EX ? (
                              <>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">ALU Input MUX A (ForwardA)</span>
                                  <span className={`font-mono font-bold ${stageDetails.EX.signals.ForwardA !== "00" ? "text-emerald-400" : "text-gray-300"}`}>
                                    {stageDetails.EX.signals.ForwardA}
                                  </span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-gray-900">
                                  <span className="text-gray-500">ALU Input MUX B (ForwardB)</span>
                                  <span className={`font-mono font-bold ${stageDetails.EX.signals.ForwardB !== "00" ? "text-emerald-400" : "text-gray-300"}`}>
                                    {stageDetails.EX.signals.ForwardB}
                                  </span>
                                </div>
                              </>
                            ) : (
                              <div className="text-gray-600 text-center py-4">Forwarding Unit is Idle in this cycle.</div>
                            )}
                            <div className="flex justify-between py-1 border-b border-gray-900">
                              <span className="text-gray-500">PCWrite Enable</span>
                              <span className={`font-mono font-bold ${isStallActive ? "text-red-400" : "text-cyan-400"}`}>{isStallActive ? "0 (PC Frozen)" : "1 (Normal)"}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-900">
                              <span className="text-gray-500">IF/ID Register Write</span>
                              <span className={`font-mono font-bold ${isStallActive ? "text-red-400" : "text-cyan-400"}`}>{isStallActive ? "0 (Register Frozen)" : "1 (Normal)"}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </>
            ) : (
              <div className="bg-gray-900/50 rounded-xl border border-gray-800 p-8 text-center">
                <Zap className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-gray-400 mb-2">אין סימולציה טעונה עדיין</h2>
                <p className="text-gray-500 text-sm">
                  הקלד קוד MIPS Assembly ולחץ על &quot;סמלץ ריצה&quot; כדי לראות את שלבי המעבד בפעולה.
                </p>
                <div className="mt-6 text-left bg-gray-950 rounded-lg p-4 font-mono text-xs text-green-400">
                  <p className="text-gray-500 mb-2">{"// דוגמה: נסה את קוד זה"}</p>
                  <p>ADD $t0, $t1, $t2</p>
                  <p>SUB $t3, $t0, $t4</p>
                  <p>ADD $t5, $t3, $t6</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <MIPSHandbook />
    </div>
  );
}
