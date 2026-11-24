# Validation plan

Check independent instructions, ALU dependencies with/without forwarding, load-use hazards, overwritten registers, branch taken/not taken, jump targets, invalid instructions and zero-register aliases against hand-worked cycle tables. The existing engine does not yet implement all of these semantics. Add authentication, rate limits and schema validation before exposing AI routes publicly. Review course material rights and database user ownership before publication.

## Scheduling improvements
Straight-line timing now uses actual stage schedules and the nearest non-flushed writer, with canonical register aliases and zero-register handling. Six regression cases cover independent instructions, forwarding, no-forwarding, load-use and overwritten registers. Control flow is still an instructional assumed-branch model, not actual execution of jump targets or register values. ID-stage branches conservatively wait for WB.

Parser validation rejects trailing unsupported operands, unknown register names and register-based SLL/SRL syntax; inline labels are accepted as annotations, not resolved jump addresses. Five parser regressions complement the six scheduling cases. This is still not a CPU execution emulator.

## Private access boundary
Production requires a configured username and a strong password; missing configuration fails closed. The Next.js proxy protects routes using Basic authentication; require HTTPS outside localhost and configure gateway-level throttling. Development without credentials is only for loopback use. Request bodies are bounded and selected fields validated; past exam context is not sent to the AI provider unless explicitly opted in. Offline and AI grading are unofficial estimates. Authentication helper tests do not replace browser/gateway integration tests or per-user ownership.
