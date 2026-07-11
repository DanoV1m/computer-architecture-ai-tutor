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
  "🎯 **ISA - The Contract Between Software and Hardware**\n\nImagine you're ordering food at a restaurant. You don't need to know how the kitchen works — you just need to know what's on the menu and how to order. The menu is the 'contract' between you and the kitchen.\n\nISA (Instruction Set Architecture) is exactly that — it's the menu of the processor. It tells the programmer:\n- What instructions the processor understands (ADD, SUB, LW, SW, BEQ...)\n- What registers are available ($t0-$t9, $s0-$s7, $zero, $ra...)\n- How memory is accessed (byte addressing, word alignment...)\n- What data types are supported (32-bit integers, floating point...)\n\nThe beauty of ISA is abstraction: the same ISA can be implemented by different hardware! A MIPS processor made by different companies can run the same program, even if their internal circuits are completely different.\n\nThink of it like USB — every USB device works with every USB port, regardless of who manufactured them. ISA is the 'USB standard' of processors.",

  "🔧 **ISA Engineering Details**\n\nThe ISA defines:\n\n1. **Instruction Format**: How bits are arranged in an instruction\n   - R-type: [opcode(6)][rs(5)][rt(5)][rd(5)][shamt(5)][funct(6)]\n   - I-type: [opcode(6)][rs(5)][rt(5)][immediate(16)]\n   - J-type: [opcode(6)][address(26)]\n\n2. **Registers**: 32 general-purpose registers ($0-$31)\n   - $zero: always 0 (hardwired)\n   - $at: assembler temporary\n   - $v0-$v1: return values\n   - $a0-$a3: arguments\n   - $t0-$t9: temporaries\n   - $s0-$s7: saved\n   - $gp, $sp, $fp, $ra: special purpose\n\n3. **Memory Model**: Byte-addressable, Big-endian or little-endian, Word = 4 bytes\n\n4. **Instruction Categories**:\n   - Arithmetic: ADD, SUB, AND, OR, SLT\n   - Memory: LW, SW, LB, SB\n   - Control: BEQ, BNE, J, JAL, JR\n   - Immediate: ADDI, ANDI, ORI, SLTI\n\nThe ISA is the boundary between what the compiler needs to know and what the hardware designer is free to change.",

  "🎬 **ISA in Action**\n\nStep 1: Programmer writes → ADD $t0, $t1, $t2\nStep 2: Assembler translates → 012A4020 (machine code)\nStep 3: Processor fetches → 32 bits from Instruction Memory\nStep 4: Control Unit decodes → opcode=0, funct=32 → ADD\nStep 5: Register File reads → $t1 and $t2\nStep 6: ALU computes → $t1 + $t2\nStep 7: Result written → $t0\n\nEach of these steps is defined by the ISA contract!",

  "| Component | ISA Specification | Hardware Implementation Freedom |\n|-----------|------------------|-------------------------------|\n| Instructions | ADD, SUB, LW, SW... | How ALU is built |\n| Registers | 32 × 32-bit | Register file design |\n| Memory | Byte-addressable | Cache hierarchy |\n| Formats | R, I, J types | Decoder design |\n| Addressing | Base+displacement | Address calculation |",

  "┌─────────────────────────────────────────┐\n│              ISA BOUNDARY               │\n│    (What programmer sees)               │\n├─────────────────────────────────────────┤\n│  Instructions │ Registers │ Memory      │\n├─────────────────────────────────────────┤\n│         Hardware Implementation          │\n│  (How designer builds it)               │\n│  Datapath │ Control │ Pipeline          │\n└─────────────────────────────────────────┘",

  "ISA → Control Signal Mapping:\n\nADD: RegDst=1, ALUSrc=0, MemToReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10\nSUB: RegDst=1, ALUSrc=0, MemToReg=0, RegWrite=1, MemRead=0, MemWrite=0, Branch=0, ALUOp=10\nLW:  RegDst=0, ALUSrc=1, MemToReg=1, RegWrite=1, MemRead=1, MemWrite=0, Branch=0, ALUOp=00\nSW:  RegDst=X, ALUSrc=1, MemToReg=X, RegWrite=0, MemRead=0, MemWrite=1, Branch=0, ALUOp=00\nBEQ: RegDst=X, ALUSrc=0, MemToReg=X, RegWrite=0, MemRead=0, MemWrite=0, Branch=1, ALUOp=01",

  [
    { q: "What is the difference between ISA and microarchitecture?", level: "Easy", answer: "ISA is the contract/interface (what instructions exist), microarchitecture is how it's implemented (pipeline, cache, etc.)" },
    { q: "Why can the same ISA have different implementations?", level: "Medium", answer: "ISA only defines behavior, not implementation. Intel and AMD both implement x86 but with different internal designs." },
    { q: "Why is $zero always 0 in MIPS? What happens if you try to write to it?", level: "Hard", answer: "It's hardwired to 0 in hardware. Writes are discarded. This simplifies many operations (MOVE = ADD $zero, BLT = SLT + BNE)." },
    { q: "If MIPS has no NOT instruction, how do you negate a register?", level: "Exam", answer: "NOR $t0, $t1, $zero (since A NOR 0 = NOT A). This is why NOR is included in the ISA." },
  ],
  ["ISA → Assembly → Machine Language", "ISA → Control Unit → Control Signals", "ISA → Datapath → Single/Multi Cycle CPU"]
);

