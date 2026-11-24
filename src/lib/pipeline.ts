// MIPS Pipeline Simulator Engine
// Supports 5-stage pipeline: IF, ID, EX, MEM, WB

export type PipelineStage = "IF" | "ID" | "EX" | "MEM" | "WB" | "STALL" | "FLUSH" | "";

export interface Instruction {
  type: "R" | "I" | "J";
  opcode: string;
  rd?: string;   // destination register
  rs?: string;   // source register 1
  rt?: string;   // source register 2 / target
  imm?: number;  // immediate value
  label?: string;
  raw: string;   // original assembly text
  color: string; // for visualization
}

export interface PipelineEntry {
  instruction: Instruction | null;
  stage: PipelineStage;
}

export interface HazardInfo {
  type: "RAW" | "WAR" | "WAW" | "CONTROL" | "STRUCTURAL";
  sourceInstruction: number; // index
  destInstruction: number;   // index
  register: string;
  cycleDetected: number;
  resolution: "FORWARD_EX_MEM" | "FORWARD_MEM_WB" | "STALL" | "FLUSH" | "NONE";
  description: string;
}

export interface StageDetail {
  instructionIdx: number;
  raw: string;
  color: string;
  opcode: string;
  signals: Record<string, string | number>;
}

export interface CycleState {
  cycle: number;
  pipeline: (PipelineEntry | null)[]; // index = instruction index
  hazards: HazardInfo[];
  forwardingPaths: ForwardingPath[];
  registerState: Record<string, number>;
  activeSignals: string[];
  pc: number;
  stageDetails: Record<string, StageDetail | null>;
}

export interface ForwardingPath {
  from: string; // "EX/MEM" or "MEM/WB"
  to: string;   // "ALU input" 
  register: string;
  instructionIdx: number;
}

export interface SimulationResult {
  instructions: Instruction[];
  cycles: CycleState[];
  hazards: HazardInfo[];
  totalCycles: number;
  cpi: number;
  stalls: number;
  flushes: number;
  forwardingCount: number;
  pipelineDiagram: string[][];
  summary: string;
}

const INSTRUCTION_COLORS = [
  "🟥", "🟩", "🟦", "🟨", "🟪", "🟧", "🩷", "🩵",
];

const STAGE_ORDER: PipelineStage[] = ["IF", "ID", "EX", "MEM", "WB"];

function parseRegister(s: string): string {
  const register = s.replace("$", "").trim().toUpperCase();
  const aliases = ["ZERO","AT","V0","V1","A0","A1","A2","A3","T0","T1","T2","T3","T4","T5","T6","T7","S0","S1","S2","S3","S4","S5","S6","S7","T8","T9","K0","K1","GP","SP","FP","RA"];
  if (/^\d+$/.test(register) && Number(register) < aliases.length) return aliases[Number(register)];
  if (register === "S8") return "FP";
  if (!aliases.includes(register)) throw new Error(`Unknown register: ${register}`);
  return register;
}

