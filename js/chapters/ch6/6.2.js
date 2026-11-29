// Section 6.2: Elementary Row and Column Operations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '6.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 6.2 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, mc, num } from '../../util.js';
import { named, matTex, chainTex, rowReduce, det, dn, randDetMatrix, fz } from './shared.js';

const questions = [];
const def = q => questions.push(q);

/** "L_i + cL_j → L_i" (L = R or C; i, j 1-based), naming the row or column that changes, as the notes do. */
const addTex = (L, i, c, j) => T`${L}_${i} ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${L}_${j} \to ${L}_${i}`;

/** A random elementary row or column operation on an n×n matrix, with its effect on det. */
function randOp(r, n) {
  const L = r.chance(0.7) ? 'R' : 'C', [i, j] = r.sample([...Array(n).keys()], 2).map(x => x + 1);
  const kind = r.pick(['swap', 'scale', 'add']);
  if (kind === 'swap') return { tex: T`${L}_${i} \leftrightarrow ${L}_${j}`, factor: F(-1), why: T`a swap multiplies the determinant by $-1$` };
  if (kind === 'scale') {
    const c = r.pick([2, 3, -1, -2, 4, 5, -3]);
    return { tex: T`${c === -1 ? '-' : c}${L}_${i} \to ${L}_${i}`, factor: F(c), why: T`multiplying a ${L === 'R' ? 'row' : 'column'} by $${c}$ multiplies the determinant by $${c}$` };
  }
  const c = r.nz(-4, 4);
  return { tex: addTex(L, i, c, j), factor: F(1), why: T`adding a multiple of one ${L === 'R' ? 'row' : 'column'} to another leaves the determinant unchanged` };
}

def({
  id: '6.2-effect', section: '6.2', title: 'Effect of row and column operations on det', ref: 'Determinants and elementary operations',
  generate(r) {
    const n = r.int(3, 4), d = r.nz(-6, 6), k = r.int(1, 3), ops = Array.from({ length: k }, () => randOp(r, n));
    const total = ops.reduce((p, o) => p.mul(o.factor), F(d));
    return {
      prompt: T`Let $A \in M_{${n}\times ${n}}(\mathbb{R})$ with $\det(A) = ${d}$. The matrix $B$ is obtained from $A$ by ${k === 1 ? 'the operation' : 'the operations, in order,'} ${ops.map(o => `$${o.tex}$`).join(', ')}. Find $\det(B)$.`,
      answer: { type: 'number', expected: dn(total) },
      solution: T`Track the factor each operation contributes:
        <ul>${ops.map(o => `<li>$${o.tex}$: ${o.why} (factor $${num(o.factor)}$).</li>`).join('')}</ul>
        So $\det(B) = ${ops.map(o => `(${num(o.factor)})`).join('')}(${d}) = ${num(total)}$.`,
    };
  },
});

def({
  id: '6.2-triangular', section: '6.2', title: 'Determinant of a triangular matrix', ref: 'Determinant of a triangular matrix',
  generate(r) {
    const n = r.int(3, 5), upper = r.chance();
    let diag;
    do diag = Array.from({ length: n }, () => r.pick([1, -1, 2, -2, 3, -3, 4, 5])); while (Math.abs(diag.reduce((p, x) => p * x, 1)) > 300);
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? diag[i] : (upper ? j > i : j < i) && r.chance(0.7) ? r.int(-9, 9) : 0)));
    const D = diag.reduce((p, x) => p * x, 1);
    return {
      prompt: T`Compute $\det(A)$ for $$${named('A', A)}.$$`,
      answer: { type: 'number', expected: D },
      solution: T`$A$ is ${upper ? 'upper' : 'lower'} triangular, so its determinant is the product of the entries on the main diagonal:
        $$\det(A) = ${diag.map(x => `(${x})`).join('')} = ${D}.$$`,
    };
  },
});

def({
  id: '6.2-reduce', section: '6.2', title: 'Determinant by row reduction', ref: 'Determinants and elementary operations',
  generate(r) {
    const n = r.int(3, 4);
    let A, S;
    do { A = randDetMatrix(r, n); S = rowReduce(A, { reduced: false }); } while (!S.steps.length); // already triangular
    const swaps = S.steps.filter(s => s.ops.some(o => o.tex.includes('leftrightarrow'))).length;
    const diag = S.R.map((row, i) => row[i]), D = det(A);
    return {
      prompt: T`Use elementary row operations to compute $\det(A)$, where $$${named('A', A)}.$$`,
      answer: { type: 'number', expected: dn(D) },
      solution: T`Carry $A$ to an upper triangular matrix using only row swaps and adding multiples of one row to another:
        ${chainTex(A, S.steps)}
        Adding a multiple of a row to another row does not change the determinant, and each swap multiplies it by $-1$. ${swaps ? `There ${swaps === 1 ? 'was one swap' : `were ${swaps} swaps`}, so` : 'There were no swaps, so'} $\det(A)$ is ${swaps % 2 ? '$-1$ times ' : ''}the product of the diagonal entries of the triangular matrix:
        $$\det(A) = ${swaps % 2 ? '-' : ''}${diag.map(x => `(${num(x)})`).join('')} = ${num(D)}.$$`,
      hint: T`Introduce zeros below the diagonal; track how each operation changes the determinant.`,
    };
  },
});