const PIPELINE_CONTENT = makeContent(
  "🚇 **Pipeline - The Assembly Line**\n\nImagine a car factory. Instead of one person building an entire car from scratch (taking 5 days), you have 5 stations:\n- Station 1: Frame\n- Station 2: Engine\n- Station 3: Paint\n- Station 4: Interior\n- Station 5: Testing\n\nNow each station works simultaneously! A new car starts every day instead of every 5 days. After the pipeline fills up (5 days), one car is completed EVERY DAY.\n\nThat's exactly what a processor pipeline does:\n- Stage 1: IF (Instruction Fetch) — get the instruction\n- Stage 2: ID (Instruction Decode) — figure out what to do\n- Stage 3: EX (Execute) — do the calculation\n- Stage 4: MEM (Memory Access) — read/write memory if needed\n- Stage 5: WB (Write Back) — write result to register\n\nWithout pipeline: 1 instruction takes 5 cycles.\nWith pipeline: After filling, 1 instruction completes EVERY cycle!\n\nThe catch? Sometimes an instruction needs a result that the previous instruction hasn't finished computing yet. That's a HAZARD!",

  "🔧 **Pipeline Engineering**\n\nThe 5-stage MIPS pipeline:\n\n1. **IF (Instruction Fetch)**: PC → Instruction Memory, PC = PC + 4, Write to IF/ID pipeline register\n\n2. **ID (Instruction Decode)**: Read IF/ID register, Control Unit generates control signals, Register File read (rs, rt), Sign-extend immediate, Write to ID/EX pipeline register\n\n3. **EX (Execute)**: ALU computes result\n   - R-type: ALU(rs, rt)\n   - I-type ALU: ALU(rs, sign-extended imm)\n   - LW/SW: ALU(rs, sign-extended imm) = address\n   - BEQ: ALU(rs - rt), Zero detect\n   Write to EX/MEM pipeline register\n\n4. **MEM (Memory Access)**: For LW: Data Memory[ALU result] → read. For SW: Data Memory[ALU result] ← rt. Write to MEM/WB pipeline register\n\n5. **WB (Write Back)**: For R-type: ALU result → Register[rd]. For LW: Memory data → Register[rt]\n\nPipeline registers (IF/ID, ID/EX, EX/MEM, MEM/WB) carry data and control signals between stages.",

  "🎬 **Pipeline Animation - 4 Instructions**\n\n🟥 ADD  🟩 SUB  🟦 LW  🟨 SW\n\nCycle 1: 🟥IF\nCycle 2: 🟥ID  🟩IF\nCycle 3: 🟥EX  🟩ID  🟦IF\nCycle 4: 🟥MEM 🟩EX  🟦ID  🟨IF\nCycle 5: 🟥WB  🟩MEM 🟦EX  🟨ID\nCycle 6:       🟩WB  🟦MEM 🟨EX\nCycle 7:             🟦WB  🟨MEM\nCycle 8:                   🟨WB\n\nTotal: 8 cycles for 4 instructions (ideal CPI = 5/4 ≈ 1.25)\nWithout pipeline: 20 cycles (5 × 4)\nSpeedup: 20/8 = 2.5×",

  "| Cycle | 🟥 ADD | 🟩 SUB | 🟦 LW | 🟨 SW |\n|-------|--------|--------|-------|-------|\n| 1     | IF     |        |       |       |\n| 2     | ID     | IF     |       |       |\n| 3     | EX     | ID     | IF    |       |\n| 4     | MEM    | EX     | ID    | IF    |\n| 5     | WB     | MEM    | EX    | ID    |\n| 6     |        | WB     | MEM   | EX    |\n| 7     |        |        | WB    | MEM   |\n| 8     |        |        |       | WB    |",

  "    ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐\n    │ IF  │→│ ID  │→│ EX  │→│ MEM │→│ WB  │\n    └──┬──┘  └──┬──┘  └──┬──┘  └──┬──┘  └──┬──┘\n       │        │        │        │        │\n  InstMem   RegFile    ALU    DataMem   RegFile\n  PC+4     CtrlUnit   MUXes   MemR/W    MUX\n           SignExt\n\n  Pipeline Registers:\n  IF/ID ─── ID/EX ─── EX/MEM ─── MEM/WB",

  "Per-Cycle Signal Tracking:\n\nCycle 1: IF → PCWrite=1, InstMemRead=1\nCycle 2: ID+IF → RegRead=1, CtrlDecode, SignExtend, PCWrite=1\nCycle 3: EX+ID+IF → ALUOp=10(R-type), RegDst=1, RegRead, PCWrite\nCycle 4: MEM+EX+ID+IF → MemRead=0, MemWrite=0, ALUOp, RegRead, PCWrite\nCycle 5: WB+MEM+EX+ID → RegWrite=1, MemToReg=0, MemRead=0, ALUOp\nCycle 6: WB+MEM+EX → RegWrite=1, MemToReg=0\nCycle 7: WB+MEM → RegWrite=1\nCycle 8: WB → RegWrite=1",

  [
    { q: "What is the ideal CPI of a perfect 5-stage pipeline?", level: "Easy", answer: "1.0 — one instruction completes per cycle after pipeline is full" },
    { q: "Why do we need pipeline registers between stages?", level: "Medium", answer: "To hold intermediate values so the next stage can use them while the current stage works on a new instruction" },
    { q: "What is the speedup of pipelining 5 stages over single-cycle, assuming no hazards?", level: "Hard", answer: "Theoretical speedup = number of stages = 5. But pipeline overhead (register delay) reduces it slightly." },
    { q: "If a pipeline has k stages and each stage takes Δt time, what's the throughput with and without pipelining for n instructions?", level: "Exam", answer: "Without: n × k × Δt. With: (k + n - 1) × Δt. Speedup = nk/(k+n-1), approaches k for large n." },
  ],
  ["Pipeline → CPI → Performance", "Pipeline → Hazards → Stalls → Forwarding", "Pipeline → Pipeline Registers → Control Signals"]
);

