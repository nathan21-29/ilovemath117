// Section 3.5: Matrix Inverses.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '3.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 3.5 or earlier. Inverses are
// found with the matrix inversion algorithm (row reduce [A | I]); no determinant
// formulas yet.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, col, mc, yesno } from '../../util.js';
import {
  matTex, named, matMul, matVec, transpose, flat, same, identity, chainTex, rowReduce, niceMatrix, randPivots,
  niceInvertible, inverse, superAug,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, bv = T`\vec{b}`;
const I = n => T`I_{${n}}`;

def({
  id: '3.5-inverse', section: '3.5', title: 'Find an inverse', ref: 'Matrix inversion algorithm',
  generate(r) {
    const n = r.pick([2, 2, 3]), { A, inv } = niceInvertible(r, n);
    const { M, S } = superAug(A);
    return {
      prompt: T`Use the matrix inversion algorithm to find $A^{-1}$ for $$${named('A', A)}.$$`,
      answer: { type: 'matrix', rows: n, cols: n, expected: flat(inv) },
      solution: T`Row reduce $[\,A \mid ${I(n)}\,]$:
        ${chainTex(M, S.steps, { split: n })}
        The left block reached $${I(n)}$, so $A$ is invertible and $$A^{-1} = ${matTex(inv)}.$$
        Check: $AA^{-1} = ${I(n)}$.`,
      hint: T`Row reduce the super-augmented matrix $[\,A \mid I\,]$. If the left side becomes $I$, the right side is $A^{-1}$.`,
    };
  },
});

def({
  id: '3.5-invertible', section: '3.5', title: 'Is the matrix invertible?', ref: 'Matrix inversion algorithm', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), yes = r.chance();
    const A = yes ? niceInvertible(r, n).A : niceMatrix(r, n, n, randPivots(r, n, n - 1)).A;
    const S = rowReduce(A);
    return {
      prompt: T`Is $$${named('A', A)}$$ invertible?`,
      answer: yesno(yes),
      solution: T`Row reduce $A$:
        ${chainTex(A, S.steps)}
        ${yes ? T`The RREF of $A$ is $${I(n)}$ (so $\operatorname{rank}(A) = ${n}$): <b>yes</b>, $A$ is invertible.`
          : T`The RREF of $A$ is not $${I(n)}$; $\operatorname{rank}(A) = ${S.rank} < ${n}$, so <b>no</b>, $A$ is not invertible.`}`,
    };
  },
});

def({
  id: '3.5-check', section: '3.5', title: 'Is B the inverse of A?', ref: 'Invertible matrix', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), { A, inv } = niceInvertible(r, n), yes = r.chance();
    const B = inv.map(row => row.slice());
    if (!yes) { const i = r.int(0, n - 1), j = r.int(0, n - 1); B[i][j] += r.pick([-1, 1, 2]); }
    const AB = matMul(A, B);
    return {
      prompt: T`Let $${named('A', A)}$ and $${named('B', B)}$. Is $B$ the inverse of $A$?`,
      answer: yesno(yes),
      solution: T`For square matrices it is enough to check one product: $$AB = ${matTex(AB)}.$$
        ${yes ? T`This is $${I(n)}$, so <b>yes</b>, $B = A^{-1}$ (and $BA = ${I(n)}$ follows automatically).` : T`This is not $${I(n)}$, so <b>no</b>, $B$ is not the inverse of $A$.`}`,
    };
  },
});

def({
  id: '3.5-solve', section: '3.5', title: 'Solve Ax = b with the inverse', ref: 'Matrix inverses and systems',
  generate(r) {
    const n = r.int(2, 3), { A, inv } = niceInvertible(r, n), b = r.vec(n, -6, 6), x = matVec(inv, b);
    return {
      prompt: T`Suppose $A \in M_{${n} \times ${n}}(\mathbb{R})$ is invertible with $${named('A^{-1}', inv)}$. Use $A^{-1}$ to solve $A${xv} = ${bv}$ for $${bv} = ${col(b)}$.`,
      answer: { type: 'vector', n, expected: x },
      solution: T`Multiply both sides of $A${xv} = ${bv}$ on the left by $A^{-1}$: $${xv} = A^{-1}${bv} = ${matTex(inv)}${col(b)} = ${col(x)}.$`,
    };
  },
});

