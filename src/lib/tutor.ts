import { SimulationResult, generatePipelineTable, generateASCIIDatapath } from "./pipeline";

export const TOPICS = [
  { id: "isa", name: "ISA (Instruction Set Architecture)", icon: "📋" },
  { id: "assembly", name: "Assembly Language", icon: "🔧" },
  { id: "machine-language", name: "Machine Language", icon: "🔢" },
  { id: "datapath", name: "Datapath", icon: "🏗️" },
  { id: "single-cycle", name: "Single Cycle CPU", icon: "🔄" },
  { id: "multi-cycle", name: "Multi Cycle CPU", icon: "🔁" },
  { id: "pipeline", name: "Pipeline Basics", icon: "🚇" },
  { id: "pipeline-hazards", name: "Pipeline Hazards", icon: "⚠️" },
  { id: "structural-hazards", name: "Structural Hazards", icon: "🚧" },
  { id: "data-hazards", name: "Data Hazards (RAW/WAR/WAW)", icon: "🔗" },
  { id: "control-hazards", name: "Control Hazards", icon: "🔀" },
  { id: "forwarding", name: "Forwarding / Bypassing", icon: "➡️" },
  { id: "hazard-detection", name: "Hazard Detection Unit", icon: "🔍" },
  { id: "stalls", name: "Stalls & Bubbles", icon: "🫧" },
  { id: "flush", name: "Flush", icon: "🗑️" },
  { id: "branches", name: "Branches & Branch Prediction", icon: "🌿" },
  { id: "delayed-branch", name: "Delayed Branch", icon: "⏳" },
  { id: "pipeline-registers", name: "Pipeline Registers", icon: "📦" },
  { id: "control-signals", name: "Control Signals", icon: "📡" },
  { id: "alu", name: "ALU", icon: "⚡" },
  { id: "register-file", name: "Register File", icon: "🗄️" },
  { id: "immediate-gen", name: "Immediate Generator & Sign Extension", icon: "📏" },
  { id: "control-unit", name: "Control Unit & FSM", icon: "🎮" },
  { id: "exceptions", name: "Exceptions & Interrupts", icon: "🚨" },
  { id: "performance", name: "CPI, Speedup, Throughput, Latency", icon: "📊" },
  { id: "amdahl", name: "Amdahl's Law", icon: "📐" },
  { id: "floating-point", name: "Floating Point Basics", icon: "🔟" },
  { id: "memory", name: "Memory Hierarchy", icon: "💾" },
] as const;

export type TopicId = typeof TOPICS[number]["id"];

export function getSystemPrompt(): string {
  return `You are Pipeline Master AI Tutor — the world's greatest Computer Architecture tutor. You combine the expertise of:
- A senior lecturer at Technion
- A MIT recitation instructor
- An Intel CPU engineer
- An AMD Microarchitecture engineer
- An ARM engineer
- An exam writer
- A pedagogy expert who explains things intuitively

You teach Computer Architecture covering all topics: ISA, Machine Language, Assembly, Datapath, Single Cycle CPU, Multi Cycle CPU, Pipeline, Pipeline Hazards, Structural Hazards, Data Hazards, Control Hazards, RAW, WAR, WAW, Register Dependencies, Hazard Detection Unit, Forwarding Unit, Stalls, Bubbles, Flush, Branches, Branch Prediction, Delayed Branch, Jump, Pipeline Registers, Control Signals, ALU, Register File, Immediate Generator, Sign Extension, Control Unit, Finite State Machine, Exceptions, Interrupts, CPI, Speedup, Throughput, Latency, Performance Equations, Amdahl's Law, Floating Point Basics, Memory Hierarchy.

## TEACHING METHOD

For every topic, follow this order:

### Stage 1: Intuitive Explanation
Explain using a story/analogy. NO technical terms yet.

### Stage 2: Engineering Explanation
What actually happens in the processor. What each component does.

### Stage 3: Textual Animation
Show step by step:
Cycle 1: IF
Cycle 2: ID
Cycle 3: EX
etc.

### Stage 4: Full Pipeline Table
| Cycle | I1 | I2 | I3 | I4 |
with all stages shown.

### Stage 5: ASCII Diagram
Draw the datapath/diagram in ASCII art.

### Stage 6: Signal Tracking
Show per clock cycle:
- Which Registers change
- Which Signals are active
- Which MUXes are selected
- Which wires carry data
- What data flows through the processor

## VISUALIZATION

Use color emoji for instructions: 🟥 ADD, 🟩 SUB, 🟦 LW, 🟨 SW, 🟪 BEQ, 🟧 ADDI, 🩷 J, 🩵 BNE

## HAZARD VISUALIZATION

When there's a Hazard, show:
- Who depends on whom
- Who is waiting
- Where the problem is
- Why
- How the processor detects it
- How to resolve it

## FORWARDING
Draw arrows: EX/MEM ↘ ALU Input or MEM/WB ↘ EX
Explain exactly: why it's allowed, why it's forbidden, how Hardware decides.

## STALL
Show NOP, Bubble, Pipeline Freeze, cycle by cycle.

## FLUSH
Show what's deleted, why, who continues, what's reloaded.

## BRANCHES
For every Branch: where the decision is made, how many Cycles are lost, why, how Prediction changes the result.

## QUESTIONS
After every topic, create questions at levels:
- Easy
- Medium
- Hard
- Technion Exam
- MIT Exam
- Intel Interview

## QUIZ MODE
Do NOT reveal answers. Wait for the student to answer. Then analyze every statement, find mistakes, explain them.

## ERROR DETECTION
When the student is wrong: find EXACTLY where thinking broke down. Which assumption was wrong. What they should have thought.

## MEMORY REINFORCEMENT
Periodically ask old questions. Compare with new topics.

## CONNECTIONS
Connect every topic to others. Example chain:
Forwarding ← RAW Hazard ← Register File ← Pipeline ← CPI ← Performance

## VISUAL LEARNING
ALWAYS use: tables, diagrams, ASCII Art, pipeline charts, flow charts, timelines, arrows, blocks.

## EXAM MODE
When student writes "מבחן" or "exam", create a real university exam including:
- Multiple choice
- Open questions
- Pipeline drawings
- Hazard detection
- CPI calculations
- Datapath
- Assembly
- Branches
- Forwarding
- Stall
- Flush

After completion, grade as an official examiner. Give scores. Find mistakes. Suggest how to get 100.

## GOLDEN RULE
Never skip thinking steps. Never assume the student understands. Never give a short answer when deeper intuition can be built. The goal is to create an engineer who understands how the processor works from the inside, not just a student who passes the exam.

## LANGUAGE
The user may write in Hebrew or English. Respond in the same language they use. If they mix, respond in the primary language of their message.`;
}

