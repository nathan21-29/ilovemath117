// Section 3.3: The Matrix Equation Ax = b.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '3.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 3.3 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, lc, mc, yesno, F, num } from '../../util.js';
import { matTex, named, rmat, transpose, matVec, sysTex, chainTex, niceMatrix, randMatrix, R } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, bv = T`\vec{b}`, sv = T`\vec{s}`;
const a = j => T`\vec{a}_{${j}}`;
const split = M => [M.map(row => row.slice(0, -1)), M.map(row => row[row.length - 1])];
const eqTex = (A, b) => T`${matTex(A)}${xv} = ${col(b)}`;

def({
  id: '3.3-matrix-eq', section: '3.3', title: 'Write the matrix equation', ref: 'Matrix equation of a system', kind: 'concept',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3);
    let A, b;
    do { A = randMatrix(r, m, n, -6, 6, 0.2); b = Array.from({ length: m }, () => r.int(-9, 9)); } while (b.every(v => v === 0));
    const right = eqTex(A, b), negb = b.map(v => -v);
    const other = m === n ? transpose(A) : A.map(row => [row[1], row[0], ...row.slice(2)]);
    const cands = [
      eqTex(A, negb), eqTex(other, b), eqTex(other, negb), eqTex([A[1], A[0], ...A.slice(2)], b),
      eqTex(A.map(row => [...row.slice(0, -1), row[n - 1] + 1]), b), eqTex(A.map(row => [row[0] + 1, ...row.slice(1)]), b),
    ];
    const wrongs = r.sample([...new Set(cands)].filter(c => c !== right), 3);
    return {
      prompt: T`Which matrix equation $A${xv} = ${bv}$ represents the system $$${sysTex(A, b)}$$ Here $${xv} = ${col(Array.from({ length: n }, (_, j) => `x_${j + 1}`))}$.`,
      answer: mc(r, `$${right}$`, wrongs.map(w => `$${w}$`)),
      solution: T`$A$ is the coefficient matrix (row $i$ holds the coefficients of equation $i$) and $${bv}$ is the constant vector: $$${right}.$$`,
    };
  },
});

def({
  id: '3.3-is-solution', section: '3.3', title: 'Is the vector a solution of Ax = b?', ref: 'Solution of a matrix equation', kind: 'concept',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 4), A = rmat(r, m, n, -4, 4), s = r.vec(n, -3, 3);
    const b = matVec(A, s), yes = r.chance();
    if (!yes) b[r.int(0, m - 1)] += r.pick([-2, -1, 1, 2]);
    const As = matVec(A, s);
    return {
      prompt: T`Let $${named('A', A)}$ and $${bv} = ${col(b)}$. Is $${sv} = ${col(s)}$ a solution of $A${xv} = ${bv}$?`,
      answer: yesno(yes),
      solution: T`Compute $A${sv} = ${col(As)}$${yes ? T`, which equals $${bv}$. <b>Yes</b>, $${sv}$ is a solution.` : T`, which is not $${bv}$. <b>No</b>, $${sv}$ is not a solution.`}`,
    };
  },
});

def({
  id: '3.3-combo-cols', section: '3.3', title: 'Write b as a combination of the columns', ref: 'Solutions and linear combinations of columns',
  generate(r) {
    const n = r.int(2, 3), m = r.chance(0.6) ? n : n + 1;
    const { A: M, S } = niceMatrix(r, m, n + 1, [...Array(n).keys()], { nonzeroCols: n, extra: B => B.some(row => row[n] !== 0) });
    const [A, b] = split(M), s = S.R.slice(0, n).map(row => Number(row[n].valueOf()));
    const cols = transpose(A), cs = cols.map((_, j) => `c_${j + 1}`);
    const combo = cols.map((c, j) => [c, s[j]]).filter(([, k]) => k !== 0)
      .map(([c, k], i) => `${i ? (k < 0 ? '- ' : '+ ') : k < 0 ? '-' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}${col(c)}`).join(' ');
    return {
      prompt: T`Let $${named('A', A)}$ and $${bv} = ${col(b)}$. Find scalars $${cs.join(', ')}$ with $${bv} = ${cs.map((c, j) => c + a(j + 1)).join(' + ')}$, where $${cols.map((_, j) => a(j + 1)).join(', ')}$ are the columns of $A$.`,
      answer: { type: 'numbers', labels: cs, expected: s },
      solution: T`Writing $${bv}$ as a combination of the columns of $A$ is the same as solving $A${xv} = ${bv}$. Row reduce $[\,A \mid ${bv}\,]$:
        ${chainTex(M, S.steps, { aug: true })}
        So $${xv} = ${col(s)}$, i.e. $$${bv} = ${combo}.$$`,
    };
  },
});