export function parseInstruction(line: string, idx: number): Instruction | null {
  const trimmed = line.split("#", 1)[0].trim().toUpperCase();
  if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith(".")) return null;

  const color = INSTRUCTION_COLORS[idx % INSTRUCTION_COLORS.length];

  // R-type: ADD, SUB, AND, OR, SLT, SLL, SRL
  const rMatch = trimmed.match(/^(ADD|SUB|AND|OR|SLT)\s+\$(\w+)\s*,\s*\$(\w+)\s*,\s*\$(\w+)$/i);
  if (rMatch) {
    return {
      type: "R",
      opcode: rMatch[1].toUpperCase(),
      rd: parseRegister(rMatch[2]),
      rs: parseRegister(rMatch[3]),
      rt: parseRegister(rMatch[4]),
      raw: line.trim(),
      color,
    };
  }

  // R-type shift: SLL, SRL with immediate
  const rShiftMatch = trimmed.match(/^(SLL|SRL)\s+\$(\w+)\s*,\s*\$(\w+)\s*,\s*(\d+)$/i);
  if (rShiftMatch) {
    return {
      type: "R",
      opcode: rShiftMatch[1].toUpperCase(),
      rd: parseRegister(rShiftMatch[2]),
      rt: parseRegister(rShiftMatch[3]),
      imm: parseInt(rShiftMatch[4]),
      raw: line.trim(),
      color,
    };
  }

  // I-type: ADDI, ANDI, ORI, SLTI
  const iAluMatch = trimmed.match(/^(ADDI|ANDI|ORI|SLTI)\s+\$(\w+)\s*,\s*\$(\w+)\s*,\s*(-?\d+)$/i);
  if (iAluMatch) {
    return {
      type: "I",
      opcode: iAluMatch[1].toUpperCase(),
      rt: parseRegister(iAluMatch[2]),
      rs: parseRegister(iAluMatch[3]),
      imm: parseInt(iAluMatch[4]),
      raw: line.trim(),
      color,
    };
  }

  // I-type: LW
  const lwMatch = trimmed.match(/^(LW)\s+\$(\w+)\s*,\s*(-?\d+)\s*\(\$(\w+)\)$/i);
  if (lwMatch) {
    return {
      type: "I",
      opcode: "LW",
      rt: parseRegister(lwMatch[2]),
      imm: parseInt(lwMatch[3]),
      rs: parseRegister(lwMatch[4]),
      raw: line.trim(),
      color,
    };
  }

  // I-type: SW
  const swMatch = trimmed.match(/^(SW)\s+\$(\w+)\s*,\s*(-?\d+)\s*\(\$(\w+)\)$/i);
  if (swMatch) {
    return {
      type: "I",
      opcode: "SW",
      rt: parseRegister(swMatch[2]),
      imm: parseInt(swMatch[3]),
      rs: parseRegister(swMatch[4]),
      raw: line.trim(),
      color,
    };
  }

  // I-type: BEQ, BNE
  const branchMatch = trimmed.match(/^(BEQ|BNE)\s+\$(\w+)\s*,\s*\$(\w+)\s*,\s*(\w+)$/i);
  if (branchMatch) {
    return {
      type: "I",
      opcode: branchMatch[1].toUpperCase(),
      rs: parseRegister(branchMatch[2]),
      rt: parseRegister(branchMatch[3]),
      label: branchMatch[4],
      raw: line.trim(),
      color,
    };
  }

  // J-type: J
  const jMatch = trimmed.match(/^(J|JAL)\s+(\w+)$/i);
  if (jMatch) {
    return {
      type: "J",
      opcode: jMatch[1].toUpperCase(),
      label: jMatch[2],
      raw: line.trim(),
      color,
    };
  }

  // JR
  const jrMatch = trimmed.match(/^JR\s+\$(\w+)$/i);
  if (jrMatch) {
    return {
      type: "R",
      opcode: "JR",
      rs: parseRegister(jrMatch[1]),
      raw: line.trim(),
      color,
    };
  }

  return null;
}

export function parseProgram(code: string): Instruction[] {
  const instructions: Instruction[] = [];
  const lines = code.split("\n");
  for (const [index, raw] of lines.entries()) {
    const line = raw.split("#", 1)[0].trim();
    if (!line || line.startsWith(".")) continue;
    const instruction = line.replace(/^[A-Za-z_][\w]*:\s*/, "");
    if (!instruction) continue;
    let instr: Instruction | null;
    try { instr = parseInstruction(instruction, instructions.length); }
    catch (error) { throw new Error(`Line ${index + 1}: ${error instanceof Error ? error.message : String(error)}`); }
    if (!instr) throw new Error(`Unsupported instruction on line ${index + 1}: ${line}`);
    instructions.push(instr);
  }
  return instructions;
}