def({
  id: '6.2-equal-rows', section: '6.2', title: 'Spot a zero determinant', ref: 'Determinants and elementary operations', kind: 'concept',
  generate(r) {
    // One matrix has an exact pattern (equal or proportional rows, a zero row, proportional
    // columns); each of the others has a different pattern broken by one entry.
    const build = kind => {
      const A = Array.from({ length: 3 }, () => r.vec(3, -5, 5));
      const [i, j] = r.sample([0, 1, 2], 2).sort(), c = r.pick([2, 3, -1, -2]);
      if (kind === 'equal') A[j] = A[i].slice();
      if (kind === 'multiple') A[j] = A[i].map(x => c * x);
      if (kind === 'zero') A[j] = [0, 0, 0];
      if (kind === 'colmult') A.forEach(row => { row[j] = c * row[i]; });
      return { A, i, j, c };
    };
    const [kind, ...others] = r.shuffle(['equal', 'multiple', 'zero', 'colmult']);
    const { A, i, j, c } = build(kind);
    const near = others.map(k => {
      for (;;) {
        const B = build(k), t = r.int(0, 2), e = r.pick([-1, 1]);
        if (k === 'colmult') B.A[t][B.j] += e;
        else B.A[B.j][t] = k === 'zero' ? r.nz(-3, 3) : B.A[B.j][t] + e;
        if (!det(B.A).equals(0)) return B.A;
      }
    });
    const why = {
      equal: T`rows ${i + 1} and ${j + 1} are equal; $${addTex('R', j + 1, -1, i + 1)}$ (which does not change the determinant) gives a zero row.`,
      multiple: T`row ${j + 1} is $${c}$ times row ${i + 1}; $${addTex('R', j + 1, -c, i + 1)}$ (which does not change the determinant) gives a zero row.`,
      zero: T`row ${j + 1} is zero; a cofactor expansion along it gives $0$.`,
      colmult: T`column ${j + 1} is $${c}$ times column ${i + 1}; $${addTex('C', j + 1, -c, i + 1)}$ (which does not change the determinant) gives a zero column.`,
    }[kind];
    const tex = M => `$${matTex(M)}$`, all = [A, ...near];
    const answer = { ...mc(r, tex(A), near.map(tex)), compact: true };
    const rest = answer.options.map((o, k) => ({ k, M: all.find(M => tex(M) === o) })).filter(o => o.k !== answer.correct);
    return {
      prompt: T`Which of these matrices has determinant $0$? Try to decide without computing any determinant in full.`,
      answer,
      solution: T`In option ${answer.correct + 1}, ${why} So its determinant is $0$.
        Each of the others nearly has a pattern like this (equal or proportional rows or columns, or a zero row), but one entry breaks it: options ${rest.map(o => o.k + 1).join(', ').replace(/, (\d)$/, ' and $1')} have determinants ${rest.map(o => `$${num(det(o.M))}$`).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
    };
  },
});

// ---------- True or false ----------

const AB = T`A, B \in M_{n\times n}(\mathbb{R})`;
const trueFalse = [
  [T`If $B$ is obtained from $A$ by swapping two rows, then $\det(B) = -\det(A)$.`, true, T`A swap changes the sign of the determinant.`, 'theorem'],
  [T`If $B$ is obtained from $A$ by adding a multiple of one row to another, then $\det(B) = \det(A)$.`, true, T`This operation does not change the determinant.`, 'theorem'],
  [T`If $B$ is obtained from $A$ by multiplying a row by $c$, then $\det(B) = c\det(A)$.`, true, T`Scaling one row scales the determinant by the same factor.`, 'theorem'],
  [T`If $B$ is obtained from $A$ by multiplying a row by $c$, then $\det(B) = \det(A)$.`, false, T`$\det(B) = c\det(A)$.`, 'theorem'],
  [T`If $B$ is obtained from $A$ by swapping two columns, then $\det(B) = -\det(A)$.`, true, T`Column operations affect the determinant exactly as row operations do.`, 'theorem'],
  [T`If two rows of $A$ are equal, then $\det(A) = 0$.`, true, T`Subtracting one from the other gives a zero row without changing the determinant.`, 'theorem'],
  [T`If $A$ is upper triangular, then $\det(A)$ is the product of the entries on the main diagonal.`, true, T`Expand repeatedly along the first column.`, 'theorem'],
  [T`If $A$ is lower triangular, then $\det(A)$ is the sum of the entries on the main diagonal.`, false, T`It is the <i>product</i> of the diagonal entries.`, 'theorem'],
  [T`When computing a determinant, one may add a multiple of a row to a column.`, false, T`Row operations and column operations are never mixed.`, 'theorem'],
  [T`If $B$ is obtained from $A$ by multiplying a row by $c \neq 0$, then $\det(B) = \frac{1}{c}\det(A)$.`, false, T`$\det(B) = c\det(A)$. The factor $\frac{1}{c}$ goes the other way: $\det(A) = \frac{1}{c}\det(B)$.`, 'theorem'],
  [T`If $B$ is obtained from $A$ by swapping two columns, then $\det(B) = \det(A)$.`, false, T`A column swap changes the sign just as a row swap does: $\det(B) = -\det(A)$.`, 'theorem'],
  [T`If $A \in M_{n\times n}(\mathbb{R})$ and $\det(A) = 0$, then $A$ has two equal rows or a row of zeros.`, false, T`For example, $\begin{bmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ 1 & 1 & 2 \end{bmatrix}$ has determinant $0$ (row 3 is row 1 plus row 2), but no two rows are equal and no row is zero.`, 'theorem'],
  [T`A square matrix is upper triangular if every entry below the main diagonal is zero.`, true, T`That is the definition.`, 'definition'],
  [T`A square matrix is lower triangular if every entry below the main diagonal is zero.`, false, T`Lower triangular means every entry <i>above</i> the main diagonal is zero.`, 'definition'],
  [T`A diagonal matrix is both upper and lower triangular.`, true, T`That is the definition: all entries off the main diagonal are zero.`, 'definition'],
  [T`A diagonal matrix is a square matrix whose diagonal entries are all nonzero.`, false, T`A diagonal matrix is one that is both upper and lower triangular, so its entries <i>off</i> the diagonal are zero; its diagonal entries may be zero (the zero matrix is diagonal).`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'an upper triangular matrix', def: T`a square matrix whose entries below the main diagonal are all zero`,
    wrong: [T`a square matrix whose entries above the main diagonal are all zero`, T`a square matrix whose diagonal entries are all nonzero`, T`a square matrix in reduced row echelon form`] },
  { term: 'a lower triangular matrix', def: T`a square matrix whose entries above the main diagonal are all zero`,
    wrong: [T`a square matrix whose entries below the main diagonal are all zero`, T`a square matrix whose entries on and above the main diagonal are all zero`, T`a square matrix whose diagonal entries are all zero`] },
  { term: 'a diagonal matrix', def: T`a square matrix that is both upper and lower triangular`,
    wrong: [T`a square matrix whose diagonal entries are all nonzero`, T`a square matrix that equals its transpose`, T`a square matrix with exactly one nonzero entry in each row`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the effect of elementary operations on the determinant', ctx: T`$${AB}$, where $B$ is obtained from $A$ by one elementary row (or column) operation`, group: 'determinants and elementary operations',
    stmt: T`Swapping two rows (or columns) gives $\det(B) = -\det(A)$; adding a multiple of one row (or column) to another gives $\det(B) = \det(A)$; multiplying a row (or column) by $c$ gives $\det(B) = c\det(A)$.`,
    wrong: [T`Swapping two rows (or columns) gives $\det(B) = \det(A)$; adding a multiple of one row (or column) to another gives $\det(B) = -\det(A)$; multiplying a row (or column) by $c$ gives $\det(B) = c\det(A)$.`,
      T`Swapping two rows (or columns) gives $\det(B) = -\det(A)$; adding a multiple of one row (or column) to another gives $\det(B) = \det(A)$; multiplying a row (or column) by $c$ gives $\det(B) = \frac{1}{c}\det(A)$.`,
      T`Swapping two rows (or columns) gives $\det(B) = -\det(A)$; adding a multiple of one row (or column) to another gives $\det(B) = \det(A)$; multiplying a row (or column) by $c$ gives $\det(B) = c^n\det(A)$.`] },
  { text: true, name: 'the determinant of a triangular matrix', ctx: T`an upper or lower triangular $A = [a_{ij}] \in M_{n\times n}(\mathbb{R})$`, group: 'determinant of a triangular matrix',
    stmt: T`$\det(A) = a_{11}a_{22}\cdots a_{nn}$.`,
    wrong: [T`$\det(A) = a_{11} + a_{22} + \cdots + a_{nn}$.`, T`$\det(A) = a_{11}a_{nn}$.`, T`$\det(A) = (-1)^n a_{11}a_{22}\cdots a_{nn}$.`] },
];

export default { section: '6.2', questions, trueFalse, definitions, theorems };