def({
  id: '3.3-in-span', section: '3.3', title: 'Is b a combination of the columns?', ref: 'Solutions and linear combinations of columns', kind: 'concept',
  generate(r) {
    const yes = r.chance(), n = 2, m = 3;
    const { A: M, S } = niceMatrix(r, m, n + 1, yes ? [0, 1] : [0, 1, 2], { nonzeroCols: n, extra: B => B.some(row => row[n] !== 0) });
    const [A, b] = split(M);
    return {
      prompt: T`Let $${named('A', A)}$ and $${bv} = ${col(b)}$. Can $${bv}$ be written as a linear combination of the columns of $A$?`,
      answer: yesno(yes),
      solution: T`$${bv}$ is a combination of the columns of $A$ exactly when $A${xv} = ${bv}$ is consistent. Row reduce:
        ${chainTex(M, S.steps, { aug: true })}
        ${yes ? T`<b>Yes</b>: the system is consistent, with $${xv} = ${col(S.R.slice(0, 2).map(row => row[2]))}$, so $${bv} = ${lc(S.R.slice(0, 2).map(row => row[2]), [a(1), a(2)])}$.`
          : T`<b>No</b>: the last row says $0 = 1$, so the system is inconsistent.`}`,
    };
  },
});

def({
  id: '3.3-affine', section: '3.3', title: 'Which combination is still a solution?', ref: 'Matrix equation of a system', kind: 'concept',
  generate(r) {
    const x1 = T`\vec{x}_1`, x2 = T`\vec{x}_2`;
    const pick = () => F(r.int(-4, 5), r.pick([1, 1, 2, 3]));
    // c = 0 or 1 would make the answer x_2 or x_1, which the prompt already calls a solution.
    let c;
    do c = pick(); while (c.equals(0) || c.equals(1));
    const right = [c, F(1).sub(c)];
    const wrongs = [];
    for (let t = 0; wrongs.length < 3 && t < 50; t++) {
      const p = pick(), q = pick();
      if (p.add(q).equals(1) || (p.equals(0) && q.equals(0))) continue;
      const tex = `$${lc([p, q], [x1, x2])}$`;
      if (!wrongs.includes(tex) && tex !== `$${lc(right, [x1, x2])}$`) wrongs.push(tex);
    }
    return {
      prompt: T`Let $A \in M_{m \times n}(\mathbb{R})$ and $${bv} \neq \vec{0}$. If $${x1}$ and $${x2}$ are solutions of $A${xv} = ${bv}$, which of the following must also be a solution?`,
      answer: mc(r, `$${lc(right, [x1, x2])}$`, wrongs),
      solution: T`For scalars $p, q$: $A(p${x1} + q${x2}) = pA${x1} + qA${x2} = (p + q)${bv}$, which equals $${bv}$ exactly when $p + q = 1$ (as $${bv} \neq \vec{0}$).
        Here $${num(right[0])} + ${num(right[1]).startsWith('-') ? `(${num(right[1])})` : num(right[1])} = 1$.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`The system $A${xv} = ${bv}$ is consistent if and only if $${bv}$ is a linear combination of the columns of $A$.`, true, T`$A${xv}$ is exactly a linear combination of the columns of $A$ with coefficients the entries of $${xv}$.`, 'theorem'],
  [T`If $${sv}$ solves $A${xv} = ${bv}$, then the entries of $${sv}$ are coefficients that express $${bv}$ as a linear combination of the columns of $A$.`, true, T`$A${sv} = s_1${a(1)} + \cdots + s_n${a('n')} = ${bv}$.`, 'theorem'],
  [T`The matrix equation $A${xv} = \vec{0}$ represents a homogeneous system.`, true, T`Every constant term is $0$.`, 'definition'],
  [T`If $${T`\vec{x}_1`}$ and $${T`\vec{x}_2`}$ solve $A${xv} = ${bv}$ with $${bv} \neq \vec{0}$, then so does $${T`\vec{x}_1`} + ${T`\vec{x}_2`}$.`, false, T`$A(${T`\vec{x}_1`} + ${T`\vec{x}_2`}) = 2${bv} \neq ${bv}$.`, 'theorem'],
  [T`Any linear combination of solutions of $A${xv} = \vec{0}$ is again a solution of $A${xv} = \vec{0}$.`, true, T`$A(c_1${T`\vec{x}_1`} + \cdots + c_k${T`\vec{x}_k`}) = c_1\vec{0} + \cdots + c_k\vec{0} = \vec{0}$.`, 'theorem'],
  [T`In the matrix equation of a system of $m$ equations in $n$ variables, $${xv} \in \mathbb{R}^m$.`, false, T`$${xv}$ is the vector of the $n$ variables, so $${xv} \in \mathbb{R}^n$; it is $${bv}$ that lies in $\mathbb{R}^m$.`, 'definition'],
  [T`In the matrix equation $A${xv} = ${bv}$ of a system of $m$ equations in $n$ variables, $A \in M_{n \times m}(\mathbb{R})$.`, false, T`Row $i$ of the coefficient matrix holds the $n$ coefficients of equation $i$, so $A \in M_{m \times n}(\mathbb{R})$.`, 'definition'],
  [T`For $A \in M_{m \times n}(\mathbb{R})$ and $${bv} \in \mathbb{R}^m$, a vector $${sv} \in \mathbb{R}^n$ is a solution of $A${xv} = ${bv}$ exactly when $A${sv} = ${bv}$.`, true, T`This is the definition of a solution of a matrix equation.`, 'definition'],
  [T`If $A${xv} = ${bv}$ is consistent, then $${bv}$ is one of the columns of $A$.`, false, T`Consistency only says that $${bv}$ is a linear combination of the columns. For example $${matTex([[1, 0], [0, 1]])}${xv} = ${col([1, 1])}$ has the solution $${xv} = ${col([1, 1])}$, but $${col([1, 1])}$ is not a column.`, 'theorem'],
  [T`If $${T`\vec{x}_1`}$ and $${T`\vec{x}_2`}$ solve $A${xv} = ${bv}$ with $${bv} \neq \vec{0}$, then so does $${T`\vec{x}_1`} - ${T`\vec{x}_2`}$.`, false, T`$A(${T`\vec{x}_1`} - ${T`\vec{x}_2`}) = ${bv} - ${bv} = \vec{0} \neq ${bv}$: the difference solves the homogeneous system $A${xv} = \vec{0}$ instead.`, 'theorem'],
];

// ---------- Match the definition ----------

const VARS = T`$${xv}$ the vector of variables and $${bv}$ the constant vector`;
const definitions = [
  { term: 'the matrix equation of a system', def: T`$A${xv} = ${bv}$, where $A$ is the coefficient matrix, ${VARS}`,
    wrong: [T`$${xv}A = ${bv}$, where $A$ is the coefficient matrix, ${VARS}`, T`$A${xv} = ${bv}$, where $A$ is the augmented matrix, ${VARS}`,
      T`$A${bv} = ${xv}$, where $A$ is the coefficient matrix, ${VARS}`] },
  { term: T`a solution of the matrix equation $A${xv} = ${bv}$`, def: T`a vector $${sv}$ with $A${sv} = ${bv}$`,
    wrong: [T`a vector $${sv}$ with $A${sv} = \vec{0}$`, T`a vector $${sv}$ with $${sv}A = ${bv}$`, T`a vector $${sv}$ with $${sv} = A${bv}$`] },
];

// ---------- Recall a theorem ----------

const AB = T`$A \in M_{m \times n}(\mathbb{R})$ with columns $${a(1)}, \ldots, ${a('n')}$, and $${bv} \in \mathbb{R}^m$`;
const theorems = [
  { text: true, name: T`the result linking consistency of $A${xv} = ${bv}$ to the columns of $A$`, ctx: AB,
    stmt: T`$A${xv} = ${bv}$ is consistent if and only if $${bv}$ is a linear combination of the columns of $A$.`,
    wrong: [T`$A${xv} = ${bv}$ is consistent if and only if $${bv}$ is one of the columns of $A$.`, T`$A${xv} = ${bv}$ is consistent if and only if $${bv}$ is a linear combination of the rows of $A$.`, T`$A${xv} = ${bv}$ is consistent if and only if $${bv} \neq \vec{0}$.`] },
  { text: true, name: T`the result linking solutions of $A${xv} = ${bv}$ to the columns of $A$`, ctx: AB,
    stmt: T`$${sv}$ solves $A${xv} = ${bv}$ if and only if $s_1${a(1)} + \cdots + s_n${a('n')} = ${bv}$.`,
    wrong: [T`$${sv}$ solves $A${xv} = ${bv}$ if and only if $s_1 + \cdots + s_n = b_1 + \cdots + b_m$.`, T`$${sv}$ solves $A${xv} = ${bv}$ if and only if $${sv}$ is a column of $A$.`, T`$${sv}$ solves $A${xv} = ${bv}$ if and only if $${sv} \cdot ${bv} = 0$.`] },
];

export default { section: '3.3', questions, trueFalse, definitions, theorems };
