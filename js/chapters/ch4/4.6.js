// Section 4.6: Fundamental Subspaces Associated with a Matrix.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '4.6-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 4.6 or earlier.
// "Find a basis" questions accept any basis of the subspace (see basisAnswer in shared.js).
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, mc, yesno } from '../../util.js';
import {
  R, chainTex, varList, niceMatrix, randPivots, transpose, matVec, rmat, named, matTex, generalSolution,
  setTex, nullBasis, basisAnswer, andList, Mmn,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, bv = T`\vec{b}`;
const Null = T`\operatorname{Null}(A)`, Col = T`\operatorname{Col}(A)`;
const PARAMS = ['s', 't', 'r', 'q'];

/** A random m×n matrix of the given rank with tidy row reduction. */
const randA = (r, m, n, rk) => niceMatrix(r, m, n, randPivots(r, n, rk), { bound: 7 });

def({
  id: '4.6-null-basis', section: '4.6', title: 'Find a basis for the nullspace', ref: 'Nullspace',
  generate(r) {
    const n = r.int(3, 5), m = r.int(2, 3), rk = r.chance(0.15) ? 1 : r.int(2, Math.min(m, n - 1));
    const { A } = randA(r, m, n, rk);
    const { dirs, free, S } = nullBasis(A), params = PARAMS.slice(0, free.length);
    return {
      prompt: T`Find a basis for $${Null}$, where $$${named('A', A)}.$$`,
      answer: basisAnswer({ n, span: dirs, example: dirs }),
      solution: T`$${Null}$ is the solution set of $A${xv} = \vec{0}$. Row reduce $A$:
        ${chainTex(A, S.steps)}
        The free variable${free.length > 1 ? 's are' : ' is'} ${varList(free)}, so
        $$${xv} = ${dirs.map((d, i) => `${params[i]}${col(d)}`).join(' + ')}, \quad ${params.join(', ')} \in \mathbb{R}.$$
        ${dirs.length > 1 ? T`These vectors span $${Null}$ and are linearly independent (each has a $1$ where the others have $0$), so` : T`This nonzero vector spans $${Null}$ and is linearly independent, so`} $$${setTex(dirs)}$$ is a basis and $\dim(${Null}) = ${dirs.length}$. (Any other basis is also correct.)`,
    };
  },
});

def({
  id: '4.6-col-basis', section: '4.6', title: 'Find a basis for the column space', ref: 'Column space',
  generate(r) {
    const m = r.int(3, 4), n = r.int(3, 5), rk = r.chance(0.15) ? 1 : r.int(2, Math.min(m, n) - 1);
    const { A, S } = randA(r, m, n, rk);
    const cols = transpose(A), basis = S.pivots.map(p => cols[p]);
    return {
      prompt: T`Find a basis for $${Col}$, where $$${named('A', A)}.$$`,
      answer: basisAnswer({ n: m, span: cols, example: basis }),
      solution: T`$${Col}$ is spanned by the columns of $A$. Row reduce to find the columns with leading entries:
        ${chainTex(A, S.steps)}
        Leading entries are in column${rk > 1 ? 's' : ''} ${andList(S.pivots.map(p => p + 1))}, so by the Extraction Theorem the corresponding columns <i>of $A$</i> form a basis:
        $$${setTex(basis)},$$ and $\dim(${Col}) = \operatorname{rank}(A) = ${rk}$. (Any other basis is also correct.)`,
    };
  },
});

def({
  id: '4.6-in-null', section: '4.6', title: 'Is the vector in the nullspace?', ref: 'Nullspace', kind: 'concept',
  generate(r) {
    const n = r.int(3, 4), m = r.int(2, 3), yes = r.chance();
    const { A } = randA(r, m, n, Math.min(m, n - 1));
    let x;
    if (yes) {
      const { dirs } = nullBasis(A);
      do { const c = dirs.map(() => r.int(-2, 2)); x = dirs.reduce((s, d, j) => s.map((a, i) => a + c[j] * Number(d[i].valueOf())), Array(n).fill(0)); } while (x.every(a => a === 0));
    } else do x = r.vec(n, -3, 3); while (matVec(A, x).every(a => a === 0));
    const Ax = matVec(A, x);
    return {
      prompt: T`Let $${named('A', A)}$. Is $${xv} = ${col(x)} \in ${Null}$?`,
      answer: yesno(yes),
      solution: T`$${xv} \in ${Null}$ exactly when $A${xv} = \vec{0}$. Here $A${xv} = ${col(Ax)}$, so <b>${yes ? 'yes' : 'no'}</b>.`,
    };
  },
});

def({
  id: '4.6-in-col', section: '4.6', title: 'Is the vector in the column space?', ref: 'Column space and consistency', kind: 'concept',
  generate(r) {
    const m = 3, n = r.int(2, 3), yes = r.chance(), rk = 2;
    const pivots = yes ? randPivots(r, n, rk) : [...randPivots(r, n, rk), n];
    const { A: M, S } = niceMatrix(r, m, n + 1, pivots, { nonzeroCols: n + 1 });
    const A = M.map(row => row.slice(0, n)), b = M.map(row => row[n]);
    const tail = yes
      ? (() => { const { p } = generalSolution(S.R, S.pivots, n); return T`The system is consistent, so <b>yes</b>, $${bv} \in ${Col}$: for example $${bv} = A${col(p)}$.`; })()
      : T`The last row says $0 = 1$, so $A${xv} = ${bv}$ is inconsistent and <b>no</b>, $${bv} \notin ${Col}$.`;
    return {
      prompt: T`Let $${named('A', A)}$ and $${bv} = ${col(b)}$. Is $${bv} \in ${Col}$?`,
      answer: yesno(yes),
      solution: T`$${bv} \in ${Col}$ exactly when $A${xv} = ${bv}$ is consistent. Row reduce $[\,A \mid ${bv}\,]$:
        ${chainTex(M, S.steps, { aug: true })}
        ${tail}`,
    };
  },
});

def({
  id: '4.6-dims', section: '4.6', title: 'Dimensions of the nullspace and column space', ref: 'Rank–Nullity Theorem',
  generate(r) {
    const m = r.int(2, 4), n = r.int(3, 5), rk = r.chance(0.15) ? 1 : r.int(2, Math.min(m, n));
    const { A, S } = randA(r, m, n, rk);
    return {
      prompt: T`Let $$${named('A', A)}.$$ Find $\dim(${Null})$ and $\dim(${Col})$.`,
      answer: { type: 'numbers', labels: [T`\dim(${Null})`, T`\dim(${Col})`], expected: [n - rk, rk] },
      solution: T`Row reduce $A$:
        ${chainTex(A, S.steps)}
        $\operatorname{rank}(A) = ${rk}$, so $\dim(${Col}) = \operatorname{rank}(A) = ${rk}$ and $\dim(${Null}) = \operatorname{nullity}(A) = ${n} - ${rk} = ${n - rk}$.
        Check: $${rk} + ${n - rk} = ${n}$, the number of columns (the Rank–Nullity Theorem).`,
    };
  },
});

def({
  id: '4.6-rank-nullity', section: '4.6', title: 'Use the Rank–Nullity Theorem', ref: 'Rank–Nullity Theorem',
  generate(r) {
    const m = r.int(2, 7), n = r.int(2, 7), rk = r.int(0, Math.min(m, n)), nl = n - rk;
    const ask = r.pick(['nullity', 'rank', 'dimcol']);
    const given = ask === 'nullity' ? T`$\operatorname{rank}(A) = ${rk}$` : ask === 'rank' ? T`$\dim(${Null}) = ${nl}$` : T`$\operatorname{nullity}(A) = ${nl}$`;
    const want = ask === 'nullity' ? T`$\operatorname{nullity}(A)$` : ask === 'rank' ? T`$\operatorname{rank}(A)$` : T`$\dim(${Col})$`;
    return {
      prompt: T`Let $A \in ${Mmn(m, n)}$ with ${given}. Find ${want}.`,
      answer: { type: 'number', expected: ask === 'nullity' ? nl : rk },
      solution: ask === 'nullity'
        ? T`By the Rank–Nullity Theorem, $\operatorname{rank}(A) + \operatorname{nullity}(A) = n = ${n}$, so $\operatorname{nullity}(A) = ${n} - ${rk} = ${nl}$.`
        : T`$${ask === 'rank' ? T`\dim(${Null}) = \operatorname{nullity}(A)` : T`\operatorname{nullity}(A)`} = ${nl}$, and $\operatorname{rank}(A) + \operatorname{nullity}(A) = n = ${n}$ by the Rank–Nullity Theorem, so $${ask === 'rank' ? T`\operatorname{rank}(A)` : T`\dim(${Col}) = \operatorname{rank}(A)`} = ${n} - ${nl} = ${rk}$.`,
    };
  },
});

def({
  id: '4.6-where', section: '4.6', title: 'Where do Null(A) and Col(A) live?', ref: 'Nullspace and column space', kind: 'concept',
  generate(r) {
    let m, n;
    do { m = r.int(2, 6); n = r.int(2, 6); } while (m === n);
    const opt = (a, b) => T`$${Null}$ is a subspace of $${R(a)}$ and $${Col}$ is a subspace of $${R(b)}$`;
    return {
      prompt: T`Let $A \in ${Mmn(m, n)}$. Which of the following is true?`,
      answer: mc(r, opt(n, m), [opt(m, n), opt(n, n), opt(m, m)]),
      solution: T`$${Null} = \{${xv} \in ${R(n)} \mid A${xv} = \vec{0}\}$: $A${xv}$ is defined for $${xv} \in ${R(n)}$ (one entry per column of $A$), so $${Null}$ is a subspace of $${R(n)}$.
        $${Col}$ is spanned by the columns of $A$, which have $${m}$ entries each (one per row), so $${Col}$ is a subspace of $${R(m)}$.`,
    };
  },
});

// ---------- True or false ----------

const AM = T`A \in M_{m \times n}(\mathbb{R})`;
const trueFalse = [
  [T`For $${AM}$, $${Null}$ is a subspace of $\mathbb{R}^n$.`, true, T`It is the solution set of the homogeneous system $A${xv} = \vec{0}$ in $n$ variables.`, 'theorem'],
  [T`For $${AM}$ with $m \neq n$, $${Null}$ is a subspace of $\mathbb{R}^m$.`, false, T`Its vectors $${xv}$ satisfy $A${xv} = \vec{0}$, so they have $n$ entries: $${Null} \subseteq \mathbb{R}^n$.`, 'theorem'],
  [T`For $${AM}$, $${Col}$ is a subspace of $\mathbb{R}^m$.`, true, T`It is the span of the columns of $A$, which lie in $\mathbb{R}^m$.`, 'theorem'],
  [T`For $${AM}$ and $${bv} \in \mathbb{R}^m$, $A${xv} = ${bv}$ is consistent if and only if $${bv} \in ${Col}$.`, true, T`$A${xv}$ is a linear combination of the columns of $A$.`, 'theorem'],
  [T`For $${AM}$, $\dim(${Col}) = \operatorname{rank}(A)$.`, true, T`The columns of $A$ with leading entries in a row echelon form give a basis.`, 'theorem'],
  [T`For $${AM}$ with $m \neq n$, $\operatorname{rank}(A) + \operatorname{nullity}(A) = m$.`, false, T`The Rank–Nullity Theorem says the sum is $n$, the number of columns.`, 'theorem'],
  [T`For $${AM}$, $\operatorname{rank}(A) + \operatorname{nullity}(A) = n$.`, true, T`This is the Rank–Nullity Theorem.`, 'theorem'],
  [T`For every matrix $A$ with RREF $R$, the columns of $R$ that contain leading ones form a basis for $${Col}$.`, false, T`Use the corresponding columns <i>of $A$</i>. Row operations change the column space.`, 'theorem'],
  [T`For $${AM}$, if $${Null} = \{\vec{0}\}$, then $${Col} = \mathbb{R}^m$.`, false, T`$${Null} = \{\vec{0}\}$ means $\operatorname{rank}(A) = n$, which can be less than $m$: for $A = \begin{bmatrix} 1 \\ 0 \end{bmatrix}$, $${Col}$ is a line in $\mathbb{R}^2$.`, 'theorem'],
  [T`For $${AM}$ with $m \neq n$, $\dim(${Null})$ is the number of zero rows in a row echelon form of $A$.`, false, T`There are $m - \operatorname{rank}(A)$ zero rows, but $\dim(${Null}) = n - \operatorname{rank}(A)$, the number of columns without a leading entry.`, 'theorem'],
  [T`For $${AM}$, $${Null} = \{${xv} \in \mathbb{R}^n \mid A${xv} = \vec{0}\}$.`, true, T`That is the definition of the nullspace.`, 'definition'],
  [T`For $${AM}$, $${Col} = \{A${xv} \mid ${xv} \in \mathbb{R}^n\}$.`, true, T`$A${xv}$ runs over all linear combinations of the columns of $A$.`, 'definition'],
  [T`For a nonzero matrix $${AM}$, $${Col}$ is the set of columns of $A$.`, false, T`$${Col}$ is the <i>span</i> of the columns of $A$: all their linear combinations, not just the columns themselves.`, 'definition'],
  [T`For $${AM}$ with $m \neq n$, $${Null} = \{A${xv} \mid ${xv} \in \mathbb{R}^n\}$.`, false, T`That set is $${Col}$. $${Null}$ is the set of $${xv} \in \mathbb{R}^n$ with $A${xv} = \vec{0}$.`, 'definition'],
  [T`For $${AM}$ with $m \neq n$, $\operatorname{nullity}(A) = m - \operatorname{rank}(A)$.`, false, T`$\operatorname{nullity}(A) = n - \operatorname{rank}(A)$, the number of free variables of $A${xv} = \vec{0}$.`, 'definition'],
  [T`The nullspace of $A$ is also called the kernel of $A$.`, true, T`Both names are used.`, 'definition'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`the nullspace of $A$`, def: T`the set $\{${xv} \in \mathbb{R}^n \mid A${xv} = \vec{0}\}$`,
    wrong: [T`the set $\{A${xv} \mid ${xv} \in \mathbb{R}^n\}$`, T`the set $\{${xv} \in \mathbb{R}^n \mid A${xv} \neq \vec{0}\}$`, T`the set $\{${xv} \in \mathbb{R}^m \mid A^T${xv} = \vec{0}\}$`] },
  // The full definition names the columns, so "Which term?" shows only the set.
  { term: T`the column space of $A$`, def: T`the set $\{A${xv} \mid ${xv} \in \mathbb{R}^n\}$, the span of the columns of $A$`, quote: T`the set $\{A${xv} \mid ${xv} \in \mathbb{R}^n\}$`,
    excl: [T`the span of a set $S = \{\vec{v}_1, \ldots, \vec{v}_k\}$`],
    wrong: [T`the set containing just the $n$ columns of $A$`, T`the set $\{A^T${xv} \mid ${xv} \in \mathbb{R}^m\}$, the span of the rows of $A$`,
      T`the set $\{${xv} \in \mathbb{R}^n \mid A${xv} = \vec{0}\}$, the solution set of $A${xv} = \vec{0}$`] },
  { term: T`the nullity of $A$`, def: T`the number $n - \operatorname{rank}(A)$, for $A \in M_{m\times n}(\mathbb{R})$`,
    wrong: [T`the number $m - \operatorname{rank}(A)$, for $A \in M_{m\times n}(\mathbb{R})$`, T`the number $n - m$, for $A \in M_{m\times n}(\mathbb{R})$`, T`the number of zero columns of $A$, for $A \in M_{m\times n}(\mathbb{R})$`] },
];

// ---------- Recall a theorem ----------

const ctx = T`$${AM}$`;
const theorems = [
  { text: true, name: 'the Rank–Nullity Theorem', ctx, group: 'the Rank–Nullity Theorem',
    stmt: T`$\operatorname{rank}(A) + \operatorname{nullity}(A) = n$.`,
    wrong: [T`$\operatorname{rank}(A) + \operatorname{nullity}(A) = m$.`, T`$\operatorname{rank}(A) = \operatorname{nullity}(A)$.`, T`$\operatorname{rank}(A) + \operatorname{nullity}(A) = mn$.`] },
  { text: true, name: 'the dimensions of the fundamental subspaces', ctx,
    stmt: T`$\dim(${Null}) = \operatorname{nullity}(A)$ and $\dim(${Col}) = \operatorname{rank}(A)$.`,
    wrong: [T`$\dim(${Null}) = \operatorname{rank}(A)$ and $\dim(${Col}) = \operatorname{nullity}(A)$.`, T`$\dim(${Null}) = n$ and $\dim(${Col}) = m$.`, T`$\dim(${Null}) = \dim(${Col})$.`] },
  { text: true, name: 'the column-space test for consistency', ctx: T`$${AM}$ and $${bv} \in \mathbb{R}^m$`,
    stmt: T`$A${xv} = ${bv}$ is consistent if and only if $${bv} \in ${Col}$.`,
    wrong: [T`$A${xv} = ${bv}$ is consistent if and only if $${bv} \in ${Null}$.`, T`$A${xv} = ${bv}$ is consistent if and only if $${Null} = \{\vec{0}\}$.`, T`$A${xv} = ${bv}$ is consistent if and only if $${bv}$ is a column of $A$.`] },
  { text: true, name: T`the fact that $${Null}$ and $${Col}$ are subspaces`, ctx,
    stmt: T`$${Null}$ is a subspace of $\mathbb{R}^n$ and $${Col}$ is a subspace of $\mathbb{R}^m$.`,
    wrong: [T`$${Null}$ is a subspace of $\mathbb{R}^m$ and $${Col}$ is a subspace of $\mathbb{R}^n$.`, T`$${Null}$ and $${Col}$ are subspaces of $\mathbb{R}^n$.`, T`$${Null}$ and $${Col}$ are subspaces of $\mathbb{R}^m$.`] },
];

export default { section: '4.6', questions, trueFalse, definitions, theorems };
