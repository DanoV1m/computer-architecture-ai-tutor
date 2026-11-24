# Validation plan

Check independent instructions, ALU dependencies with/without forwarding, load-use hazards, overwritten registers, branch taken/not taken, jump targets, invalid instructions and zero-register aliases against hand-worked cycle tables. The existing engine does not yet implement all of these semantics. Add authentication, rate limits and schema validation before exposing AI routes publicly. Review course material rights and database user ownership before publication.

## Scheduling improvements
Straight-line timing now uses actual stage schedules and the nearest non-flushed writer, with canonical register aliases and zero-register handling. Six regression cases cover independent instructions, forwarding, no-forwarding, load-use and overwritten registers. Control flow is still an instructional assumed-branch model, not actual execution of jump targets or register values. ID-stage branches conservatively wait for WB.