const DATA_HAZARDS_CONTENT = makeContent(
  "🔗 **Data Hazards - The Dependency Problem**\n\nImagine you're cooking and a recipe says 'use the sauce from step 1.' But step 1 isn't done yet! You have to wait.\n\nData hazards happen when an instruction needs a result that a previous instruction hasn't produced yet.\n\n**Three types:**\n\n1. **RAW (Read After Write)** — The most common! 'I need to READ a value that was just WRITTEN.' Example: ADD writes $t0, then SUB needs $t0.\n\n2. **WAR (Write After Read)** — Rare in simple pipelines. 'I need to WRITE to a register that someone is still READING.' Happens in out-of-order execution.\n\n3. **WAW (Write After Write)** — Also rare. 'Two instructions WRITE to the same register, and they might finish in the wrong order.'\n\nRAW is the one you'll see 99% of the time in a standard 5-stage pipeline.",

  "🔧 **Data Hazard Engineering**\n\n**RAW Hazard Detection:**\nThe Hazard Detection Unit checks during ID stage:\n- If the instruction in EX will write to a register (RegWrite=1)\n- AND that register matches one of the current instruction's source registers\n- THEN: RAW hazard exists\n\n**Solutions:**\n1. **Stall (Bubble)**: Insert NOP cycles. Load-use: 1 stall with forwarding, 2 stalls without.\n\n2. **Forwarding (Bypassing)**: Route data from pipeline registers directly to ALU inputs.\n   - EX/MEM pipeline register → ALU input\n   - MEM/WB pipeline register → ALU input\n\n3. **Code Scheduling**: Reorder instructions to separate dependent ones.\n\n**Forwarding Conditions:**\nEX hazard: if (EX/MEM.RegWrite AND EX/MEM.Rd == ID/EX.Rs) → ForwardA = 10\nMEM hazard: if (MEM/WB.RegWrite AND MEM/WB.Rd == ID/EX.Rs) → ForwardA = 01\n\n**Load-Use Hazard**: Special case — forwarding can't fully resolve it because data isn't ready until end of MEM stage but needed at start of EX stage. Must stall 1 cycle then forward.",

  "🎬 **Data Hazard Animation**\n\n🟥 ADD $t0, $t1, $t2    (writes $t0)\n🟩 SUB $t3, $t0, $t4    (reads $t0 - HAZARD!)\n\nWithout Forwarding:\nCycle: 1    2    3    4    5    6    7    8\n🟥:   IF   ID   EX   MEM  WB\n🟩:        IF   ID   ··   ··   EX   MEM  WB\n                    STALL STALL\n\nWith Forwarding:\nCycle: 1    2    3    4    5    6\n🟥:   IF   ID   EX   MEM  WB\n🟩:        IF   ID   EX   MEM  WB\n                      ↑\n                   Forward from EX/MEM → ALU input\n\nLoad-Use (LW then ADD):\n🟥 LW $t0, 0($t1)     (writes $t0 in MEM stage)\n🟩 ADD $t2, $t0, $t3  (needs $t0)\n\nCycle: 1    2    3    4    5    6    7\n🟥:   IF   ID   EX   MEM  WB\n🟩:        IF   ID   ··   EX   MEM  WB\n                      STALL  (forward from MEM/WB → EX)",

  "| Distance | With Forwarding | Without Forwarding |\n|----------|----------------|-------------------|\n| 1 instr (LW) | 1 stall + forward | 2 stalls |\n| 1 instr (ALU) | Forward EX/MEM | 2 stalls |\n| 2 instr | Forward MEM/WB | 1 stall |\n| 3+ instr | No hazard | No hazard |",

  "Forwarding Paths:\n\n    EX/MEM Register ──────────┐\n         │                    │\n         ▼                    ▼\n       MEM stage    ┌─────────────────┐\n                    │   ALU Input     │\n                    │   MUX           │\n    MEM/WB Register─│ ForwardA, FwdB  │\n         │          └─────────────────┘\n         ▼\n       WB stage\n\nStall (Bubble):\n\n    IF   ID   EX   MEM   WB\n    ┌────┐ ┌────┐ ┌────┐ ┌────┐ ┌────┐\n    │ I2 │→│ I1 │→│NOP │→│ I1 │→│ I1 │\n    └────┘ └────┘ └────┘ └────┘ └────┘\n                   BUBBLE",

  "Hazard Detection Signals:\n\nWhen RAW hazard detected:\n- PCWrite = 0 (don't advance PC)\n- IF/IDWrite = 0 (don't update pipeline register)\n- ID/EX control = 0 (insert bubble: NOP)\n\nForwarding MUX control:\n- ForwardA = 00: Read from Register File (no hazard)\n- ForwardA = 10: Read from EX/MEM pipeline register\n- ForwardA = 01: Read from MEM/WB pipeline register\n- ForwardB = same encoding for second ALU input",

  [
    { q: "Which data hazard is most common in a 5-stage in-order pipeline?", level: "Easy", answer: "RAW (Read After Write)" },
    { q: "Why can't forwarding solve load-use hazards without a stall?", level: "Medium", answer: "Because the LW instruction doesn't have the data until the end of MEM stage, but the dependent instruction needs it at the beginning of EX stage." },
    { q: "In a pipeline with forwarding, how many stall cycles are needed for LW followed by ADD using the loaded value?", level: "Hard", answer: "1 stall cycle. After 1 stall, the data is available from MEM/WB for forwarding." },
    { q: "Design the forwarding unit logic for a 5-stage pipeline.", level: "Exam", answer: "ForwardA=10 if EX/MEM.RegWrite && EX/MEM.Rd==ID/EX.Rs && Rd≠0; ForwardA=01 if MEM/WB.RegWrite && MEM/WB.Rd==ID/EX.Rs && Rd≠0 && !(EX/MEM.RegWrite && EX/MEM.Rd==ID/EX.Rs); Same for ForwardB with Rt" },
  ],
  ["Data Hazards → Forwarding → Pipeline Performance", "RAW → Register Dependencies → Pipeline Registers", "Load-Use → Stalls → CPI Degradation"]
);

