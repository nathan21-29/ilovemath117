// Section 6.3: Properties of Determinants.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '6.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (none new in this section),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 6.3 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, F, num, paren } from '../../util.js';
import { named, det, dn, randDetMatrix, matMul, transpose } from './shared.js';

const questions = [];
const def = q => questions.push(q);

/** A factor L^p (p ≠ 0), optionally transposed; contributes det(L)^p. */
function factorTex({ L, p, t }) {
  if (t) return p === 1 ? T`${L}^T` : T`(${L}^T)^{${p}}`;
  if (p === 1) return L;
  if (p === -1) return T`${L}^{-1}`;
  return p > 0 ? T`${L}^{${p}}` : T`(${L}^{-1})^{${-p}}`;
}
const powTex = (d, p) => (p === 1 ? `(${d})` : `(${d})^{${p}}`);

def({
  id: '6.3-scalar', section: '6.3', title: 'Determinant of a scalar multiple', ref: 'Properties of determinants',
  generate(r) {
    let n, c, d, v;
    do { n = r.int(2, 5); c = r.pick([2, 3, -1, -2, -3]); d = r.nz(-5, 5); v = c ** n * d; } while (Math.abs(v) > 300);
    return {
      prompt: T`Let $A \in M_{${n}\times ${n}}(\mathbb{R})$ with $\det(A) = ${d}$. Find $\det(${c === -1 ? '-' : c}A)$.`,
      answer: { type: 'number', expected: v },
      solution: T`Multiplying $A$ by $c$ multiplies each of its $${n}$ rows by $c$, so $\det(cA) = c^n\det(A)$:
        $$\det(${c === -1 ? '-' : c}A) = (${c})^{${n}}(${d}) = ${v}.$$`,
    };
  },
});

def({
  id: '6.3-expr', section: '6.3', title: 'Determinant of a product expression', ref: 'Properties of determinants',
  generate(r) {
    const letters = ['A', 'B', 'C'], d = { A: r.pick([2, -2, 3, -1, 4]), B: r.pick([-3, 2, 5, -2, 1]), C: r.pick([2, -4, 3, 6, -1]) };
    let fs, n, c, v;
    do {
      const k = r.int(2, 4);
      fs = Array.from({ length: k }, () => { const p = r.pick([1, 1, 2, 3, -1, -1, -2]); return { L: r.pick(letters), p, t: p > 0 && r.chance(0.3) }; });
      n = r.int(2, 4); c = r.chance(0.4) ? r.pick([2, -1, 3, -2]) : 1;
      v = F(c).pow(n);
      fs.forEach(f => { v = v.mul(F(d[f.L]).pow(f.p)); });
      // Neighbouring factors of the same matrix would merge or cancel (AA, C^{-1}C).
    } while (Math.abs(dn(v)) > 300 || Number(v.d) > 64 || fs.some((f, i) => i && f.L === fs[i - 1].L));
    const expr = `${c === 1 ? '' : c === -1 ? '-' : c}${fs.map(factorTex).join('')}`;
    const used = [...new Set(fs.map(f => f.L))].sort();
    return {
      prompt: T`Let $${used.join(', ')} \in M_{${n}\times ${n}}(\mathbb{R})$ with ${used.map(L => T`$\det(${L}) = ${d[L]}$`).join(', ')}. Find $\det(${expr})$.`,
      answer: { type: 'number', expected: dn(v) },
      solution: T`Use $\det(XY) = \det(X)\det(Y)$, $\det(X^T) = \det(X)$, $\det(X^{-1}) = \frac{1}{\det(X)}$${c === 1 ? '' : T` and $\det(cX) = c^n\det(X)$`}:
        $$\det(${expr}) = ${c === 1 ? '' : `(${c})^{${n}}`}${fs.map(f => powTex(d[f.L], f.p)).join('')} = ${num(v)}.$$`,
    };
  },
});

