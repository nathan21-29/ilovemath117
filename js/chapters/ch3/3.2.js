// Section 3.2: The Matrix–Vector Product.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '3.2-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 3.2 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, num, paren, lc, add, scale, mc } from '../../util.js';
import { matTex, named, rmat, transpose, matVec, flat, size, R } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, yv = T`\vec{y}`;
const e = i => T`\vec{e}_{${i}}`;

/** Ax written as a linear combination of the columns of A. */
const colCombo = (A, x) => transpose(A).map((c, j) => `${j ? (x[j] < 0 ? '- ' : '+ ') : x[j] < 0 ? '-' : ''}${Math.abs(x[j]) === 1 ? '' : Math.abs(x[j])}${col(c)}`).join(' ');

def({
  id: '3.2-product', section: '3.2', title: 'Compute a matrix–vector product', ref: 'Matrix–vector product',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3), A = rmat(r, m, n, -5, 5), x = r.vec(n, -4, 4).map(a => a || 1);
    const Ax = matVec(A, x);
    const dots = A.map(row => row.map((a, j) => `(${a})(${x[j]})`).join(' + '));
    return {
      prompt: T`Let $${named('A', A)}$ and $${xv} = ${col(x)}$. Compute $A${xv}$.`,
      answer: { type: 'vector', n: m, expected: Ax },
      solution: T`$A${xv}$ is the linear combination of the columns of $A$ with coefficients the entries of $${xv}$:
        $$A${xv} = ${colCombo(A, x)} = ${col(Ax)}.$$
        Equivalently, entry $i$ is the dot product of row $i$ of $A$ with $${xv}$, e.g. the first entry is $${dots[0]} = ${Ax[0]}$.`,
    };
  },
});

def({
  id: '3.2-defined', section: '3.2', title: 'Is the product defined?', ref: 'Matrix–vector product', kind: 'concept',
  generate(r) {
    const m = r.int(2, 4), n = r.int(2, 4), k = r.chance(0.6) ? n : r.pick([2, 3, 4].filter(v => v !== n));
    const A = rmat(r, m, n, -6, 6), x = r.vec(k, -5, 5);
    const opts = ['Not defined', ...[2, 3, 4].map(v => T`$A${xv} \in ${R(v)}$`)];
    const correct = k === n ? opts[m - 1] : opts[0];
    return {
      prompt: T`Let $${named('A', A)}$ and $${xv} = ${col(x)}$. Is $A${xv}$ defined, and if so, where does it live?`,
      answer: mc(r, correct, opts.filter(o => o !== correct)),
      solution: k === n
        ? T`$A$ is $${size(m, n)}$ and $${xv} \in ${R(n)}$: the number of entries of $${xv}$ matches the number of columns of $A$. The product is a combination of the columns of $A$, which are in $${R(m)}$, so $A${xv} \in ${R(m)}$.`
        : T`$A$ has $${n}$ columns but $${xv} \in ${R(k)}$. The product $A${xv}$ is only defined when $${xv}$ has as many entries as $A$ has columns, so it is <b>not defined</b>.`,
    };
  },
});

def({
  id: '3.2-column', section: '3.2', title: 'Multiply by a standard basis vector', ref: 'Matrix–vector product',
  generate(r) {
    const m = r.int(2, 4), n = r.int(2, 4), A = rmat(r, m, n, -9, 9), i = r.int(1, n);
    const ei = Array.from({ length: n }, (_, j) => +(j === i - 1));
    const ord = ['first', 'second', 'third', 'fourth'][i - 1];
    return {
      prompt: T`Let $${named('A', A)}$ and let $${e(i)}$ be the ${ord} standard basis vector of $${R(n)}$. Compute $A${e(i)}$.`,
      answer: { type: 'vector', n: m, expected: matVec(A, ei) },
      solution: T`$A${e(i)}$ is the combination of the columns of $A$ with coefficient $1$ on column $${i}$ and $0$ on the others, so it is column $${i}$ of $A$:
        $$A${e(i)} = ${col(matVec(A, ei))}.$$`,
    };
  },
});

def({
  id: '3.2-find-A', section: '3.2', title: 'Find a matrix from its columns', ref: 'Matrix–vector product',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3), A = rmat(r, m, n, -6, 6);
    const cols = transpose(A);
    const given = cols.map((c, j) => T`A${e(j + 1)} = ${col(c)}`).join(T`, \quad `);
    return {
      prompt: T`Let $A \in M_{${m} \times ${n}}(\mathbb{R})$ satisfy $$${given}.$$ Find $A$.`,
      answer: { type: 'matrix', rows: m, cols: n, expected: flat(A) },
      solution: T`$A${e('j')}$ is column $j$ of $A$, so the given vectors are the columns of $A$ in order: $$${named('A', A)}.$$`,
    };
  },
});