const FORWARDING_CONTENT = makeContent(
  "➡️ **Forwarding - The Shortcut**\n\nImagine you're in line at a bakery. You order bread, and the person behind you also wants to order a sandwich with your bread. Normally, they'd have to wait until you receive your bread, take it, and then give it to them. That's silly!\n\nWhat if instead, the baker could just hand the bread directly to the sandwich maker? That's forwarding!\n\nIn the pipeline, instead of waiting for an instruction to write its result back to the register file (WB stage), we take the result from an earlier stage (EX/MEM or MEM/WB pipeline register) and 'forward' it directly to the ALU input where it's needed.\n\n**Key insight**: Forwarding doesn't eliminate hazards. The hazard still exists. Forwarding just resolves it without stalling (except for load-use, which still needs 1 stall).",

  "🔧 **Forwarding Unit Engineering**\n\nThe Forwarding Unit sits between pipeline stages and controls MUXes at the ALU inputs.\n\n**Two forwarding paths:**\n1. EX/MEM → EX stage (data from the previous instruction's EX result)\n2. MEM/WB → EX stage (data from two instructions ago's WB result)\n\n**Forwarding Unit Logic:**\n\nFor ALU Input A (rs):\nif (EX/MEM.RegWrite && EX/MEM.RegisterRd != 0 && EX/MEM.RegisterRd == ID/EX.RegisterRs)\n    ForwardA = 2  // Select EX/MEM.ALUResult\nelse if (MEM/WB.RegWrite && MEM/WB.RegisterRd != 0 && MEM/WB.RegisterRd == ID/EX.RegisterRs)\n    ForwardA = 1  // Select MEM/WB data\nelse\n    ForwardA = 0  // Select from Register File\n\nSame logic for ForwardB (rt).\n\n**Important checks:**\n- RegisterRd != 0: Don't forward from $zero\n- EX/MEM has priority over MEM/WB: More recent result wins\n\n**Double data hazard:** If both EX/MEM and MEM/WB want to forward to the same source, EX/MEM wins (more recent instruction).",

  "🎬 **Forwarding Animation**\n\n🟥 ADD $t0, $t1, $t2    (writes $t0)\n🟩 SUB $t3, $t0, $t4    (reads $t0)\n🟦 AND $t5, $t0, $t6    (reads $t0)\n\nWith Forwarding:\n\nCycle 1: 🟥IF\nCycle 2: 🟥ID  🟩IF\nCycle 3: 🟥EX  🟩ID  🟦IF\nCycle 4: 🟥MEM 🟩EX  🟦ID\n         │         ↑\n         └─────────┘  FORWARD! EX/MEM → ALU input for 🟩\nCycle 5: 🟥WB  🟩MEM 🟦EX\n                  │     ↑\n                  └─────┘  FORWARD! MEM/WB → ALU input for 🟦\n\nNo stalls needed! Both hazards resolved by forwarding.",

  "| Situation | ForwardA | ForwardB | Source |\n|-----------|----------|----------|--------|\n| No hazard | 00 | 00 | Register File |\n| EX/MEM matches Rs | 10 | - | EX/MEM.ALUResult |\n| EX/MEM matches Rt | - | 10 | EX/MEM.ALUResult |\n| MEM/WB matches Rs | 01 | - | MEM/WB data |\n| MEM/WB matches Rt | - | 01 | MEM/WB data |\n| Both match | 10 > 01 | 10 > 01 | EX/MEM wins |",

  "Forwarding Path Diagram:\n\n                    EX/MEM Register\n                    ┌──────────────┐\n                    │ ALUResult    │────┐\n                    │ WriteData    │    │ Forward A/B\n                    │ RegRd        │    │ MUX control\n                    └──────────────┘    │\n                                        ▼\n    ID/EX           ┌──────────────────────────┐\n    ┌──────────┐    │      ALU                  │\n    │ RegRs ───┼───→│ Input A MUX               │\n    │ RegRt ───┼───→│ Input B MUX               │\n    │ Imm      │    │         │                 │\n    │ Control  │    │      Result               │\n    └──────────┘    └──────────────────────────┘\n                                        ▲\n                    ┌──────────────┐    │\n                    │ ALUResult    │────┘ Forward A/B\n                    │ ReadData     │    MUX control\n                    │ RegRd        │\n                    └──────────────┘\n                    MEM/WB Register",

  "Forwarding MUX Selection:\n\nForwardA/B = 00 → Select Register File output\nForwardA/B = 10 → Select EX/MEM.ALUResult\nForwardA/B = 01 → Select MEM/WB.ALUResult or MEM/WB.ReadData\n\nHazard Detection Unit additional logic:\nif (ID/EX.MemRead && (ID/EX.Rt == IF/ID.Rs || ID/EX.Rt == IF/ID.Rt)):\n    Stall = 1, ForwardA = 00, ForwardB = 00\n\nWhen Stall=1:\n    PCWrite = 0, IF/IDWrite = 0, ID/EX = bubble (NOP)",

  [
    { q: "Why is EX/MEM forwarding given priority over MEM/WB?", level: "Medium", answer: "Because EX/MEM has the most recent value. If both want to forward to the same register, the later instruction's result should be used." },
    { q: "Can forwarding completely eliminate all stalls?", level: "Hard", answer: "No. Load-use hazards still require 1 stall cycle because the data isn't available until the end of MEM stage, but needed at the beginning of EX." },
    { q: "What happens if we forward from $zero (register 0)?", level: "Easy", answer: "We don't! The forwarding logic explicitly checks Rd != 0 because $zero is hardwired to 0." },
  ],
  ["Forwarding → Data Hazards → RAW", "Forwarding → Pipeline Registers → EX/MEM, MEM/WB", "Forwarding → Hazard Detection Unit → Stalls"]
);