def({
  id: '6.3-matrices', section: '6.3', title: 'Use det(AB) = det(A)det(B)', ref: 'Properties of determinants',
  generate(r) {
    const n = 2, B = randDetMatrix(r, n);
    let A; do A = randDetMatrix(r, n); while (A[0][1] === 0 && A[1][0] === 0 && Math.abs(A[0][0]) === 1 && A[0][0] === A[1][1]); // not ±I
    const dA = dn(det(A)), dB = dn(det(B));
    const kind = r.pick(Math.abs(dA) === 1 ? ['ABT', 'A3', 'BinvA'] : ['ABT', 'Ainv', 'A3', 'BinvA']);
    const usesB = kind === 'ABT' || kind === 'BinvA';
    const tex = { ABT: T`AB^T`, Ainv: T`A^{-1}`, A3: T`A^{3}`, BinvA: T`B^{-1}AB` }[kind];
    const v = { ABT: F(dA * dB), Ainv: F(1, 1).div(dA), A3: F(dA ** 3), BinvA: F(dA) }[kind];
    const how = {
      ABT: T`\det(A)\det(B^T) = \det(A)\det(B) = (${dA})(${dB})`,
      Ainv: T`\frac{1}{\det(A)}`,
      A3: T`\det(A)^3 = (${dA})^3`,
      BinvA: T`\frac{1}{\det(B)}\det(A)\det(B) = \det(A)`,
    }[kind];
    const detLine = (L, M, d) => T`$\det(${L}) = (${M[0][0]})(${M[1][1]}) - (${M[0][1]})(${M[1][0]}) = ${d}$`;
    return {
      prompt: usesB
        ? T`Let $${named('A', A)}$ and $${named('B', B)}$. Find $\det(${tex})$ without computing $${tex}$.`
        : T`Let $${named('A', A)}$. Find $\det(${tex})$ without computing $${tex}$.`,
      answer: { type: 'number', expected: dn(v) },
      solution: T`${detLine('A', A, dA)}${usesB ? T` and ${detLine('B', B, dB)}` : ''}. Then
        $$\det(${tex}) = ${how} = ${num(v)}.$$`,
    };
  },
});

def({
  id: '6.3-solve', section: '6.3', title: 'Solve for an unknown determinant', ref: 'Properties of determinants',
  generate(r) {
    const n = r.int(2, 4), c = r.pick([2, 3, -2]), dB = r.pick([2, -2, 3, 4, -3]), dA = r.nz(-6, 6);
    const val = F(c).pow(n).mul(dA).div(dB), k = F(c ** n, dB);
    const coef = x => (x.equals(1) ? '' : x.equals(-1) ? '-' : num(x));
    return {
      prompt: T`Let $A, B \in M_{${n}\times ${n}}(\mathbb{R})$ with $\det(B) = ${dB}$ and $\det(${c === -1 ? '-' : c}A^TB^{-1}) = ${num(val)}$. Find $\det(A)$.`,
      answer: { type: 'number', expected: dA },
      solution: T`$\det(${c === -1 ? '-' : c}A^TB^{-1}) = (${c})^{${n}}\det(A^T)\det(B^{-1}) = \frac{(${c})^{${n}}}{\det(B)}\det(A) = ${coef(k)}\det(A)$. Setting this equal to $${num(val)}$:
        $$\det(A) = ${num(val)} \cdot ${paren(k.inverse())} = ${dA}.$$`,
    };
  },
});

// ---------- True or false ----------