def({
  id: '3.2-entry', section: '3.2', title: 'One entry of a product', ref: 'Matrix–vector product via dot products',
  generate(r) {
    const m = r.int(3, 4), n = r.int(3, 4), A = rmat(r, m, n, -5, 5), x = r.vec(n, -4, 4);
    const i = r.int(1, m), Ax = matVec(A, x);
    const terms = A[i - 1].map((a, j) => `(${a})(${x[j]})`).join(' + ');
    return {
      prompt: T`Let $${named('A', A)}$ and $${xv} = ${col(x)}$. Find entry $${i}$ of $A${xv}$, without computing the other entries.`,
      answer: { type: 'number', expected: Ax[i - 1] },
      solution: T`Entry $${i}$ of $A${xv}$ is the dot product of row $${i}$ of $A$ with $${xv}$: $$${terms} = ${Ax[i - 1]}.$$`,
    };
  },
});

def({
  id: '3.2-linearity', section: '3.2', title: 'Use properties of the product', ref: 'Properties of the matrix–vector product',
  generate(r) {
    const m = r.int(2, 3), u = r.vec(m, -6, 6), v = r.vec(m, -6, 6), c = r.nz(-4, 4), d = r.nz(-4, 4);
    const res = add(scale(c, u), scale(d, v));
    return {
      prompt: T`A matrix $A$ satisfies $A${xv} = ${col(u)}$ and $A${yv} = ${col(v)}$. Compute $A(${lc([c, d], [xv, yv])})$.`,
      answer: { type: 'vector', n: m, expected: res },
      solution: T`The matrix–vector product distributes over sums and lets scalars move out:
        $$A(${lc([c, d], [xv, yv])}) = ${lc([c, d], [T`A${xv}`, T`A${yv}`])} = ${c === 1 ? '' : c === -1 ? '-' : c}${col(u)} ${d < 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}${col(v)} = ${col(res)}.$$`,
    };
  },
});