const STALLS_CONTENT = makeContent(
  "🫧 **Stalls (Bubbles) - The Wait**\n\nImagine you're in a drive-through and the car in front of you hasn't gotten their food yet. You can't move forward. You just have to wait. That's a stall.\n\nIn the pipeline, when an instruction can't proceed because it's waiting for data or a resource, we insert a 'bubble' (NOP). The pipeline stage literally does nothing for one cycle.\n\n**When do we stall?**\n1. **Load-Use Hazard**: LW followed by instruction using the loaded register. Even with forwarding, 1 stall.\n2. **Without Forwarding**: Any RAW hazard requires stalls.\n3. **Structural Hazard**: Two instructions need the same resource.\n\n**How does the hardware create a stall?**\n- Sets control signals in ID/EX to 0 (creating a NOP)\n- Prevents PC from updating (PCWrite = 0)\n- Prevents IF/ID from updating (IF/IDWrite = 0)\n\nThe instruction in IF and ID stages 'freeze' for one cycle.",

  "🔧 **Stall Engineering**\n\nHazard Detection Unit for Stalls:\n\nStall condition (Load-Use):\nif (ID/EX.MemRead == 1) AND (ID/EX.RegisterRt == IF/ID.RegisterRs OR ID/EX.RegisterRt == IF/ID.RegisterRt)\nthen: Stall = 1\n\nWhen Stall = 1:\n1. PC ← PC (don't increment)\n2. IF/ID ← IF/ID (don't update)\n3. ID/EX ← 0 (insert bubble: all control signals = 0)\n\nThis effectively:\n- Freezes the instruction in IF\n- Freezes the instruction in ID\n- Inserts a NOP in EX stage\n- Allows the LW instruction in MEM to complete\n\nAfter 1 cycle, the LW data is available in MEM/WB, and forwarding can deliver it.\n\n**Impact on CPI:** Each stall cycle adds 1 to the total cycle count.\nCPI = Total Cycles / Instructions = (Ideal Cycles + Stall Cycles) / Instructions\nIf 20% of instructions cause a 1-cycle stall: CPI = 1.0 + 0.2 = 1.2",

  "🎬 **Stall Animation**\n\n🟥 LW $t0, 0($t1)    (writes $t0 in MEM stage)\n🟩 ADD $t2, $t0, $t3  (needs $t0 - LOAD-USE!)\n\nCycle 1: 🟥IF\nCycle 2: 🟥ID  🟩IF\nCycle 3: 🟥EX  🟩ID   ← Hazard detected!\nCycle 4: 🟥MEM ··(b)  🟩ID(frozen)  ← Bubble inserted\nCycle 5: 🟥WB  🟩EX   ← Data forwarded from MEM/WB\nCycle 6:      🟩MEM\nCycle 7:      🟩WB\n\nThe ··(b) is the bubble (NOP). The pipeline wasted one cycle but now the data is available.",

  "| Cycle | 🟥 LW | 🟩 ADD | Bubble |\n|-------|-------|--------|--------|\n| 1     | IF    |        |        |\n| 2     | ID    | IF     |        |\n| 3     | EX    | ID     |        |\n| 4     | MEM   | ID ⏸️  | ··NOP  |  ← Stall!\n| 5     | WB    | EX⬅️   |        |  ← Forward\n| 6     |       | MEM    |        |\n| 7     |       | WB     |        |",

  "Stall Visualization:\n\nCycle 3:         Cycle 4:              Cycle 5:\n┌──────┐        ┌──────┐              ┌──────┐\n│ LW   │        │ LW   │              │ LW   │\n│  EX  │──→     │ MEM  │──→           │  WB  │\n├──────┤        ├──────┤              ├──────┤\n│ ADD  │        │ ADD  │  ⏸️ FROZEN   │ ADD  │\n│  ID  │        │  ID  │              │  EX  │⬅️ Forward\n├──────┤        ├──────┤              └──────┘\n│ next │        │BUBBLE│\n│  IF  │        │ NOP  │\n└──────┘        └──────┘",

  "Stall Signal Control:\n\nNormal: PCWrite = 1, IF/IDWrite = 1, ID/EX = decoded signals\nDuring Stall: PCWrite = 0, IF/IDWrite = 0, ID/EX = 0 (NOP bubble)\nStall detected by: ID/EX.MemRead && (ID/EX.Rt == IF/ID.Rs || ID/EX.Rt == IF/ID.Rt)\nAfter Stall: Normal operation resumes, Forwarding kicks in from MEM/WB",

  [
    { q: "How many stall cycles for load-use hazard with forwarding?", level: "Easy", answer: "1 stall cycle, then data can be forwarded from MEM/WB" },
    { q: "What signal changes does the hazard detection unit make during a stall?", level: "Medium", answer: "PCWrite=0, IF/IDWrite=0, and ID/EX control signals set to 0 (NOP bubble)" },
    { q: "If 30% of instructions are LW and 50% of those are followed by a dependent instruction, what is the CPI with forwarding?", level: "Hard", answer: "CPI = 1.0 + 0.30 × 0.50 × 1 = 1.15" },
  ],
  ["Stalls → CPI → Performance", "Stalls → Hazard Detection → Forwarding", "Stalls → Bubbles → Pipeline Efficiency"]
);

