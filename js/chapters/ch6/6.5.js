// Section 6.5 (optional in the notes): Adjugates and Matrix Inverses.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '6.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 6.5 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, num } from '../../util.js';
import { named, matTex, rmat, det, dn, cofactor, cofMatrix, adj, minor, detTex, flat, randDetMatrix } from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '6.5-adj2', section: '6.5', title: 'Adjugate of a 2 × 2 matrix', ref: 'Adjugate',
  generate(r) {
    const A = rmat(r, 2, 2, -7, 7), [[a, b], [c, d]] = A, Ad = [[d, -b], [-c, a]];
    return {
      prompt: T`Find $\operatorname{adj}(A)$ for $$${named('A', A)}.$$`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(Ad) },
      solution: T`For a $2 \times 2$ matrix, swap the diagonal entries and negate the off-diagonal ones:
        $$\operatorname{adj}\begin{bmatrix} a & b \\ c & d \end{bmatrix} = \begin{bmatrix} d & -b \\ -c & a \end{bmatrix}, \qquad \operatorname{adj}(A) = ${matTex(Ad)}.$$`,
    };
  },
});

def({
  id: '6.5-inverse2', section: '6.5', title: 'Inverse of a 2 × 2 matrix by the adjugate', ref: 'Adjugate and the inverse',
  generate(r) {
    let A, D;
    do { A = rmat(r, 2, 2, -6, 6); D = A[0][0] * A[1][1] - A[0][1] * A[1][0]; } while (D === 0);
    const [[a, b], [c, d]] = A, Ad = [[d, -b], [-c, a]], inv = Ad.map(row => row.map(x => F(x, D)));
    return {
      prompt: T`Use the adjugate to find $A^{-1}$ for $$${named('A', A)}.$$`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(inv) },
      solution: T`$\det(A) = (${a})(${d}) - (${b})(${c}) = ${D} \neq 0$, so
        $$A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A) = ${D === 1 ? '' : D === -1 ? '-' : `${D < 0 ? '-' : ''}\\frac{1}{${Math.abs(D)}}`}${matTex(Ad)}${D === 1 ? '' : ` = ${matTex(inv)}`}.$$`,
    };
  },
});

def({
  id: '6.5-adj3', section: '6.5', title: 'Adjugate of a 3 × 3 matrix', ref: 'Adjugate',
  generate(r) {
    const A = rmat(r, 3, 3, -3, 3), C = cofMatrix(A), Ad = adj(A);
    return {
      prompt: T`Find $\operatorname{adj}(A)$ for $$${named('A', A)}.$$`,
      answer: { type: 'matrix', rows: 3, cols: 3, expected: flat(Ad) },
      solution: T`Compute every cofactor $C_{ij}(A) = (-1)^{i+j}\det(A(i, j))$. For example $C_{11}(A) = ${detTex(minor(A, 0, 0))} = ${num(C[0][0])}$ and $C_{12}(A) = -${detTex(minor(A, 0, 1))} = ${num(C[0][1])}$. All of them:
        $$\operatorname{cof}(A) = ${matTex(C)}, \qquad \operatorname{adj}(A) = \operatorname{cof}(A)^T = ${matTex(Ad)}.$$`,
    };
  },
});

def({
  id: '6.5-entry', section: '6.5', title: 'One entry of the inverse', ref: 'Adjugate and the inverse',
  generate(r) {
    const A = randDetMatrix(r, 3, { maxEntry: 5 }), D = det(A), i = r.int(0, 2), j = r.int(0, 2);
    const Cji = cofactor(A, j, i), v = Cji.div(D);
    return {
      prompt: T`Let $${named('A', A)}$, which has $\det(A) = ${num(D)}$. Find the $(${i + 1}, ${j + 1})$-entry of $A^{-1}$.`,
      answer: { type: 'number', expected: dn(v) },
      solution: T`$A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A)$, and the $(${i + 1}, ${j + 1})$-entry of $\operatorname{adj}(A)$ is the cofactor $C_{${j + 1}${i + 1}}(A)$${i === j ? '' : ' (note the swapped indices)'}:
        $$C_{${j + 1}${i + 1}}(A) = (-1)^{${i + j + 2}}${detTex(minor(A, j, i))} = ${num(Cji)}, \qquad (A^{-1})_{${i + 1}${j + 1}} = \frac{C_{${j + 1}${i + 1}}(A)}{\det(A)} = ${num(v)}.$$`,
    };
  },
});