def({
  id: '3.2-identity', section: '3.2', title: 'Use the identity matrix', ref: 'Identity matrix',
  generate(r) {
    const n = r.int(2, 3), A = rmat(r, n, n, -5, 5), x = r.vec(n, -4, 4), c = r.nz(-3, 3);
    const Ax = matVec(A, x), res = add(Ax, scale(c, x));
    const sgn = c < 0 ? '-' : '+', k = Math.abs(c) === 1 ? '' : Math.abs(c);
    const lhs = T`(A ${sgn} ${k}I_${n})${xv}`;
    return {
      prompt: T`Let $${named('A', A)}$ and $${xv} = ${col(x)}$. Compute $${lhs}$, where $I_${n}$ is the $${n} \times ${n}$ identity matrix.`,
      answer: { type: 'vector', n, expected: res },
      solution: T`Distribute, then use $I_n${xv} = ${xv}$:
        $$${lhs} = A${xv} ${sgn} ${k}I_${n}${xv} = A${xv} ${sgn} ${k}${xv} = ${col(Ax)} ${sgn} ${k}${col(x)} = ${col(res)}.$$`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`If $A \in M_{2 \times 3}(\mathbb{R})$ and $${xv} \in ${R(2)}$, then $A${xv}$ is defined.`, false, T`$${xv}$ must have as many entries as $A$ has columns ($3$).`, 'definition'],
  [T`If $A \in M_{m \times n}(\mathbb{R})$ and $${xv} \in \mathbb{R}^n$, then $A${xv} \in \mathbb{R}^m$.`, true, T`$A${xv}$ is a linear combination of the columns of $A$, which are in $\mathbb{R}^m$.`, 'definition'],
  [T`$A${e('i')}$ is the $i$th row of $A$.`, false, T`$A${e('i')}$ is the $i$th <i>column</i> of $A$.`, 'definition'],
  [T`The identity matrix $I_n$ is the $n \times n$ matrix whose entries are all $1$.`, false, T`$I_n$ has $1$s on the main diagonal and $0$s elsewhere.`, 'definition'],
  [T`If $A = [\,\vec{a}_1 \cdots \vec{a}_n\,] \in M_{m \times n}(\mathbb{R})$ and $${xv} \in \mathbb{R}^n$, then $A${xv} = x_1\vec{a}_1 + \cdots + x_n\vec{a}_n$.`, true, T`This is the definition of the matrix–vector product.`, 'definition'],
  [T`For $A \in M_{m \times n}(\mathbb{R})$ and $${xv} \in \mathbb{R}^n$, entry $i$ of $A${xv}$ is the dot product of row $i$ of $A$ with $${xv}$.`, true, T`Writing out $x_1\vec{a}_1 + \cdots + x_n\vec{a}_n$ entry by entry gives $a_{i1}x_1 + \cdots + a_{in}x_n$ in entry $i$.`, 'definition'],
  [T`If $A${xv} = \vec{0}$, then $A$ is a zero matrix or $${xv} = \vec{0}$.`, false, T`For example $${matTex([[1, 1], [1, 1]])}${col([1, -1])} = ${col([0, 0])}$.`, 'theorem'],
  [T`If $A${xv} = B${xv}$ for one nonzero vector $${xv}$, then $A = B$.`, false, T`One vector is not enough; the Matrix Equality Theorem needs $A${xv} = B${xv}$ for <i>every</i> $${xv}$.`, 'theorem'],
  [T`If $A, B \in M_{m \times n}(\mathbb{R})$ and $A${xv} = B${xv}$ for every $${xv} \in \mathbb{R}^n$, then $A = B$.`, true, T`This is the Matrix Equality Theorem: take $${xv} = ${e('i')}$ to compare columns.`, 'theorem'],
  [T`$A(${xv} + ${yv}) = A${xv} + A${yv}$ whenever the products are defined.`, true, T`This is a property of the matrix–vector product.`, 'theorem'],
  [T`$I_n${xv} = ${xv}$ for every $${xv} \in \mathbb{R}^n$.`, true, T`That is why $I_n$ is called the identity matrix.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: T`the matrix–vector product $A${xv}$`, def: T`$x_1\vec{a}_1 + \cdots + x_n\vec{a}_n$, where $\vec{a}_1, \ldots, \vec{a}_n$ are the columns of $A$`,
    wrong: [T`the vector whose entries are $a_{11}x_1, a_{22}x_2, \ldots$`, T`$x_1\vec{r}_1 + \cdots + x_m\vec{r}_m$, where $\vec{r}_1, \ldots, \vec{r}_m$ are the rows of $A$`,
      T`$(x_1 + \cdots + x_n)(\vec{a}_1 + \cdots + \vec{a}_n)$, where $\vec{a}_1, \ldots, \vec{a}_n$ are the columns of $A$`] },
  { term: 'the identity matrix', def: T`the $n \times n$ matrix $I_n$ with $1$s on the main diagonal and $0$s elsewhere`,
    quote: T`the $n \times n$ matrix with $1$s on the main diagonal and $0$s elsewhere`,
    wrong: [T`the $n \times n$ matrix $I_n$ whose entries are all $1$`, T`the $n \times n$ matrix $I_n$ whose entries are all $0$`,
      T`the $n \times n$ matrix $I_n$ with $0$s on the main diagonal and $1$s elsewhere`] },
];

// ---------- Recall a theorem ----------

const PR = T`A, B \in M_{m \times n}(\mathbb{R}),\ ${xv}, ${yv} \in \mathbb{R}^n,\ c \in \mathbb{R}`;
const theorems = [
  { name: 'the Matrix Equality Theorem', ctx: T`A, B \in M_{m \times n}(\mathbb{R})`, group: 'the Matrix Equality Theorem',
    stmt: T`\text{if } A${xv} = B${xv} \text{ for every } ${xv} \in \mathbb{R}^n, \text{ then } A = B`,
    wrong: [T`\text{if } A${xv} = B${xv} \text{ for some nonzero } ${xv}, \text{ then } A = B`, T`\text{if } A${e(1)} = B${e(1)}, \text{ then } A = B`, T`\text{if } A${xv} = B${xv} \text{ for every } ${xv} \in \mathbb{R}^n, \text{ then } A = B^T`] },
  { name: 'a property of the matrix–vector product', ctx: PR, group: 'the Properties of the Matrix–Vector Product',
    stmt: T`A(${xv} + ${yv}) = A${xv} + A${yv}`, wrong: [T`A(${xv} + ${yv}) = A${xv} + ${yv}`, T`A(${xv} + ${yv}) = A${xv} - A${yv}`, T`A(${xv} + ${yv}) = 2A${xv}`] },
  { name: 'a property of the matrix–vector product', ctx: PR, group: 'the Properties of the Matrix–Vector Product',
    stmt: T`A(c${xv}) = c(A${xv}) = (cA)${xv}`, wrong: [T`A(c${xv}) = A${xv}`, T`A(c${xv}) = A${xv} + c${xv}`, T`A(c${xv}) = (cA)(c${xv})`] },
  { name: 'a property of the matrix–vector product', ctx: PR, group: 'the Properties of the Matrix–Vector Product',
    stmt: T`(A + B)${xv} = A${xv} + B${xv}`, wrong: [T`(A + B)${xv} = A${xv} - B${xv}`, T`(A + B)${xv} = A${xv} + B${yv}`, T`(A + B)${xv} = A(B${xv})`] },
];

export default { section: '3.2', questions, trueFalse, definitions, theorems };
