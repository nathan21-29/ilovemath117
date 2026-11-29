// Section 5.1: Matrix Transformations and Linear Transformations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '5.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 5.1 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, lc, mc, yesno, num } from '../../util.js';
import {
  R, named, matVec, matMul, transpose, rmat, randMatrix, niceInvertible, superAug, chainTex, matTex, flat, toN,
  xs, X, std, map, rowExprs, formulaTex, scalars, andList,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, yv = T`\vec{y}`;
const e = i => T`\vec{e}_{${i}}`;
const subsRow = (row, x) => {
  const t = row.map((a, j) => (a === 0 ? null : `${a < 0 ? '-' : '+'} ${Math.abs(a)}(${x[j]})`)).filter(Boolean).join(' ');
  return t ? t.replace(/^\+ /, '').replace(/^- /, '-') : '0';
};

def({
  id: '5.1-image', section: '5.1', title: 'Image under a matrix transformation', ref: 'Matrix transformation',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3), A = rmat(r, m, n, -4, 4), x = r.vec(n, -3, 3);
    const y = matVec(A, x);
    return {
      prompt: T`Let $${named('A', A)}$ and let $f_A$ be the corresponding matrix transformation. Compute $f_A\left(${col(x)}\right)$.`,
      answer: { type: 'vector', n: m, expected: y },
      solution: T`$f_A(${xv}) = A${xv}$, so $$f_A\left(${col(x)}\right) = ${matTex(A)}${col(x)} = ${col(A.map(row => subsRow(row, x)))} = ${col(y)}.$$`,
    };
  },
});

def({
  id: '5.1-domain', section: '5.1', title: 'Domain and codomain of f_A', ref: 'Matrix transformation',
  generate(r) {
    let m, n;
    do { m = r.int(1, 5); n = r.int(1, 5); } while (m === n && r.chance(0.7));
    const A = rmat(r, m, n, -5, 5);
    return {
      prompt: T`Let $${named('A', A)}$. The matrix transformation $f_A$ maps $\mathbb{R}^n \to \mathbb{R}^m$. Find $n$ and $m$.`,
      answer: { type: 'numbers', labels: ['n', 'm'], expected: [n, m] },
      solution: T`$A$ is $${m} \times ${n}$, so $A${xv}$ is defined for $${xv} \in ${R(n)}$ and gives a vector in $${R(m)}$: $f_A : ${R(n)} \to ${R(m)}$.`,
    };
  },
});

def({
  id: '5.1-std-matrix', section: '5.1', title: 'Standard matrix from a formula', ref: 'Standard matrix',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3), A = randMatrix(r, m, n, -4, 4, 0.3);
    const cols = transpose(A);
    return {
      prompt: T`Let $${map('T', n, m)}$ be the linear transformation $$${formulaTex('T', A)}.$$ Find the standard matrix $${std()}$.`,
      answer: { type: 'matrix', rows: m, cols: n, expected: flat(A) },
      solution: T`The columns of $${std()}$ are ${andList(cols.map((_, j) => `$T(${e(j + 1)})$`))}:
        $$${cols.map((c, j) => T`T(${e(j + 1)}) = ${col(c)}`).join(',\\quad ')},$$
        so $$${std()} = ${matTex(A)}.$$ (Row $i$ holds the coefficients of ${andList(xs(n).map(v => `$${v}$`))} in entry $i$ of $T(${xv})$.)`,
    };
  },
});