const FLUSH_CONTENT = makeContent(
  "🗑️ **Flush - Starting Over**\n\nImagine you're driving and your GPS recalculates because you took a wrong turn. The instructions it gave you for the wrong route are thrown away, and new instructions are loaded.\n\nIn a pipeline, when a branch is taken, the instructions already fetched after the branch are wrong! They were fetched assuming the branch wouldn't be taken. We need to 'flush' (delete) them and start fetching from the correct address.\n\n**When does a flush happen?**\n1. Branch taken\n2. Jump instruction\n3. Exception/Interrupt\n\n**How many instructions are flushed?**\n- Branch resolved in ID: 1 instruction flushed\n- Branch resolved in EX: 2 instructions flushed",

  "🔧 **Flush Engineering**\n\nBranch in ID (1 cycle penalty):\n- The instruction in IF is wrong\n- Set IF/ID control signals to 0 (convert to NOP)\n- PC ← branch target address\n\nBranch in EX (2 cycle penalty):\n- Instructions in IF and ID are wrong\n- Set IF/ID and ID/EX control signals to 0\n- PC ← branch target address\n\nHardware:\nif (BranchTaken) {\n    IF/ID = 0  // Flush instruction in IF\n    if (BranchInEX) ID/EX = 0  // Also flush instruction in ID\n    PC = BranchTarget\n}\n\n**Impact:**\n- Each flush wastes 1-2 cycles\n- If 20% branches, 60% taken:\n  - ID resolution: CPI penalty = 0.20 × 0.60 × 1 = 0.12\n  - EX resolution: CPI penalty = 0.20 × 0.60 × 2 = 0.24",

  "🎬 **Flush Animation - Branch Taken**\n\n🟥 BEQ $t0, $t1, target   (branch TAKEN!)\n🟩 ADD $t2, $t3, $t4      (WRONG - fetched assuming not taken)\n\nBranch resolved in ID:\n\nCycle 1: 🟥IF\nCycle 2: 🟥ID  🟩IF     ← Branch resolved! Taken!\nCycle 3: 🟥EX  🗑️NOP     ← 🟩 FLUSHED! Target fetched.\nCycle 4: 🟥MEM 🎯target_IF\nCycle 5: 🟥WB  🎯target_ID\n\nThe 🟩 instruction was wrong and got flushed (replaced with NOP).",

  "| Cycle | 🟥 BEQ | 🟩 ADD (wrong) | 🎯 Target |\n|-------|--------|----------------|-----------|\n| 1     | IF     |                |           |\n| 2     | ID     | IF             |           |\n| 3     | EX     | 🗑️ FLUSH → NOP | IF        |\n| 4     | MEM    |                | ID        |\n| 5     | WB     |                | EX        |",

  "Branch Flush:\n\n    ┌──────┐    ┌──────┐    ┌──────┐\n    │ BEQ  │    │ BEQ  │    │ BEQ  │\n    │  ID  │──→ │  EX  │──→ │  MEM │\n    ├──────┤    ├──────┤    └──────┘\n    │ ADD  │    │ 🗑️   │\n    │  IF  │    │ FLUSH│\n    └──────┘    └──────┘    ┌──────┐\n                            │TARGET│\n                            │  IF  │\n                            └──────┘",

  "Flush Signal Control:\n\nWhen Branch Taken:\n  PCSrc = 1 → MUX selects branch target\n  IF/ID.Flush = 1 → pipeline register cleared (NOP)\n  If branch in EX: ID/EX.Flush = 1 → also cleared\n\nBranch detection:\n  Zero = ALU result is 0 (for BEQ) or non-zero (for BNE)\n  Branch = control signal indicates branch instruction\n  BranchTaken = Branch AND (Zero for BEQ OR NOT Zero for BNE)",

  [
    { q: "How many cycles wasted when branch is taken and resolved in ID?", level: "Easy", answer: "1 cycle — the instruction in IF is flushed" },
    { q: "Why is it better to resolve branches in ID rather than EX?", level: "Medium", answer: "ID only flushes 1 instruction (1 cycle penalty), EX flushes 2 instructions (2 cycle penalty)" },
    { q: "How does branch prediction reduce flush penalties?", level: "Hard", answer: "By predicting direction and target in IF, we fetch the correct instruction. Only mispredictions cause flushes." },
  ],
  ["Flush → Control Hazards → Branch Prediction", "Flush → Pipeline Registers → Control Signals", "Flush → CPI → Performance"]
);