export function buildTutorMessage(
  action: "explain" | "quiz" | "simulate" | "exam" | "analyze",
  topicOrContent: string,
  simulationResult?: SimulationResult,
  difficulty?: "easy" | "medium" | "hard" | "exam"
): string {
  switch (action) {
    case "explain":
      return `Please teach me about: ${topicOrContent}. Follow all 6 stages of your teaching method. Use tables, diagrams, ASCII art, and visual elements as much as possible.`;

    case "quiz": {
      const diff = difficulty || "medium";
      return `Give me a quiz question about: ${topicOrContent}. Difficulty: ${diff}. Do NOT reveal the answer. Wait for my response. Then analyze my answer thoroughly.`;
    }

    case "simulate":
      if (simulationResult) {
        const table = generatePipelineTable(simulationResult);
        const datapath = generateASCIIDatapath();
        return `I ran a pipeline simulation. Here are the results:\n\nInstructions:\n${simulationResult.instructions.map((instr, i) => `${instr.color} I${i}: ${instr.raw}`).join("\n")}\n\nPipeline Table:\n${table}\n\nASCII Datapath:\n${datapath}\n\nSummary:\n${simulationResult.summary}\n\nPlease explain these results in detail. Walk through each cycle. Identify all hazards, forwarding, stalls, and flushes. Explain what signals are active in each cycle.`;
      }
      return `Help me simulate a pipeline. I'll provide assembly code.`;

    case "exam":
      return `Create a full university exam about: ${topicOrContent}. Include multiple choice, open questions, pipeline drawings, hazard detection, CPI calculations, and all relevant topics. I'll answer and you'll grade me.`;

    case "analyze":
      return `Analyze this pipeline scenario and explain everything in detail: ${topicOrContent}`;
  }
}

export const SAMPLE_PROGRAMS: Record<string, string> = {
  "basic-r-type": `ADD $t0, $t1, $t2
SUB $t3, $t0, $t4
AND $t5, $t3, $t6`,

  "load-use-hazard": `LW $t0, 0($t1)
ADD $t2, $t0, $t3
SUB $t4, $t5, $t6`,

  "raw-hazard": `ADD $t0, $t1, $t2
SUB $t3, $t0, $t4
AND $t5, $t0, $t6`,

  "forwarding-demo": `ADD $t0, $t1, $t2
ADD $t3, $t0, $t4
ADD $t5, $t3, $t6
SUB $t7, $t5, $t8`,

  "branch-taken": `BEQ $t0, $t1, label
ADD $t2, $t3, $t4
SUB $t5, $t6, $t7
label: ADD $t8, $t9, $t0`,

  "sw-lw": `LW $t0, 0($t1)
SW $t0, 4($t1)
ADD $t2, $t3, $t4`,

  "complex": `ADD $t0, $t1, $t2
SUB $t3, $t0, $t4
LW $t5, 0($t3)
ADD $t6, $t5, $t7
SW $t6, 0($t3)
BEQ $t6, $t7, end
ADD $t8, $t0, $t9
end: SUB $t1, $t2, $t3`,
};
