// Section 2.5: Comments on Combining Elementary Row Operations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '2.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (none for this section),
//   4. `theorems`:    the "Recall a theorem" bank (none for this section).
// Questions here may only use material from Section 2.5 or earlier.
// After editing, run `npm test` from the project root.

import { T, yesno } from '../../util.js';
import { matTex, annotTex, randMatrix, applyOp, opTex, addOpTex } from './shared.js';

const questions = [];
const def = q => questions.push(q);

// Row operations are written beside the row they change, as in the notes:
// "R_2 - 2R_1" next to row 2 means row 2 is replaced by (row 2) - 2(row 1).
// Each op is { i: the row it changes, tex, words }.
const add = (i, k, j) => ({ i, tex: addOpTex(i, k, j), uses: [j],
  words: T`replace row ${i + 1} by row ${i + 1} ${k < 0 ? 'minus' : 'plus'} ${Math.abs(k) === 1 ? '' : `${Math.abs(k)} times `}row ${j + 1}` });
const scaleRow = (i, k) => ({ i, tex: opTex({ type: 'scale', i, k }), uses: [], words: T`multiply row ${i + 1} by $${k}$` });

const legend = op => T`Each operation is written beside the row it changes; for example, $${`{${op.tex}}`}$ beside row ${op.i + 1} means: ${op.words}.`;

def({
  id: '2.5-legal-step', section: '2.5', title: 'Can these be combined in one step?', ref: 'Section 2.5', kind: 'concept',
  generate(r) {
    const m = 3, A = randMatrix(r, m, 3, -5, 5, 0.1);
    const [a, b, c] = r.shuffle([0, 1, 2]), k1 = r.nz(-3, 3), k2 = r.nz(-3, 3);
    const kind = r.pick(['ok', 'ok', 'used', 'twice']);
    let ops, why;
    if (kind === 'ok') {
      ops = [r.chance(0.7) ? add(b, k1, a) : scaleRow(b, r.pick([2, -1, 3])), add(c, k2, a)];
      why = T`Rows ${Math.min(b, c) + 1} and ${Math.max(b, c) + 1} are each changed once, and the only row used to change others (row ${a + 1}) is not itself changed in this step.`;
    } else if (kind === 'used') {
      ops = r.chance(0.5) ? [add(b, k1, a), add(c, k2, b)] : [add(a, k1, b), add(b, k2, a)];
      const used = ops[1].uses[0];
      why = T`Row ${used + 1} is changed in this step and is also used to change row ${ops[1].i + 1}. That second operation should use the <i>updated</i> row ${used + 1}, so the two must be done in separate steps.`;
    } else if (r.chance(0.6)) {
      const tex = T`${addOpTex(c, k1, a)} ${k2 < 0 ? '-' : '+'} ${Math.abs(k2) === 1 ? '' : Math.abs(k2)}R_${b + 1}`;
      ops = [{ i: c, tex, uses: [a, b], words: T`replace row ${c + 1} by row ${c + 1} plus a multiple of row ${a + 1} plus a multiple of row ${b + 1}` }];
      why = T`Row ${c + 1} is changed twice in one step (once using row ${a + 1}, once using row ${b + 1}). This is not mathematically wrong, but the notes advise against it because it invites arithmetic mistakes.`;
    } else {
      ops = [add(c, k1, a), add(c, k2, b)];
      why = T`Row ${c + 1} is changed twice in the same step. This is not mathematically wrong, but the notes advise against it because it invites arithmetic mistakes.`;
    }
    const ok = kind === 'ok';
    return {
      prompt: T`The notes give two rules for combining row operations into one step: do not change a row while using it to change another row, and do not change a row more than once. Does this step follow both rules?
        $$${annotTex(A, ops)}$$ ${legend(ops[0])}`,
      answer: yesno(ok),
      solution: T`<b>${ok ? 'Yes' : 'No'}.</b> ${why}`,
    };
  },
});

def({
  id: '2.5-apply-combined', section: '2.5', title: 'Perform a combined step', ref: 'Section 2.5',
  generate(r) {
    const m = r.int(3, 4), c = r.int(3, 4);
    const A = randMatrix(r, m, c, -5, 5, 0.1), j = r.int(0, m - 1);
    const rows = [...Array(m).keys()].filter(i => i !== j);
    const steps = r.sample(rows, Math.min(rows.length, r.int(2, 3))).sort().map(i => ({ type: 'add', i, j, k: r.nz(-3, 3) }));
    const ops = steps.map(o => add(o.i, o.k, o.j));
    const B = steps.reduce((M, op) => applyOp(M, op), A);
    return {
      prompt: T`Perform all of these row operations in one step and enter the resulting matrix.
        $$${annotTex(A, ops)}$$ ${legend(ops[0])} Rows with nothing beside them do not change.`,
      answer: { type: 'matrix', rows: m, cols: c, aug: false, expected: B.flat().map(a => Number(a.valueOf())) },
      solution: T`Row ${j + 1} is only used, never changed, so every operation can use the original row ${j + 1}:
        $$${annotTex(A, ops)} \longrightarrow ${matTex(B)}$$`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`The operations $R_2 - 2R_1$ and $R_3 + 3R_1$ may be performed together in one step.`, true, T`Only row $1$ is used, and it is not modified in this step.`, 'theorem'],
  [T`The operations $R_1 - R_2$ and $R_2 - R_1$ may be performed together in one step.`, false, T`Row $1$ is modified and also used to modify row $2$. Doing so can turn a system with a unique solution into one that appears to have infinitely many.`, 'theorem'],
  [T`Performing $R_3 + 3R_1 - 4R_2$ in a single step is mathematically incorrect.`, false, T`It is correct, but it modifies row $3$ twice in one step, which the notes discourage because it invites arithmetic errors.`, 'theorem'],
  [T`In one step, you should not modify a row while also using that row to modify another row.`, true, T`This is one of the rules for combining row operations.`, 'theorem'],
];

export default { section: '2.5', questions, trueFalse, definitions: [], theorems: [] };