const AB = T`A, B \in M_{n\times n}(\mathbb{R})`;
const trueFalse = [
  [T`For $${AB}$, $\det(AB) = \det(A)\det(B)$.`, true, T`The determinant is multiplicative.`, 'theorem'],
  [T`For $${AB}$, $\det(A + B) = \det(A) + \det(B)$.`, false, T`With $A = \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$, $B = \begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}$: $\det(A) + \det(B) = 0$ but $\det(A + B) = 1$.`, 'theorem'],
  [T`For $A \in M_{n\times n}(\mathbb{R})$ and $c \in \mathbb{R}$, $\det(cA) = c\det(A)$.`, false, T`$\det(cA) = c^n\det(A)$: each of the $n$ rows is multiplied by $c$.`, 'theorem'],
  [T`For $A \in M_{n\times n}(\mathbb{R})$ and $c \in \mathbb{R}$, $\det(cA) = c^n\det(A)$.`, true, T`Each of the $n$ rows is multiplied by $c$.`, 'theorem'],
  [T`If $A \in M_{n\times n}(\mathbb{R})$ is invertible, then $\det(A^{-1}) = \frac{1}{\det(A)}$.`, true, T`$\det(A)\det(A^{-1}) = \det(I) = 1$.`, 'theorem'],
  [T`For $A \in M_{n\times n}(\mathbb{R})$, $\det(A^T) = \det(A)$.`, true, T`A cofactor expansion along a row of $A^T$ is one along a column of $A$.`, 'theorem'],
  [T`For $A \in M_{n\times n}(\mathbb{R})$, $\det(A^T) = -\det(A)$.`, false, T`$\det(A^T) = \det(A)$.`, 'theorem'],
  [T`If $AB$ is invertible for $${AB}$, then both $A$ and $B$ are invertible.`, true, T`$0 \neq \det(AB) = \det(A)\det(B)$, so $\det(A) \neq 0$ and $\det(B) \neq 0$.`, 'theorem'],
  [T`For $${AB}$, $\det(AB) = \det(BA)$.`, true, T`Both equal $\det(A)\det(B)$, even though $AB$ and $BA$ may differ.`, 'theorem'],
  [T`For $A \in M_{n\times n}(\mathbb{R})$ and any positive integer $k$, $\det(A^k) = (\det(A))^k$.`, true, T`Apply $\det(XY) = \det(X)\det(Y)$ repeatedly.`, 'theorem'],
  [T`If $A \in M_{n\times n}(\mathbb{R})$ is invertible, then $\det(A^{-1}) = -\det(A)$.`, false, T`$\det(A^{-1}) = \frac{1}{\det(A)}$, since $\det(A)\det(A^{-1}) = \det(I) = 1$.`, 'theorem'],
  [T`For $${AB}$, if $\det(AB) = 0$, then $\det(A) = 0$ and $\det(B) = 0$.`, false, T`$\det(A)\det(B) = 0$ needs only one factor to be $0$: for example $A = \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}$ and $B = I$.`, 'theorem'],
  [T`For every $A \in M_{n\times n}(\mathbb{R})$, $\det(-A) = -\det(A)$.`, false, T`$\det(-A) = (-1)^n\det(A)$, which equals $\det(A)$ when $n$ is even: for example $\det(-I_2) = 1 = \det(I_2)$.`, 'theorem'],
  [T`For $${AB}$, $\det(AB) = \det(A)\det(B)$ only when $AB = BA$.`, false, T`$\det(AB) = \det(A)\det(B)$ for all $${AB}$, whether or not they commute.`, 'theorem'],
];

// ---------- Recall a theorem ----------

const theorems = [
  { name: 'the product rule for determinants', ctx: AB, group: 'properties of determinants',
    stmt: T`\det(AB) = \det(A)\det(B)`, wrong: [T`\det(AB) = \det(A) + \det(B)`, T`\det(AB) = \det(A^T)\det(B^{-1})`, T`\det(AB) = n\det(A)\det(B)`] },
  { name: 'the scalar multiple rule for determinants', ctx: T`A \in M_{n\times n}(\mathbb{R}),\ c \in \mathbb{R}`, group: 'properties of determinants',
    stmt: T`\det(cA) = c^n\det(A)`, wrong: [T`\det(cA) = c\det(A)`, T`\det(cA) = nc\det(A)`, T`\det(cA) = \det(A)`] },
  { name: 'the determinant of an inverse', ctx: T`A \in M_{n\times n}(\mathbb{R}) \text{ invertible}`, group: 'properties of determinants',
    stmt: T`\det(A^{-1}) = \frac{1}{\det(A)}`, wrong: [T`\det(A^{-1}) = -\det(A)`, T`\det(A^{-1}) = \det(A)`, T`\det(A^{-1}) = -\frac{1}{\det(A)}`] },
  { name: 'the determinant of a transpose', ctx: T`A \in M_{n\times n}(\mathbb{R})`, group: 'properties of determinants',
    stmt: T`\det(A^T) = \det(A)`, wrong: [T`\det(A^T) = -\det(A)`, T`\det(A^T) = \frac{1}{\det(A)}`, T`\det(A^T) = (-1)^n\det(A)`] },
];

export default { section: '6.3', questions, trueFalse, definitions: [], theorems };