const BRANCHES_CONTENT = makeContent(
  "🌿 **Branches - The Fork in the Road**\n\nImagine you're driving and reach a fork. You need to decide: left or right? But what if you can't see the sign until you're right at the fork? You'd have to slow down and wait.\n\nIn a pipeline, branches are forks. The processor doesn't know which way to go until it evaluates the branch condition. But it's already fetched the next instruction! If the branch is taken, that instruction is wrong.\n\n**Branch Prediction** is like guessing which way the fork goes based on past experience:\n- 'This road always goes left' → Always predict not taken\n- 'Last time I went left' → Predict based on last time\n- '90% of loops go back' → Predict backwards branches as taken\n\nThe goal: minimize mispredictions (misprediction = flush = wasted cycles).",

  "🔧 **Branch Engineering**\n\n**Branch Resolution Points:**\n1. In EX stage (simple): Compare in ALU, 2 cycles wasted on taken\n2. In ID stage (optimized): Dedicated comparator, 1 cycle wasted\n3. In IF stage (with prediction): 0 cycles if correct, flush if wrong\n\n**Branch Prediction Strategies:**\n1. Predict Not Taken: Simple, 0 cost for not-taken, flush for taken\n2. 1-bit Predictor: Remember last outcome. Problem: inner loop mispredicts twice\n3. 2-bit Predictor: Need 2 consecutive misses to change. Better for loops.\n4. Branch Target Buffer (BTB): Cache of branch targets\n\n**Delayed Branch**: The instruction after the branch (delay slot) is ALWAYS executed. Compiler fills it with useful independent instruction.",

  "🎬 **Branch Prediction Animation**\n\nBEQ $t0, $zero, loop  (backwards - likely TAKEN)\n\nAlways Not Taken:\nCycle: 1    2    3    4    5    6    7\nBEQ:   IF   ID   EX   MEM  WB\nnext:       IF   ID   🗑️FLUSH     ← Wrong!\ntarget:                IF   ID   EX   MEM  WB\nLost: 2 cycles\n\n2-bit Predictor (predicts taken):\nCycle: 1    2    3    4    5\nBEQ:   IF   ID   EX   MEM  WB\ntarget:     IF   ID   EX   MEM  WB\nNo flush! Correct prediction!",

  "| Strategy | Taken Cost | Not-Taken Cost | Hardware |\n|----------|-----------|----------------|----------|\n| Resolve in EX | 2 cycles | 0 cycles | None |\n| Resolve in ID | 1 cycle | 0 cycles | Comparator |\n| Predict Not Taken | 2 cycles | 0 cycles | None |\n| Predict Taken | 0 cycles | 2 cycles | None |\n| 1-bit BHT | 0 or 2* | 0 or 2* | 1 bit/branch |\n| 2-bit BHT | 0 or 2* | 0 or 2* | 2 bits/branch |",

  "2-bit Saturating Counter:\n\n        ┌──────────┐\n    00  │ Strongly │──── miss ────→ 00\n        │ Not Taken│     hit       ↑\n        └────┬─────┘               │\n        hit  │                  miss│\n             ↓                      │\n        ┌──────────┐            ┌───┴──────┐\n    01  │ Weakly   │──miss──→  │ Weakly   │ 11\n        │ Not Taken│           │ Taken    │\n        └──────────┘           └────┬─────┘\n                                    │ hit\n                                    ↓\n                               ┌──────────┐\n                           11 │ Strongly │\n                               │ Taken    │\n                               └──────────┘",

  "Branch Control Signals:\n\nBEQ: ALUOp=01, Branch=1\nBNE: ALUOp=01, Branch=1\nBranchTaken = Branch AND Zero (BEQ) or NOT Zero (BNE)\n\nWhen BranchTaken:\n  PCSrc = 1 → PC ← PC + 4 + SignExt(imm) << 2\n  IF/ID.Flush = 1 → Clear pipeline\n  If in EX: ID/EX.Flush = 1 also\n\nPredictor update after branch resolved:\n  If taken: increment counter (max 11)\n  If not taken: decrement counter (min 00)",

  [
    { q: "What is the branch penalty if resolved in ID and taken?", level: "Easy", answer: "1 cycle penalty — the instruction in IF must be flushed" },
    { q: "Why does 2-bit predictor outperform 1-bit for nested loops?", level: "Medium", answer: "1-bit flips on last iteration and again on re-entry (2 mispredictions). 2-bit needs 2 consecutive misses to flip." },
    { q: "Calculate CPI with 20% branches, 65% taken, resolved in ID, no prediction", level: "Hard", answer: "CPI = 1.0 + 0.20 × 0.65 × 1 = 1.13" },
  ],
  ["Branches → Control Hazards → Flush", "Branch Prediction → Misprediction Rate → CPI", "Delayed Branch → Code Scheduling → Compiler"]
);