function getDestRegister(instr: Instruction): string | null {
  if (!instr) return null;
  if (instr.opcode === "JAL") return "RA";
  if (instr.opcode === "SW" || instr.opcode === "BEQ" || instr.opcode === "BNE" || instr.opcode === "JR") return null;
  if (instr.type === "R") return instr.rd && instr.rd !== "ZERO" ? instr.rd : null;
  if (instr.type === "I" && (instr.opcode === "LW" || instr.opcode === "ADDI" || instr.opcode === "ANDI" || instr.opcode === "ORI" || instr.opcode === "SLTI")) return instr.rt && instr.rt !== "ZERO" ? instr.rt : null;
  return null;
}

function getSourceRegisters(instr: Instruction): string[] {
  if (!instr) return [];
  const sources: string[] = [];
  if (instr.rs) sources.push(instr.rs);
  
  // rt is a source register only for R-type, Store (SW), and Branches (BEQ/BNE)
  const rtIsSource = instr.type === "R" || 
                     instr.opcode === "SW" || 
                     instr.opcode === "BEQ" || 
                     instr.opcode === "BNE";
                     
  if (rtIsSource && instr.rt) {
    sources.push(instr.rt);
  }
  return sources;
}

export function simulatePipeline(
  instructions: Instruction[],
  options: {
    enableForwarding?: boolean;
    branchDelaySlot?: boolean;
    branchInEx?: boolean; // if true, branch resolved in EX (3 cycle penalty), else in ID (1 cycle penalty)
    detectStructural?: boolean;
  } = {}
): SimulationResult {
  const {
    enableForwarding = true,
    branchInEx = false,
  } = options;

  const hazards: HazardInfo[] = [];
  const cycles: CycleState[] = [];
  let stalls = 0;
  let flushes = 0;
  let forwardingCount = 0;
  const flushedInstructions = new Map<number, { flushCycle: number, flushStage: PipelineStage }>();

  // Pipeline state: instruction index → which cycle it enters each stage
  const instrStageStart: Map<number, { IF: number; ID: number; EX: number; MEM: number; WB: number }> = new Map();

  // Track which register was last written by which instruction and in which cycle
  const registerWrittenBy: Map<string, { instrIdx: number; stageComplete: number }> = new Map();

  let currentCycle = 1;
  const pipelineDiagram: string[][] = []; // [instructionIdx][cycleIdx] = stage name or ""

  // Initialize pipeline diagram
  for (let i = 0; i < instructions.length; i++) {
    pipelineDiagram.push([]);
  }

  // Simulate instruction by instruction
  let nextIFCycle = 1;

  for (let i = 0; i < instructions.length; i++) {
    const instr = instructions[i];
    const stageStart = {
      IF: nextIFCycle,
      ID: 0,
      EX: 0,
      MEM: 0,
      WB: 0,
    };

    // ID starts right after IF (normally)
    let idStart = stageStart.IF + 1;
    let exStart = idStart + 1;
    let needStall = false;
    let stallCycles = 0;

    // Check for hazards with previous instructions
    const sources = getSourceRegisters(instr);
    const destReg = getDestRegister(instr);

    // Use actual scheduled stages of the nearest non-flushed producer.
    // Model assumes split instruction/data memory and WB write before ID read.
    const dependencies: {src: string; index: number; stages: {IF:number;ID:number;EX:number;MEM:number;WB:number}; required: number}[] = [];
    if (!flushedInstructions.has(i)) {
      for (const src of new Set(sources)) {
        if (src === "ZERO") continue;
        for (let j=i-1; j>=0; j--) {
          const prev = instrStageStart.get(j);
          if (!prev || !prev.WB || getDestRegister(instructions[j]) !== src) continue;
          const isLoad = instructions[j].opcode === "LW";
          // Branches resolved in ID conservatively wait until WB.
          const needsId = !branchInEx && ["BEQ","BNE","JR"].includes(instr.opcode);
          const required = !enableForwarding || needsId ? prev.WB-idStart
            : (isLoad ? prev.MEM : prev.EX)+1-exStart;
          stallCycles = Math.max(stallCycles, required, 0);
          dependencies.push({src,index:j,stages:prev,required});
          break;
        }
      }
      for (const dep of dependencies) {
        const actualEX = exStart + stallCycles;
        const actualIDRead = idStart + stallCycles;
        if (dep.required > 0) {
          hazards.push({type:"RAW",sourceInstruction:dep.index,destInstruction:i,register:dep.src,
            cycleDetected:idStart,resolution:"STALL",description:`RAW dependency on $${dep.src}: wait for producer availability.`});
        }
        if (enableForwarding && actualIDRead < dep.stages.WB && actualEX <= dep.stages.WB &&
            !(!branchInEx && ["BEQ","BNE","JR"].includes(instr.opcode))) {
          const resolution = actualEX === dep.stages.EX+1 ? "FORWARD_EX_MEM" : "FORWARD_MEM_WB";
          forwardingCount++;
          hazards.push({type:"RAW",sourceInstruction:dep.index,destInstruction:i,register:dep.src,
            cycleDetected:actualEX,resolution,description:`Forward $${dep.src} to EX.`});
        }
      }
    }

    // Apply stalls
    if (stallCycles > 0) {
      stalls += stallCycles;
      idStart = idStart; // stays the same
      exStart = idStart + 1 + stallCycles;
    } else {
      exStart = idStart + 1;
    }

    // Branch handling
    if (!flushedInstructions.has(i) && (instr.opcode === "BEQ" || instr.opcode === "BNE" || instr.opcode === "J" || instr.opcode === "JR" || instr.opcode === "JAL")) {
      if (i < instructions.length - 1) {
        // Next instruction was already fetched
        if (branchInEx) {
          // Branch resolved in EX: 2 cycles wasted for the wrongly fetched instructions
          flushes += 2;
          flushedInstructions.set(i + 1, { flushCycle: exStart + 1, flushStage: "EX" });
          hazards.push({
            type: "CONTROL",
            sourceInstruction: i,
            destInstruction: i + 1,
            register: "",
            cycleDetected: exStart,
            resolution: "FLUSH",
            description: `Control Hazard: ${instr.raw} is a branch resolved in EX. instruction ${instructions[i+1].raw} flushed in EX stage.`,
          });
          if (i + 2 < instructions.length) {
            flushedInstructions.set(i + 2, { flushCycle: exStart + 1, flushStage: "ID" });
            hazards.push({
              type: "CONTROL",
              sourceInstruction: i,
              destInstruction: i + 2,
              register: "",
              cycleDetected: exStart,
              resolution: "FLUSH",
              description: `Control Hazard: ${instr.raw} is a branch resolved in EX. instruction ${instructions[i+2].raw} flushed in ID stage.`,
            });
          }
        } else {
          // Branch resolved in ID: 1 cycle wasted
          flushes += 1;
          flushedInstructions.set(i + 1, { flushCycle: idStart + 1, flushStage: "ID" });
          hazards.push({
            type: "CONTROL",
            sourceInstruction: i,
            destInstruction: i + 1,
            register: "",
            cycleDetected: idStart,
            resolution: "FLUSH",
            description: `Control Hazard: ${instr.raw} is a branch resolved in ID. instruction ${instructions[i+1].raw} flushed in ID stage.`,
          });
        }
      }
    }

    const memStart = exStart + 1;
    const wbStart = memStart + 1;

    stageStart.ID = idStart;
    stageStart.EX = exStart;
    stageStart.MEM = memStart;
    stageStart.WB = wbStart;

    // Cancel subsequent stages for flushed instructions
    const flushInfo = flushedInstructions.get(i);
    if (flushInfo) {
      if (flushInfo.flushStage === "ID") {
        stageStart.ID = flushInfo.flushCycle;
        stageStart.EX = 0;
        stageStart.MEM = 0;
        stageStart.WB = 0;
      } else if (flushInfo.flushStage === "EX") {
        stageStart.EX = flushInfo.flushCycle;
        stageStart.MEM = 0;
        stageStart.WB = 0;
      }
    }

    instrStageStart.set(i, stageStart);

    // Fill pipeline diagram
    for (let c = 0; c < wbStart + 5; c++) {
      if (pipelineDiagram[i] && c < pipelineDiagram[i].length) continue;
    }

    nextIFCycle = exStart - 1; // one issue per cycle; freeze younger fetch during stalls
  }

  // Build total cycles
  let maxCycle = 0;
  for (let i = 0; i < instructions.length; i++) {
    const stages = instrStageStart.get(i);
    if (stages && stages.WB > maxCycle) maxCycle = stages.WB;
  }

  // Fill pipeline diagram
  for (let i = 0; i < instructions.length; i++) {
    const stages = instrStageStart.get(i)!;
    const flushInfo = flushedInstructions.get(i);
    for (let c = 1; c <= maxCycle; c++) {
      let stage = "";
      if (c === stages.IF) stage = "IF";
      else if (c === stages.ID) {
        stage = (flushInfo?.flushStage === "ID" && c === flushInfo.flushCycle) ? "FLUSH" : "ID";
      }
      else if (c === stages.EX) {
        stage = (flushInfo?.flushStage === "EX" && c === flushInfo.flushCycle) ? "FLUSH" : "EX";
      }
      else if (c === stages.MEM) stage = "MEM";
      else if (c === stages.WB) stage = "WB";

      // Fill stalls
      if (!stage && c > stages.IF && c < stages.ID && (!flushInfo || c < flushInfo.flushCycle)) stage = "STALL";
      if (!stage && c > stages.ID && c < stages.EX && (!flushInfo || c < flushInfo.flushCycle)) stage = "STALL";

      pipelineDiagram[i].push(stage);
    }
  }

  // Build cycle-by-cycle state
  const forwardingPaths: ForwardingPath[] = [];
  for (const h of hazards) {
    if (h.resolution === "FORWARD_EX_MEM") {
      forwardingPaths.push({
        from: "EX/MEM",
        to: "ALU Input",
        register: h.register,
        instructionIdx: h.destInstruction,
      });
    } else if (h.resolution === "FORWARD_MEM_WB") {
      forwardingPaths.push({
        from: "MEM/WB",
        to: "ALU Input",
        register: h.register,
        instructionIdx: h.destInstruction,
      });
    }
  }

  for (let c = 1; c <= maxCycle; c++) {
    const cyclePipeline: (PipelineEntry | null)[] = [];
    const cycleHazards = hazards.filter(h => h.cycleDetected === c);
    const cycleForwarding = forwardingPaths.filter(f => {
      const stages = instrStageStart.get(f.instructionIdx);
      return stages && stages.EX === c;
    });

    for (let i = 0; i < instructions.length; i++) {
      const stages = instrStageStart.get(i)!;
      const flushInfo = flushedInstructions.get(i);
      let stage: PipelineStage = "";
      if (c === stages.IF) stage = "IF";
      else if (c === stages.ID) {
        stage = (flushInfo?.flushStage === "ID" && c === flushInfo.flushCycle) ? "FLUSH" : "ID";
      }
      else if (c === stages.EX) {
        stage = (flushInfo?.flushStage === "EX" && c === flushInfo.flushCycle) ? "FLUSH" : "EX";
      }
      else if (c === stages.MEM) stage = "MEM";
      else if (c === stages.WB) stage = "WB";
      else if (c > stages.IF && c < stages.ID && (!flushInfo || c < flushInfo.flushCycle)) stage = "STALL";
      else if (c > stages.ID && c < stages.EX && (!flushInfo || c < flushInfo.flushCycle)) stage = "STALL";

      if (stage) {
        cyclePipeline.push({ instruction: instructions[i], stage });
      } else {
        cyclePipeline.push(null);
      }
    }

    const stageDetails: Record<string, StageDetail | null> = {
      IF: null,
      ID: null,
      EX: null,
      MEM: null,
      WB: null,
    };

    // Active signals for this cycle
    const activeSignals: string[] = [];
    for (let i = 0; i < instructions.length; i++) {
      const entry = cyclePipeline[i];
      if (!entry) continue;

      const instr = entry.instruction;
      if (instr && ["IF", "ID", "EX", "MEM", "WB"].includes(entry.stage)) {
        const stageName = entry.stage;
        const signals: Record<string, string | number> = {};

        if (instr.type === "R") {
          signals.RegDst = 1;
          signals.ALUSrc = 0;
          signals.MemToReg = 0;
          signals.RegWrite = 1;
          signals.MemRead = 0;
          signals.MemWrite = 0;
          signals.Branch = 0;
          signals.ALUOp = "10";
        } else if (instr.opcode === "LW") {
          signals.RegDst = 0;
          signals.ALUSrc = 1;
          signals.MemToReg = 1;
          signals.RegWrite = 1;
          signals.MemRead = 1;
          signals.MemWrite = 0;
          signals.Branch = 0;
          signals.ALUOp = "00";
        } else if (instr.opcode === "SW") {
          signals.RegDst = "X";
          signals.ALUSrc = 1;
          signals.MemToReg = "X";
          signals.RegWrite = 0;
          signals.MemRead = 0;
          signals.MemWrite = 1;
          signals.Branch = 0;
          signals.ALUOp = "00";
        } else if (instr.opcode === "BEQ" || instr.opcode === "BNE") {
          signals.RegDst = "X";
          signals.ALUSrc = 0;
          signals.MemToReg = "X";
          signals.RegWrite = 0;
          signals.MemRead = 0;
          signals.MemWrite = 0;
          signals.Branch = 1;
          signals.ALUOp = "01";
        } else if (instr.opcode === "ADDI" || instr.opcode === "ANDI" || instr.opcode === "ORI" || instr.opcode === "SLTI") {
          signals.RegDst = 0;
          signals.ALUSrc = 1;
          signals.MemToReg = 0;
          signals.RegWrite = 1;
          signals.MemRead = 0;
          signals.MemWrite = 0;
          signals.Branch = 0;
          signals.ALUOp = "00";
        }

        if (stageName === "EX") {
          signals.ForwardA = "00";
          signals.ForwardB = "00";
          const fwdA = cycleForwarding.find(f => f.instructionIdx === i && f.register === instr.rs);
          if (fwdA) {
            signals.ForwardA = fwdA.from === "EX/MEM" ? "10" : "01";
          }
          const fwdB = cycleForwarding.find(f => f.instructionIdx === i && f.register === instr.rt);
          if (fwdB) {
            signals.ForwardB = fwdB.from === "EX/MEM" ? "10" : "01";
          }
        }

        stageDetails[stageName] = {
          instructionIdx: i,
          raw: instr.raw,
          color: instr.color,
          opcode: instr.opcode,
          signals,
        };
      }

      if (entry.stage === "IF") {
        activeSignals.push(`I${i}: PCWrite, InstMemRead`);
      } else if (entry.stage === "ID") {
        activeSignals.push(`I${i}: RegRead, CtrlDecode, SignExtend`);
      } else if (entry.stage === "EX") {
        activeSignals.push(`I${i}: ALUOp, RegDst=${entry.instruction?.type === "R" ? "1" : "0"}`);
      } else if (entry.stage === "MEM") {
        if (entry.instruction?.opcode === "LW") activeSignals.push(`I${i}: MemRead`);
        if (entry.instruction?.opcode === "SW") activeSignals.push(`I${i}: MemWrite`);
      } else if (entry.stage === "WB") {
        if (entry.instruction?.opcode !== "SW" && entry.instruction?.opcode !== "BEQ" && entry.instruction?.opcode !== "BNE") {
          activeSignals.push(`I${i}: RegWrite, MemToReg=${entry.instruction?.opcode === "LW" ? "1" : "0"}`);
        }
      }
    }

    cycles.push({
      cycle: c,
      pipeline: cyclePipeline,
      hazards: cycleHazards,
      forwardingPaths: cycleForwarding,
      registerState: {},
      activeSignals,
      pc: c - 1,
      stageDetails,
    });
  }

  const totalCycles = maxCycle;
  const cpi = instructions.length > 0 ? totalCycles / instructions.length : 0;

  let summary = `Simulation Complete!\n`;
  summary += `Instructions: ${instructions.length}\n`;
  summary += `Total Cycles: ${totalCycles}\n`;
  summary += `CPI: ${cpi.toFixed(2)}\n`;
  summary += `Stalls: ${stalls}\n`;
  summary += `Flushes: ${flushes}\n`;
  summary += `Forwarding Events: ${forwardingCount}\n`;
  summary += `Hazards Detected: ${hazards.length}\n`;
  if (hazards.length > 0) {
    summary += `\nHazard Details:\n`;
    hazards.forEach((h, idx) => {
      summary += `${idx + 1}. ${h.description}\n`;
    });
  }

  return {
    instructions,
    cycles,
    hazards,
    totalCycles,
    cpi,
    stalls,
    flushes,
    forwardingCount,
    pipelineDiagram,
    summary,
  };
}