// ---------- True or false ----------

const AN = T`A \in M_{n\times n}(\mathbb{R})`;
const trueFalse = [
  [T`For $${AN}$ with $n \ge 2$, $A\operatorname{adj}(A) = \det(A)I = \operatorname{adj}(A)A$.`, true, T`This is the adjugate formula.`, 'theorem'],
  [T`For $${AN}$ with $n \ge 2$ and $\det(A) \neq 0$, $A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A)$.`, true, T`Divide $A\operatorname{adj}(A) = \det(A)I$ by $\det(A)$.`, 'theorem'],
  [T`For every $${AN}$ with $n \ge 2$ and $\det(A) \neq 0$, $A^{-1} = \det(A)\operatorname{adj}(A)$.`, false, T`$A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A)$; the two agree only when $\det(A) = \pm 1$.`, 'theorem'],
  [T`For every invertible $${AN}$ with $n \ge 2$, $A\operatorname{adj}(A) = I$.`, false, T`$A\operatorname{adj}(A) = \det(A)I$, which is $I$ only when $\det(A) = 1$.`, 'theorem'],
  [T`For $${AN}$ with $n \ge 2$, $\operatorname{adj}(A)$ is the transpose of the cofactor matrix of $A$.`, true, T`That is the definition: $\operatorname{adj}(A) = [C_{ij}(A)]^T$.`, 'definition'],
  [T`For every $${AN}$ with $n \ge 2$, $\operatorname{adj}(A)$ is the cofactor matrix of $A$.`, false, T`It is the <i>transpose</i> of the cofactor matrix; the two agree only when the cofactor matrix is symmetric.`, 'definition'],
  [T`$\operatorname{adj}\begin{bmatrix} a & b \\ c & d \end{bmatrix} = \begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$.`, true, T`Swap the diagonal entries and negate the others.`, 'definition'],
  [T`$\operatorname{adj}\begin{bmatrix} a & b \\ c & d \end{bmatrix} = \begin{bmatrix} a & -b \\ -c & d \end{bmatrix}$.`, false, T`The diagonal entries are also swapped: $\operatorname{adj}\begin{bmatrix} a & b \\ c & d \end{bmatrix} = \begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$.`, 'definition'],
];

// ---------- Match the definition ----------

const ADJ = T`the adjugate of $A$`, COF = T`the cofactor matrix of $A$`;
const definitions = [
  { term: ADJ, def: T`the matrix $\operatorname{adj}(A) = [C_{ij}(A)]^T$, the transpose of the cofactor matrix of $A$`,
    quote: T`the matrix $[C_{ij}(A)]^T$, the transpose of the cofactor matrix of $A$`,
    wrong: [T`the matrix $\operatorname{adj}(A) = [C_{ij}(A)]$, the cofactor matrix of $A$`,
      T`the matrix $\operatorname{adj}(A) = [\det(A(i, j))]^T$, the transpose of the matrix whose $(i, j)$-entry is $\det(A(i, j))$`,
      T`the matrix $\operatorname{adj}(A) = \frac{1}{\det(A)}[C_{ij}(A)]^T$, the transpose of the cofactor matrix of $A$ divided by $\det(A)$`], excl: [COF] },
  { term: COF, def: T`the matrix $\operatorname{cof}(A)$ whose $(i, j)$-entry is the cofactor $C_{ij}(A)$`,
    quote: T`the matrix whose $(i, j)$-entry is the cofactor $C_{ij}(A)$`,
    wrong: [T`the matrix $\operatorname{cof}(A)$ whose $(i, j)$-entry is $\det(A(i, j))$`, T`the matrix $\operatorname{cof}(A)$ whose $(i, j)$-entry is $(-1)^{i+j}a_{ij}$`,
      T`the matrix $\operatorname{cof}(A)$ whose $(i, j)$-entry is the cofactor $C_{ji}(A)$`], excl: [ADJ] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { name: 'the adjugate formula', ctx: T`${AN},\ n \ge 2`, group: 'adjugates and inverses',
    stmt: T`A\operatorname{adj}(A) = \det(A)I = \operatorname{adj}(A)A`,
    wrong: [T`A\operatorname{adj}(A) = I = \operatorname{adj}(A)A`, T`A\operatorname{adj}(A) = \det(A)A`, T`A + \operatorname{adj}(A) = \det(A)I`] },
];

export default { section: '6.5', questions, trueFalse, definitions, theorems };
