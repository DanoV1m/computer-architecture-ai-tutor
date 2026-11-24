const assert=require('node:assert/strict');
const {parseProgram,simulatePipeline}=require(process.argv[2]);
const run=(code,enableForwarding=true)=>simulatePipeline(parseProgram(code),{enableForwarding});
assert.equal(run('ADD $t0,$t1,$t2\nADD $t3,$t4,$t5\nADD $t6,$t7,$t8').totalCycles,7);
assert.equal(run('ADD $t0,$t1,$t2\nSUB $t3,$t0,$t4').stalls,0);
assert.equal(run('ADD $t0,$t1,$t2\nSUB $t3,$t0,$t4',false).stalls,2);
assert.equal(run('LW $t0,0($t1)\nADD $t2,$8,$t3').stalls,1);
assert.equal(run('ADD $0,$t1,$t2\nADD $t3,$zero,$t4',false).stalls,0);
const overwritten=run('LW $t0,0($t1)\nADD $t0,$t2,$t3\nSUB $t4,$t0,$t5');
assert.equal(overwritten.stalls,0);
assert.ok(overwritten.hazards.filter(h=>h.destInstruction===2).every(h=>h.sourceInstruction===1));
console.log('Six pipeline regression cases passed');

assert.throws(()=>parseProgram('ADD $t0,$t1,$t2 garbage'), /line 1/i);
assert.throws(()=>parseProgram('ADD $bogus,$t1,$t2'), /Unknown register/i);
assert.equal(parseProgram('loop: ADD $t0,$t1,$t2 # comment').length,1);
assert.equal(parseProgram('SLL $t0,$t1,2')[0].imm,2);
assert.throws(()=>parseProgram('SLL $t0,$t1,$t2'), /Unsupported/i);
console.log('Five parser regression cases passed');