export function generatePipelineTable(result: SimulationResult): string {
  let table = "| Cycle |";
  for (let i = 0; i < result.instructions.length; i++) {
    table += ` I${i} (${result.instructions[i].color}) |`;
  }
  table += "\n|-------|";
  for (let i = 0; i < result.instructions.length; i++) {
    table += "-------|";
  }
  table += "\n";

  for (let c = 0; c < result.totalCycles; c++) {
    table += `| ${c + 1} |`;
    for (let i = 0; i < result.instructions.length; i++) {
      const stage = result.pipelineDiagram[i]?.[c] || "";
      table += ` ${stage || "·"} |`;
    }
    table += "\n";
  }

  return table;
}

export function generateASCIIDatapath(): string {
  return `
                    ┌──────────────────────────────────────────────────────┐
                    │                    MIPS Datapath                      │
                    └──────────────────────────────────────────────────────┘

    PC ──→ ┌────────────┐   ┌──────┐   ┌─────┐   ┌──────┐   ┌──────┐
           │ Instruction│   │      │   │     │   │      │   │      │
           │  Memory    │──→│  ID  │──→│ EX  │──→│ MEM  │──→│  WB  │
           │            │   │      │   │     │   │      │   │      │
           └────────────┘   └──┬───┘   └──┬──┘   └──┬───┘   └──┬───┘
                               │          │          │          │
                          ┌────▼────┐ ┌───▼───┐ ┌───▼───┐ ┌───▼────┐
                          │Register │ │  ALU  │ │ Data  │ │RegFile │
                          │  File   │ │       │ │Memory │ │Write   │
                          └─────────┘ └───────┘ └───────┘ └────────┘

                          Control Unit generates:
                          RegDst | ALUSrc | MemToReg | RegWrite | MemRead | MemWrite | Branch | ALUOp1 | ALUOp0

    Forwarding Paths:
    ┌──────────────────────────────────────────────────────────┐
    │  EX/MEM ──→ ALU Input (Forward A/B)                     │
    │  MEM/WB ──→ ALU Input (Forward A/B)                     │
    └──────────────────────────────────────────────────────────┘

    Hazard Detection Unit:
    ┌──────────────────────────────────────────────────────────┐
    │  IF (I2).rs/rt == ID (I1).rt AND I1 is LW → STALL      │
    │  Branch taken → FLUSH                                    │
    └──────────────────────────────────────────────────────────┘`;
}