// Formulas for T: R^n -> R^m, linear or not, with a reason when not.
function nonlinear(r, n) {
  const A = randMatrix(r, 2, n, -3, 3, 0.3), ex = rowExprs(A), i = r.int(0, 1), kind = r.pick(['const', 'square', 'product', 'abs']);
  const rows = ex.slice();
  let why;
  if (kind === 'const') {
    const c = r.nz(-5, 5);
    rows[i] = `${ex[i]} ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
    why = T`$T(\vec{0}) = ${col(rows.map((_, k) => (k === i ? c : 0)))} \neq \vec{0}$, but a linear transformation sends $\vec{0}$ to $\vec{0}$.`;
  } else {
    const j = r.int(0, n - 1), k = (j + 1) % n;
    rows[i] = kind === 'square' ? `x_${j + 1}^2` : kind === 'product' ? `x_${j + 1}x_${k + 1}` : `|x_${j + 1}|`;
    const u = Array(n).fill(0); u[j] = 1; if (kind === 'product') u[k] = 1;
    const c = kind === 'abs' ? -1 : 2, lhs = kind === 'abs' ? 1 : 4, rhs = kind === 'abs' ? -1 : 2;
    why = T`T2 fails: take $${xv} = ${col(u)}$ and $c = ${c}$. Entry ${i + 1} of $T(${c === -1 ? '-' : c}${xv})$ is $${lhs}$, but entry ${i + 1} of $${c === -1 ? '-' : c}T(${xv})$ is $${rhs}$.`;
  }
  return { rows, why };
}

def({
  id: '5.1-is-linear', section: '5.1', title: 'Is the transformation linear?', ref: 'Linear transformation (T1, T2)', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), yes = r.chance(0.45);
    let rows, why;
    if (yes) {
      const A = randMatrix(r, 2, n, -3, 3, 0.3);
      rows = rowExprs(A);
      why = T`<b>Yes.</b> Each entry of $T(${xv})$ is a linear combination of $x_1, \ldots, x_${n}$ with no constant term, so $T(${xv}) = ${matTex(A)}${xv}$ is a matrix transformation, and every matrix transformation is linear.`;
    } else {
      ({ rows, why } = nonlinear(r, n));
      why = T`<b>No.</b> ${why}`;
    }
    return {
      prompt: T`Is $T : ${R(n)} \to ${R(2)}$ defined by $$T\left(${X(n)}\right) = ${col(rows)}$$ a linear transformation?`,
      answer: yesno(yes),
      solution: why,
    };
  },
});

def({
  id: '5.1-from-e', section: '5.1', title: 'Compute T(x) from T(e₁), …, T(eₙ)', ref: 'Linear transformations preserve linear combinations',
  generate(r) {
    const n = r.int(2, 3), m = r.int(2, 3), A = rmat(r, m, n, -4, 4);
    let x;
    do x = r.vec(n, -3, 4); while (x.filter(a => a !== 0).length < 2);
    const cols = transpose(A), y = matVec(A, x);
    return {
      prompt: T`Let $${map('T', n, m)}$ be linear with ${cols.map((c, j) => T`$T(${e(j + 1)}) = ${col(c)}$`).join(n === 2 ? ' and ' : ', ')}. Compute $T\left(${col(x)}\right)$.`,
      answer: { type: 'vector', n: m, expected: y },
      solution: T`Write $${col(x)} = ${lc(x, [...Array(n).keys()].map(j => e(j + 1)))}$. Since $T$ preserves linear combinations,
        $$T\left(${col(x)}\right) = ${lc(x, [...Array(n).keys()].map(j => `T(${e(j + 1)})`))} = ${lc(x, cols.map(col))} = ${col(y)}.$$`,
    };
  },
});

def({
  id: '5.1-combo', section: '5.1', title: 'Use linearity on a combination', ref: 'Linear transformations preserve linear combinations',
  generate(r) {
    const m = r.int(2, 3), u = r.vec(m, -5, 5), w = r.vec(m, -5, 5), a = r.nz(-4, 4), b = r.nz(-4, 4);
    const y = u.map((v, i) => a * v + b * w[i]);
    return {
      prompt: T`Let $T : \mathbb{R}^n \to ${R(m)}$ be linear with $T(${xv}) = ${col(u)}$ and $T(${yv}) = ${col(w)}$. Compute $T(${lc([a, b], [xv, yv])})$.`,
      answer: { type: 'vector', n: m, expected: y },
      solution: T`By linearity, $$T(${lc([a, b], [xv, yv])}) = ${lc([a, b], [T`T(${xv})`, T`T(${yv})`])} = ${lc([a, b], [col(u), col(w)])} = ${col(y)}.$$`,
    };
  },
});

def({
  id: '5.1-from-basis', section: '5.1', title: 'Standard matrix from images of a basis', ref: 'Standard matrix',
  generate(r) {
    const n = 2, m = r.int(2, 3);
    // No v_j = ±e_k, so neither column of [T] can be read straight off the prompt.
    let V, Vi;
    do ({ A: V, inv: Vi } = niceInvertible(r, n, 4)); while (V[0].some((_, j) => V.filter(row => row[j] !== 0).length === 1));
    const S = rmat(r, m, n, -3, 3), W = matMul(S, V); // W = [T(v1) T(v2)], so [T] = W V^{-1} = S
    const vs = transpose(V), ws = transpose(W), { M, S: red } = superAug(V);
    const c = transpose(Vi); // c[j] expresses e_{j+1} in terms of v1, v2
    const v = j => T`\vec{v}_{${j}}`;
    return {
      prompt: T`Let $${map('T', n, m)}$ be linear with $$T\left(${col(vs[0])}\right) = ${col(ws[0])} \quad\text{and}\quad T\left(${col(vs[1])}\right) = ${col(ws[1])}.$$ Find the standard matrix $${std()}$.`,
      answer: { type: 'matrix', rows: m, cols: n, expected: flat(S) },
      solution: T`Let $${v(1)} = ${col(vs[0])}$ and $${v(2)} = ${col(vs[1])}$. Express $${e(1)}$ and $${e(2)}$ as combinations of $${v(1)}, ${v(2)}$ by row reducing $[\,${v(1)} \ ${v(2)} \mid ${e(1)} \ ${e(2)}\,]$:
        ${chainTex(M, red.steps, { split: n })}
        So $${e(1)} = ${lc(c[0], [v(1), v(2)])}$ and $${e(2)} = ${lc(c[1], [v(1), v(2)])}$. By linearity,
        $$T(${e(1)}) = ${lc(c[0], [col(ws[0]), col(ws[1])])} = ${col(S.map(row => row[0]))},\qquad T(${e(2)}) = ${lc(c[1], [col(ws[0]), col(ws[1])])} = ${col(S.map(row => row[1]))},$$
        so $$${std()} = ${matTex(S)}.$$`,
    };
  },
});

// ---------- True or false ----------

const TT = T`T : \mathbb{R}^n \to \mathbb{R}^m`;
const trueFalse = [
  [T`Every matrix transformation is a linear transformation.`, true, T`$A(${xv} + ${yv}) = A${xv} + A${yv}$ and $A(c${xv}) = cA${xv}$.`, 'theorem'],
  [T`Every linear transformation $${TT}$ is a matrix transformation.`, true, T`$T(${xv}) = [\,T(${e(1)}) \ \cdots \ T(${e('n')})\,]${xv}$ for every $${xv}$.`, 'theorem'],
  [T`If $${TT}$ is linear, then $T(\vec{0}) = \vec{0}$.`, true, T`Take $c = 0$ in T2: $T(\vec{0}) = T(0${xv}) = 0T(${xv}) = \vec{0}$.`, 'theorem'],
  [T`If $${TT}$ satisfies $T(\vec{0}) = \vec{0}$, then $T$ is linear.`, false, T`$T(${xv}) = \|${xv}\|$ on $\mathbb{R}^2$ sends $\vec{0}$ to $0$ but $T(-\vec{e}_1) = 1 \neq -1 = -T(\vec{e}_1)$.`, 'theorem'],
  [T`$${TT}$ is linear if and only if $T(c_1${xv} + c_2${yv}) = c_1T(${xv}) + c_2T(${yv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$ and $c_1, c_2 \in \mathbb{R}$.`, true, T`This is the Linearity Test.`, 'theorem'],
  [T`If $${TT}$ is linear, its standard matrix is $[\,T(${e(1)}) \ \cdots \ T(${e('n')})\,]$.`, true, T`That is the definition of the standard matrix.`, 'definition'],
  [T`For $A \in M_{m\times n}(\mathbb{R})$, the matrix transformation $f_A$ maps $\mathbb{R}^m$ to $\mathbb{R}^n$.`, false, T`$A${xv}$ needs $${xv} \in \mathbb{R}^n$ and lies in $\mathbb{R}^m$, so $f_A : \mathbb{R}^n \to \mathbb{R}^m$.`, 'definition'],
  [T`The standard matrix of a linear transformation $${TT}$ is $m \times n$.`, true, T`It has $n$ columns $T(${e(1)}), \ldots, T(${e('n')})$, each in $\mathbb{R}^m$.`, 'definition'],
  [T`The standard matrix of the identity transformation $\operatorname{Id}_n$ is $I_n$.`, true, T`$\operatorname{Id}_n(${e('i')}) = ${e('i')}$, the columns of $I_n$.`, 'definition'],
  [T`A linear transformation $${TT}$ is determined by the vectors $T(${e(1)}), \ldots, T(${e('n')})$.`, true, T`Every $${xv}$ is $x_1${e(1)} + \cdots + x_n${e('n')}$, so $T(${xv}) = x_1T(${e(1)}) + \cdots + x_nT(${e('n')})$.`, 'theorem'],
  [T`$T : \mathbb{R}^2 \to \mathbb{R}^2$ given by $T(${xv}) = ${xv} + ${col([1, 0])}$ is linear.`, false, T`$T(\vec{0}) = ${col([1, 0])} \neq \vec{0}$.`, 'theorem'],
  [T`If $${TT}$ is linear, then $T(-${xv}) = -T(${xv})$ for every $${xv}$.`, true, T`Take $c = -1$ in T2.`, 'theorem'],
  [T`If $${TT}$ satisfies $T(-${xv}) = -T(${xv})$ for every $${xv} \in \mathbb{R}^n$, then $T$ is linear.`, false, T`$T(${xv}) = x_1^3$ on $\mathbb{R}^2$ satisfies it, but $T(2${e(1)}) = 8 \neq 2 = 2T(${e(1)})$.`, 'theorem'],
  [T`If $${TT}$ is linear and $T(${xv}) = \vec{0}$, then $${xv} = \vec{0}$.`, false, T`The zero transformation $T(${xv}) = \vec{0}$ is linear and sends $${e(1)} \neq \vec{0}$ to $\vec{0}$. Only $T(\vec{0}) = \vec{0}$ is guaranteed.`, 'theorem'],
  [T`Every function $${TT}$ is determined by the vectors $T(${e(1)}), \ldots, T(${e('n')})$.`, false, T`Linearity is needed: on $\mathbb{R}^2$, $T(${xv}) = x_1 + x_2$ and $S(${xv}) = x_1^2 + x_2^2$ agree at $${e(1)}$ and $${e(2)}$, but $T(2${e(1)}) = 2 \neq 4 = S(2${e(1)})$.`, 'theorem'],
  [T`The standard matrix of a linear transformation $${TT}$ with $m \neq n$ is $n \times m$.`, false, T`Its $n$ columns $T(${e(1)}), \ldots, T(${e('n')})$ each lie in $\mathbb{R}^m$, so it is $m \times n$.`, 'definition'],
  [T`A function $${TT}$ is linear if it satisfies at least one of T1 and T2.`, false, T`It must satisfy both. For example, $T(${xv}) = \sqrt[3]{x_1^3 + x_2^3}$ on $\mathbb{R}^2$ satisfies T2 but not T1: $T(${e(1)}) + T(${e(2)}) = 2$, while $T(${e(1)} + ${e(2)}) = \sqrt[3]{2}$.`, 'definition'],
];

// ---------- Match the definition ----------

const fn = s => T`a function $${TT}$ with ${s}`;
const idn = s => T`the linear transformation $\operatorname{Id}_n : \mathbb{R}^n \to \mathbb{R}^n$ ${s}`;
const definitions = [
  { term: T`a linear transformation $${TT}$`, def: fn(T`$T(${xv} + ${yv}) = T(${xv}) + T(${yv})$ and $T(c${xv}) = cT(${xv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$ and $c \in \mathbb{R}$`),
    wrong: [fn(T`$T(\vec{0}) = \vec{0}$ and $T(-${xv}) = -T(${xv})$ for all $${xv} \in \mathbb{R}^n$`), fn(T`$T(${xv} + ${yv}) = T(${xv}) + T(${yv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$`),
      fn(T`$T(c${xv}) = cT(${xv})$ for all $${xv} \in \mathbb{R}^n$ and $c \in \mathbb{R}$`), fn(T`$T(${xv} + ${yv}) = T(${xv}) + T(${yv})$ and $T(c${xv}) = cT(${xv})$ for some $${xv}, ${yv} \in \mathbb{R}^n$ and $c \in \mathbb{R}$`)] },
  { term: T`the standard matrix of a linear transformation $${TT}$`, def: T`the matrix $[\,T(${e(1)}) \ \cdots \ T(${e('n')})\,] \in M_{m\times n}(\mathbb{R})$`,
    wrong: [T`the matrix $[\,T(${e(1)}) \ \cdots \ T(${e('n')})\,]^T \in M_{n\times m}(\mathbb{R})$`, T`the matrix $[\,T(\vec{v}_1) \ \cdots \ T(\vec{v}_n)\,] \in M_{m\times n}(\mathbb{R})$ for any basis $\{\vec{v}_1, \ldots, \vec{v}_n\}$ of $\mathbb{R}^n$`,
      T`the matrix $[\,T(${e(1)}) \ \cdots \ T(${e('m')})\,] \in M_{m\times m}(\mathbb{R})$`] },
  { term: T`the matrix transformation corresponding to $A \in M_{m\times n}(\mathbb{R})$`, def: T`the function $f_A : \mathbb{R}^n \to \mathbb{R}^m$ with $f_A(${xv}) = A${xv}$ for every $${xv} \in \mathbb{R}^n$`,
    quote: T`the function $\mathbb{R}^n \to \mathbb{R}^m$ sending each $${xv} \in \mathbb{R}^n$ to $A${xv}$`,
    wrong: [T`the function $f_A : \mathbb{R}^m \to \mathbb{R}^n$ with $f_A(${xv}) = A${xv}$ for every $${xv} \in \mathbb{R}^m$`, T`the function $f_A : \mathbb{R}^m \to \mathbb{R}^n$ with $f_A(${xv}) = A^T${xv}$ for every $${xv} \in \mathbb{R}^m$`,
      T`the function $f_A : \mathbb{R}^n \to \mathbb{R}^m$ with $f_A(${xv}) = ${xv}A$ for every $${xv} \in \mathbb{R}^n$`] },
  { term: T`the identity transformation on $\mathbb{R}^n$`, def: idn(T`with $\operatorname{Id}_n(${xv}) = ${xv}$ for every $${xv} \in \mathbb{R}^n$`),
    quote: T`the linear transformation $\mathbb{R}^n \to \mathbb{R}^n$ sending every $${xv}$ to itself`,
    wrong: [idn(T`with $\operatorname{Id}_n(${xv}) = \vec{0}$ for every $${xv} \in \mathbb{R}^n$`), idn(T`with $\operatorname{Id}_n(${xv}) = -${xv}$ for every $${xv} \in \mathbb{R}^n$`), idn(T`whose standard matrix has every entry equal to $1$`)] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the Linearity Test', ctx: T`a function $${TT}$`, group: 'the Linearity Test',
    stmt: T`$T$ is linear if and only if $T(c_1${xv} + c_2${yv}) = c_1T(${xv}) + c_2T(${yv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$ and all $c_1, c_2 \in \mathbb{R}$.`,
    wrong: [T`$T$ is linear if and only if $T(\vec{0}) = \vec{0}$.`, T`$T$ is linear if and only if $T(c_1${xv} + c_2${yv}) = c_1T(${xv}) + c_2T(${yv})$ for some $${xv}, ${yv} \in \mathbb{R}^n$ and some $c_1, c_2 \in \mathbb{R}$.`,
      T`$T$ is linear if and only if $T(${xv} + ${yv}) = T(${xv}) + T(${yv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$.`] },
  { text: true, name: 'the theorem that every linear transformation is a matrix transformation', ctx: T`a linear transformation $${TT}$`, group: 'linear transformations are matrix transformations',
    stmt: T`$T(${xv}) = [\,T(${e(1)}) \ \cdots \ T(${e('n')})\,]${xv}$ for every $${xv} \in \mathbb{R}^n$.`,
    wrong: [T`$T(${xv}) = [\,T(${e(1)}) \ \cdots \ T(${e('n')})\,]^T${xv}$ for every $${xv} \in \mathbb{R}^n$.`,
      T`$T(${xv}) = [\,T(\vec{v}_1) \ \cdots \ T(\vec{v}_n)\,]${xv}$ for every $${xv} \in \mathbb{R}^n$ and every basis $\{\vec{v}_1, \ldots, \vec{v}_n\}$ of $\mathbb{R}^n$.`,
      T`$T(${xv}) = [\,T(${e(1)}) \ \cdots \ T(${e('n')})\,]${xv}$ only for $${xv} \in \{${e(1)}, \ldots, ${e('n')}\}$.`] },
  { text: true, name: 'the Properties of Matrix Transformations theorem', ctx: T`$A \in M_{m\times n}(\mathbb{R})$`, group: 'properties of matrix transformations',
    stmt: T`$f_A(${xv} + ${yv}) = f_A(${xv}) + f_A(${yv})$ and $f_A(c${xv}) = cf_A(${xv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$, $c \in \mathbb{R}$.`,
    wrong: [T`$f_A(${xv} + ${yv}) = f_A(${xv}) + f_A(${yv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$, but $f_A(c${xv}) = cf_A(${xv})$ only for $c \geq 0$.`,
      T`$f_A(${xv} + ${yv}) = f_A(${xv}) + f_A(${yv})$ and $f_A(c${xv}) = cf_A(${xv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$, $c \in \mathbb{R}$, but only when $A$ is square.`,
      T`$f_A(c${xv} + ${yv}) = cf_A(${xv}) + cf_A(${yv})$ for all $${xv}, ${yv} \in \mathbb{R}^n$, $c \in \mathbb{R}$.`] },
];

export default { section: '5.1', questions, trueFalse, definitions, theorems };