def({
  id: '3.5-find-A', section: '3.5', title: 'Recover a matrix from an inverse', ref: 'Properties of matrix inverses',
  generate(r) {
    // The given inverse is the "nice" factor, so inverting it stays in integers.
    const { A: inv, inv: A } = niceInvertible(r, 2);
    const kind = r.pick(['inv', 'transpose', 'scaled']);
    let lhs, M, first;
    if (kind === 'inv') {
      lhs = 'A^{-1}'; M = inv;
      first = T`Since $A = (A^{-1})^{-1}$, invert the given matrix.`;
    } else if (kind === 'transpose') {
      lhs = '(A^T)^{-1}'; M = transpose(inv);
      first = T`Since $(A^T)^{-1} = (A^{-1})^T$, transposing gives $$A^{-1} = \big((A^T)^{-1}\big)^T = ${matTex(inv)}.$$ Then $A = (A^{-1})^{-1}$.`;
    } else {
      const c = r.pick([2, -2, 3]), frac = c < 0 ? T`-\tfrac{1}{${-c}}` : T`\tfrac{1}{${c}}`;
      lhs = `(${c}A)^{-1}`; M = inv.map(row => row.map(a => F(a, c)));
      first = T`Since $(${c}A)^{-1} = ${frac}A^{-1}$, we get $$A^{-1} = ${c}(${c}A)^{-1} = ${matTex(inv)}.$$ Then $A = (A^{-1})^{-1}$.`;
    }
    const { M: SA, S } = superAug(inv);
    return {
      prompt: T`Find the $2 \times 2$ matrix $A$ if $$${lhs} = ${matTex(M)}.$$`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(A) },
      solution: T`${first} Row reduce $[\,A^{-1} \mid ${I(2)}\,]$ with the matrix inversion algorithm:
        ${chainTex(SA, S.steps, { split: 2 })}
        So $$A = ${matTex(A)}.$$`,
    };
  },
});

// ---------- Inverses of products, by the rules for inverses ----------

const MODS = ['', '^{2}', '^{3}', '^{T}', '^{-1}'];
const invOf = (X, mod) => (mod === '' ? `${X}^{-1}` : mod === '^{-1}' ? X : `(${X}^{-1})${mod}`);