const PERFORMANCE_CONTENT = makeContent(
  "📊 **Performance - How Fast Is It Really?**\n\nImagine two pizza places:\n- Place A: Makes a pizza in 10 minutes, starts new one every 2 minutes\n- Place B: Makes a pizza in 5 minutes, starts new one every 5 minutes\n\nWhich is faster? Place A! Even though each pizza takes longer (latency), they serve more per hour (throughput).\n\n**Key concepts:**\n- **Latency**: How long ONE instruction takes\n- **Throughput**: How many instructions complete per unit time\n- **CPI**: Cycles Per Instruction — average clock cycles per instruction\n- **Speedup**: How much faster is B vs A\n\n**The Fundamental Equation:**\nCPU Time = Instructions × CPI × Clock Cycle Time\n\n**Amdahl's Law**: If you speed up part X by factor S, and X takes fraction F:\nSpeedup = 1 / ((1-F) + F/S)\n\nTranslation: You can't speed things up more than what's actually being improved.",

  "🔧 **Performance Engineering**\n\nCPU Time = IC × CPI × T_clk = IC × CPI / f_clk\n\nPipeline Performance:\nIdeal CPI = 1 (after pipeline fills)\nActual CPI = 1 + Stall cycles per instruction\n\nCPI with hazards:\nCPI = 1 + (Load-Use Stalls × Frequency) + (Branch Stalls × Frequency) + (Structural Stalls × Frequency)\n\nSpeedup from Pipelining:\nSpeedup = (CPI_single × T_single) / (CPI_pipe × T_pipe)\n\nAmdahl's Law:\nSpeedup = 1 / ((1 - F) + F/S)\nWhere F = fraction enhanced, S = speedup of enhanced part\n\nThroughput vs Latency:\n- Latency = k × T_pipe (k stages)\n- Throughput = 1 / T_pipe (after fill)\n- Pipeline speedup ≈ k (for large n, no hazards)",

  "🎬 **Performance Calculation Animation**\n\nExample: 5-stage pipeline, 1000 instructions\n\nBase CPI = 1.0\nLoad-Use stalls: 30% LW, 50% cause stalls → +0.15\nBranch stalls: 20% branches, 65% taken, 1 cycle → +0.13\nTotal CPI = 1.0 + 0.15 + 0.13 = 1.28\n\nCPU Time = 1000 × 1.28 × 2ns = 2560ns\nWithout pipeline: 1000 × 5 × 2ns = 10000ns\nSpeedup = 10000 / 2560 = 3.9×\n\nWith forwarding disabled:\nLoad-Use: +0.30, ALU RAW: +0.80, Branch: +0.13\nTotal CPI = 2.23, Speedup = 2.24×\n\nForwarding improved speedup from 2.24× to 3.9×!",

  "| Configuration | CPI | CPU Time | Speedup |\n|--------------|-----|----------|---------|\n| No pipeline | 5.0 | 10000ns | 1.0× |\n| Pipeline, no forwarding | 2.23 | 4460ns | 2.24× |\n| Pipeline + forwarding | 1.28 | 2560ns | 3.9× |\n| Pipeline + forwarding + prediction | 1.13 | 2260ns | 4.42× |\n| Ideal pipeline | 1.0 | 2000ns | 5.0× |",

  "CPU Time Breakdown:\n\n┌──────────────────────────────────────────────┐\n│               CPU Time                       │\n├──────────┬──────────┬───────────┬───────────┤\n│ Useful   │ Load-Use │  Branch   │Structural │\n│ Cycles   │  Stalls  │  Stalls   │  Stalls   │\n│  (1.0)   │  (0.15)  │  (0.13)   │  (0.00)   │\n└──────────┴──────────┴───────────┴───────────┘\n          CPI = 1.28\n\nAmdahl's Law:\n┌─────────────────────────────────────┐\n│▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░░░░░│\n│ Enhanceable    │   Non-enhanceable │\n└─────────────────────────────────────┘\nSpeedup = 1 / ((1-F) + F/S)",

  "Performance Counters:\nModern processors include: Instructions retired, Cycles elapsed, Branch mispredictions, Cache misses, Pipeline stalls\n\nMIPS CPI per type:\n- R-type: 1 CPI (with forwarding, no hazards)\n- LW: 1 CPI + stall if next uses loaded value\n- SW: 1 CPI\n- BEQ/BNE: 1 CPI + branch penalty if taken",

  [
    { q: "If 50% ALU, 30% LW, 20% branches, branches cause 1 cycle 60% of the time, CPI with forwarding?", level: "Medium", answer: "CPI = 1.0 + 0.30×0.50×1 + 0.20×0.60×1 = 1.0 + 0.15 + 0.12 = 1.27" },
    { q: "Speedup of 10× for feature affecting 20% of execution. Maximum overall speedup?", level: "Hard", answer: "Max speedup = 1/(0.8 + 0.2/10) = 1/0.82 = 1.22×" },
    { q: "5-stage pipeline 1ns clock. Single-cycle 5ns. Speedup for 1000 instructions with CPI=1.2?", level: "Exam", answer: "Pipeline: 1000 × 1.2 × 1ns = 1200ns. Single: 1000 × 5ns = 5000ns. Speedup = 4.17×" },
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