def({
  id: '3.5-expr', section: '3.5', cat: 'theorem', title: 'Inverse of a product', ref: 'Properties of matrix inverses', kind: 'concept',
  generate(r) {
    const letters = r.shuffle(['A', 'B', 'C']).slice(0, r.int(2, 3));
    const mods = letters.map(() => r.pick(MODS));
    const c = r.pick([2, 3, 4, 5]);
    const expr = `(${c}${letters.map((X, i) => X + mods[i]).join('')})^{-1}`;
    const inv = letters.map((X, i) => invOf(X, mods[i]));
    const scal = `\\tfrac{1}{${c}}`;
    const rev = a => a.slice().reverse().join(''), fwd = a => a.join('');
    const right = scal + rev(inv);
    const wrongish = letters.map((X, i) => (mods[i] === '^{-1}' ? `${X}^{-1}` : mods[i] === '' ? X : `${X}${mods[i]}`));
    // Every mix of the three mistakes: keeping c instead of 1/c, not reversing the order, not inverting the factors.
    const cands = [];
    for (const s of [scal, `${c}`]) for (const order of [rev, fwd]) for (const f of [inv, wrongish]) cands.push(s + order(f));
    const wrongs = r.sample([...new Set(cands)].filter(o => o !== right), 3).map(o => `$${o}$`);
    const names = letters.slice().sort().join(', ');
    return {
      prompt: T`Let $${names} \in M_{n \times n}(\mathbb{R})$ be invertible. Which of the following equals $$${expr}\,?$$`,
      answer: mc(r, `$${right}$`, wrongs),
      solution: T`The inverse of a product is the product of the inverses in <i>reverse</i> order, and
        $(cX)^{-1} = \tfrac{1}{c}X^{-1}$, $(X^k)^{-1} = (X^{-1})^k$, $(X^T)^{-1} = (X^{-1})^T$, $(X^{-1})^{-1} = X$. So $$${expr} = ${right}.$$`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`Only square matrices can be invertible.`, true, T`The definition requires $AB = I = BA$ for $A, B \in M_{n \times n}(\mathbb{R})$.`, 'definition'],
  [T`Every nonzero square matrix is invertible.`, false, T`$${matTex([[1, 2], [2, 4]])}$ is nonzero but has rank $1$, so it is not invertible.`, 'definition'],
  [T`An invertible matrix has exactly one inverse.`, true, T`If $B$ and $C$ are both inverses of $A$, then $B = BI = B(AC) = (BA)C = IC = C$.`, 'theorem'],
  [T`If $A, B \in M_{n \times n}(\mathbb{R})$ and $AB = I$, then $BA = I$.`, true, T`For square matrices, one of $AB = I$ and $BA = I$ implies the other.`, 'theorem'],
  [T`$(AB)^{-1} = A^{-1}B^{-1}$ for all invertible $A, B \in M_{n \times n}(\mathbb{R})$ with $n \ge 2$.`, false, T`The order reverses: $(AB)^{-1} = B^{-1}A^{-1}$.`, 'theorem'],
  [T`$(A + B)^{-1} = A^{-1} + B^{-1}$ whenever $A$, $B$ and $A + B$ are invertible.`, false, T`Take $A = B = I$: $(2I)^{-1} = \tfrac12 I$ but $I^{-1} + I^{-1} = 2I$.`, 'theorem'],
  [T`$(A^T)^{-1} = (A^{-1})^T$ for every invertible $A$.`, true, T`This is a property of matrix inverses.`, 'theorem'],
  [T`If $A$ is invertible and $AB = AC$, then $B = C$.`, true, T`Multiply on the left by $A^{-1}$ (left cancellation).`, 'theorem'],
  [T`If $A$ is invertible and $AB = CA$, then $B = C$.`, false, T`Only $B = A^{-1}CA$ follows; there is no "mixed" cancellation since $AB \neq BA$ in general.`, 'theorem'],
  [T`$A \in M_{n \times n}(\mathbb{R})$ is invertible if and only if $\operatorname{rank}(A) = n$.`, true, T`This is one of the Matrix Invertibility Criteria.`, 'theorem'],
  [T`If $A$ is invertible, then $A${xv} = ${bv}$ has exactly one solution for every $${bv}$.`, true, T`The solution is $${xv} = A^{-1}${bv}$; this is one of the Matrix Invertibility Criteria.`, 'theorem'],
  [T`If $A, B \in M_{n \times n}(\mathbb{R})$ are invertible, then $A + B$ is invertible.`, false, T`$A = I$ and $B = -I$ are invertible, but $A + B = 0_{n \times n}$ is not.`, 'theorem'],
  [T`If $A \in M_{n \times n}(\mathbb{R})$ and $A${xv} = \vec{0}$ has a nonzero solution, then $A$ is invertible.`, false, T`The opposite holds: if $A$ were invertible, every solution of $A${xv} = \vec{0}$ would be $${xv} = A^{-1}\vec{0} = \vec{0}$. So $A$ is not invertible.`, 'theorem'],
  [T`If $A, B, C \in M_{n \times n}(\mathbb{R})$ with $n \ge 2$, $A \neq 0_{n \times n}$ and $AB = AC$, then $B = C$.`, false, T`Cancellation needs $A$ to be invertible, not just nonzero: $${matTex([[0, 0], [0, 1]])}${matTex([[1, 0], [0, 0]])} = 0_{2 \times 2} = ${matTex([[0, 0], [0, 1]])}0_{2 \times 2}$, but $${matTex([[1, 0], [0, 0]])} \neq 0_{2 \times 2}$.`, 'theorem'],
];

// ---------- Match the definition ----------

const NN = T`a matrix $A \in M_{n \times n}(\mathbb{R})$`;
const definitions = [
  { term: 'an invertible matrix', def: T`${NN} for which some $B \in M_{n \times n}(\mathbb{R})$ has $AB = I = BA$`,
    wrong: [T`${NN} with at least one nonzero entry`, T`${NN} with $A^T = A$`, T`${NN} for which some $B \in M_{n \times n}(\mathbb{R})$ has $AB = BA$`] },
  { term: T`the inverse of $A$`, def: T`the unique matrix $A^{-1}$ with $AA^{-1} = I = A^{-1}A$`,
    quote: T`for an invertible $A \in M_{n \times n}(\mathbb{R})$, the unique matrix $B$ with $AB = I = BA$`,
    wrong: [T`the matrix $A^{-1}$ whose entries are $1/a_{ij}$`, T`the matrix $A^{-1} = -A$`, T`the matrix $A^{-1} = A^T$`] },
];

// ---------- Recall a theorem ----------

const INV = T`A, B \in M_{n \times n}(\mathbb{R}) \text{ invertible},\ c \neq 0`;
const theorems = [
  { name: 'a property of matrix inverses', ctx: INV, group: 'the Properties of Matrix Inverses',
    stmt: T`(AB)^{-1} = B^{-1}A^{-1}`, wrong: [T`(AB)^{-1} = A^{-1}B^{-1}`, T`(AB)^{-1} = BA`, T`(AB)^{-1} = \tfrac{1}{AB}`] },
  { name: 'a property of matrix inverses', ctx: INV, group: 'the Properties of Matrix Inverses',
    stmt: T`(cA)^{-1} = \tfrac{1}{c}A^{-1}`, wrong: [T`(cA)^{-1} = cA^{-1}`, T`(cA)^{-1} = -cA`, T`(cA)^{-1} = \tfrac{1}{c}A`] },
  { name: 'a property of matrix inverses', ctx: INV, group: 'the Properties of Matrix Inverses', excl: ['the Properties of the Transpose'],
    stmt: T`(A^T)^{-1} = (A^{-1})^T`, wrong: [T`(A^T)^{-1} = A`, T`(A^T)^{-1} = -A^T`, T`(A^T)^{-1} = A^T`] },
  { name: 'the left cancellation law', ctx: T`A \in M_{n \times n}(\mathbb{R}) \text{ invertible},\ B, C \in M_{n \times k}(\mathbb{R})`, group: 'the Cancellation Laws', excl: ['the Properties of Matrix Inverses'],
    stmt: T`AB = AC \implies B = C`, wrong: [T`AB = CA \implies B = C`, T`AB = AC \implies A = I`, T`AB = 0 \implies A = 0`] },
  { text: true, name: 'one of the Matrix Invertibility Criteria', ctx: T`$A \in M_{n \times n}(\mathbb{R})$`, group: 'the Matrix Invertibility Criteria', excl: ['the Properties of Matrix Inverses'],
    stmt: T`$A$ is invertible if and only if $\operatorname{rank}(A) = n$.`,
    wrong: [T`$A$ is invertible if and only if $A$ has no zero entries.`, T`$A$ is invertible if and only if $\operatorname{rank}(A) \ge 1$.`, T`$A$ is invertible if and only if $A^T = A$.`] },
  { text: true, name: 'one of the Matrix Invertibility Criteria', ctx: T`$A \in M_{n \times n}(\mathbb{R})$`, group: 'the Matrix Invertibility Criteria', excl: ['the Properties of Matrix Inverses'],
    stmt: T`$A$ is invertible if and only if its RREF is $I$.`,
    wrong: [T`$A$ is invertible if and only if its RREF has a row of zeros.`, T`$A$ is invertible if and only if it is already in RREF.`, T`$A$ is invertible if and only if its RREF is the zero matrix.`] },
];

export default { section: '3.5', questions, trueFalse, definitions, theorems };
