// Section 5.3: Operations on Linear Transformations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '5.3-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 5.3 or earlier.
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, lc, mc, yesno } from '../../util.js';
import { R, matTex, matMul, matVec, flat, randMatrix, std, map, formulaTex, madd, mscale } from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`;
const comp = (a, b) => T`${a} \circ ${b}`;

def({
  id: '5.3-lincomb', section: '5.3', title: 'Standard matrix of a linear combination', ref: 'Operations on linear transformations',
  generate(r) {
    const m = r.int(2, 3), n = r.int(2, 3), A = randMatrix(r, m, n, -3, 3, 0.3), B = randMatrix(r, m, n, -3, 3, 0.3);
    const a = r.nz(-3, 3), b = r.nz(-3, 3), C = madd(mscale(a, A), mscale(b, B));
    const name = lc([a, b], ['T', 'S']);
    return {
      prompt: T`Let $T, S : ${R(n)} \to ${R(m)}$ be the linear transformations $$${formulaTex('T', A)}, \qquad ${formulaTex('S', B)}.$$ Find the standard matrix $[\,${name}\,]$.`,
      answer: { type: 'matrix', rows: m, cols: n, expected: flat(C) },
      solution: T`$[\,${name}\,] = ${lc([a, b], [std('T'), std('S')])} = ${lc([a, b], [matTex(A), matTex(B)])} = ${matTex(C)}.$`,
    };
  },
});

def({
  id: '5.3-compose', section: '5.3', title: 'Standard matrix of a composition', ref: 'Composition and matrix multiplication',
  generate(r) {
    const n = r.int(2, 3), m = r.int(2, 3), p = r.int(2, 3);
    const A = randMatrix(r, m, n, -3, 3, 0.3), B = randMatrix(r, p, m, -3, 3, 0.3), C = matMul(B, A);
    return {
      prompt: T`Let $${map('T', n, m)}$ and $${map('S', m, p)}$ be the linear transformations $$${formulaTex('T', A)}, \qquad S\left(${col(Array.from({ length: m }, (_, i) => `x_${i + 1}`))}\right) = ${col(B.map(row => lc(row, Array.from({ length: m }, (_, i) => `x_${i + 1}`))))}.$$ Find $[\,${comp('S', 'T')}\,]$.`,
      answer: { type: 'matrix', rows: p, cols: n, expected: flat(C) },
      solution: T`$${comp('S', 'T')} : ${R(n)} \to ${R(p)}$ and $[\,${comp('S', 'T')}\,] = ${std('S')}${std('T')}$ (the matrix of the transformation applied <i>first</i> goes on the right):
        $$${matTex(B)}${matTex(A)} = ${matTex(C)}.$$`,
    };
  },
});

def({
  id: '5.3-defined', section: '5.3', title: 'Which composition is defined?', ref: 'Composition of linear transformations', kind: 'concept',
  generate(r) {
    let n, m, p;
    do { n = r.int(1, 5); m = r.int(1, 5); p = r.int(1, 5); } while (new Set([n, m, p]).size < 3);
    const right = T`$${comp('S', 'T')} : ${R(n)} \to ${R(p)}$`;
    const wrongs = [T`$${comp('T', 'S')} : ${R(m)} \to ${R(m)}$`, T`$${comp('S', 'T')} : ${R(p)} \to ${R(n)}$`, T`$${comp('S', 'T')} : ${R(n)} \to ${R(m)}$`];
    return {
      prompt: T`Let $${map('T', n, m)}$ and $${map('S', m, p)}$ be linear. Which of the following is correct?`,
      answer: mc(r, right, wrongs),
      solution: T`$${comp('S', 'T')}$ first applies $T$ (from $${R(n)}$ to $${R(m)}$), then $S$ (from $${R(m)}$ to $${R(p)}$), so $${comp('S', 'T')} : ${R(n)} \to ${R(p)}$.
        $${comp('T', 'S')}$ is not defined, since the codomain $${R(p)}$ of $S$ is not the domain $${R(n)}$ of $T$.`,
    };
  },
});

// Integer-matrix geometric transformations of R^2.
const GEO = [
  [T`the counterclockwise rotation about the origin by $\frac{\pi}{2}$`, [[0, -1], [1, 0]]],
  [T`the clockwise rotation about the origin by $\frac{\pi}{2}$`, [[0, 1], [-1, 0]]],
  [T`the reflection through the $x_1$-axis`, [[1, 0], [0, -1]]],
  [T`the reflection through the $x_2$-axis`, [[-1, 0], [0, 1]]],
  [T`the reflection through the line $x_2 = x_1$`, [[0, 1], [1, 0]]],
  [T`the horizontal shear by a factor of $2$`, [[1, 2], [0, 1]]],
  [T`the vertical shear by a factor of $-1$`, [[1, 0], [-1, 1]]],
  [T`the horizontal stretch by a factor of $3$`, [[3, 0], [0, 1]]],
  [T`the projection onto the $x_1$-axis`, [[1, 0], [0, 0]]],
  [T`the dilation by a factor of $2$`, [[2, 0], [0, 2]]],
  [T`the rotation about the origin by $\pi$`, [[-1, 0], [0, -1]]],
];
const commutes = (A, B) => { const AB = matMul(A, B), BA = matMul(B, A); return AB.every((row, i) => row.every((a, j) => a === BA[i][j])); };
// Ordered pairs of distinct GEO entries, split by whether they commute. A multiple of I commutes
// with everything, so those pairs are kept apart and drawn only some of the time.
const PAIRS = GEO.flatMap((g, i) => GEO.filter((_, j) => j !== i).map(h => [g, h]));
const scalar = M => M[0][1] === 0 && M[1][0] === 0 && M[0][0] === M[1][1];
const COMMUTING = PAIRS.filter(([g, h]) => commutes(g[1], h[1]));
const WITH_SCALAR = COMMUTING.filter(([g, h]) => scalar(g[1]) || scalar(h[1])), NO_SCALAR = COMMUTING.filter(p => !WITH_SCALAR.includes(p));
const NONCOMMUTING = PAIRS.filter(([g, h]) => !commutes(g[1], h[1]));

def({
  id: '5.3-geo-compose', section: '5.3', title: 'Compose two geometric transformations', ref: 'Composition and matrix multiplication',
  generate(r) {
    const [[tn, A], [sn, B]] = r.sample(GEO, 2), C = matMul(B, A);
    return {
      prompt: T`Let $T : ${R(2)} \to ${R(2)}$ be ${tn}, and let $S : ${R(2)} \to ${R(2)}$ be ${sn}. Find the standard matrix of $${comp('S', 'T')}$ (first $T$, then $S$).`,
      answer: { type: 'matrix', rows: 2, cols: 2, expected: flat(C) },
      solution: T`$${std('T')} = ${matTex(A)}$ and $${std('S')} = ${matTex(B)}$, so $$[\,${comp('S', 'T')}\,] = ${std('S')}${std('T')} = ${matTex(B)}${matTex(A)} = ${matTex(C)}.$$`,
    };
  },
});

def({
  id: '5.3-image', section: '5.3', title: 'Evaluate a composition', ref: 'Composition of linear transformations',
  generate(r) {
    const n = 2, m = r.int(2, 3), A = randMatrix(r, m, n, -3, 3, 0.3), B = randMatrix(r, 2, m, -3, 3, 0.3), x = r.vec(n, -3, 3);
    const Tx = matVec(A, x), y = matVec(B, Tx);
    return {
      prompt: T`Let $${map('T', n, m)}$ and $${map('S', m, 2)}$ have standard matrices $${std('T')} = ${matTex(A)}$ and $${std('S')} = ${matTex(B)}$. Compute $(${comp('S', 'T')})\left(${col(x)}\right)$.`,
      answer: { type: 'vector', n: 2, expected: y },
      solution: T`$(${comp('S', 'T')})(${xv}) = S(T(${xv}))$. First $T\left(${col(x)}\right) = ${matTex(A)}${col(x)} = ${col(Tx)}$, then $$S\left(${col(Tx)}\right) = ${matTex(B)}${col(Tx)} = ${col(y)}.$$`,
    };
  },
});

def({
  id: '5.3-commute', section: '5.3', title: 'Does the order of composition matter?', ref: 'Composition and matrix multiplication', kind: 'concept',
  generate(r) {
    const same = r.chance();
    const [[tn, A], [sn, B]] = r.pick(!same ? NONCOMMUTING : r.chance(1 / 3) ? WITH_SCALAR : NO_SCALAR), ST = matMul(B, A), TS = matMul(A, B);
    return {
      prompt: T`Let $T$ be ${tn} and $S$ be ${sn} in $${R(2)}$. Is $${comp('S', 'T')} = ${comp('T', 'S')}$?`,
      answer: yesno(same),
      solution: T`Compare standard matrices: $$[\,${comp('S', 'T')}\,] = ${matTex(B)}${matTex(A)} = ${matTex(ST)}, \qquad [\,${comp('T', 'S')}\,] = ${matTex(A)}${matTex(B)} = ${matTex(TS)}.$$
        ${same ? 'They are equal, so <b>yes</b>.' : 'They differ, so <b>no</b>: composition is not commutative in general.'}`,
    };
  },
});

// ---------- True or false ----------

const TS = T`T, S : \mathbb{R}^n \to \mathbb{R}^m`;
const trueFalse = [
  [T`If $${TS}$ are linear, then $T = S$ if and only if $${std('T')} = ${std('S')}$.`, true, T`$T(${xv}) = S(${xv})$ for all $${xv}$ exactly when $${std('T')}${xv} = ${std('S')}${xv}$ for all $${xv}$.`, 'theorem'],
  [T`If $${TS}$ are linear and $c \in \mathbb{R}$, then $[\,T + S\,] = ${std('T')} + ${std('S')}$ and $[\,cT\,] = c${std('T')}$.`, true, T`For every $${xv}$, $(T + S)(${xv}) = ${std('T')}${xv} + ${std('S')}${xv} = (${std('T')} + ${std('S')})${xv}$ and $(cT)(${xv}) = c${std('T')}${xv}$.`, 'theorem'],
  [T`If $T : \mathbb{R}^n \to \mathbb{R}^m$ and $S : \mathbb{R}^m \to \mathbb{R}^p$ are linear, then $[\,S \circ T\,] = ${std('S')}${std('T')}$.`, true, T`$(S \circ T)(${xv}) = S(T(${xv})) = ${std('S')}${std('T')}${xv}$.`, 'theorem'],
  [T`If $T : \mathbb{R}^n \to \mathbb{R}^m$ and $S : \mathbb{R}^m \to \mathbb{R}^p$ are linear, then $[\,S \circ T\,] = ${std('T')}${std('S')}$.`, false, T`The order is $${std('S')}${std('T')}$; $${std('T')}${std('S')}$ is not even defined unless $p = n$.`, 'theorem'],
  [T`For linear $T, S : \mathbb{R}^n \to \mathbb{R}^n$ with $n \geq 2$, always $S \circ T = T \circ S$.`, false, T`A rotation by $\frac{\pi}{2}$ and a reflection through the $x_1$-axis do not commute.`, 'theorem'],
  [T`For linear transformations with suitable domains, $T \circ (S \circ L) = (T \circ S) \circ L$.`, true, T`Composition is associative.`, 'theorem'],
  [T`For a linear $T : \mathbb{R}^n \to \mathbb{R}^m$, $\operatorname{Id} \circ T = T = T \circ \operatorname{Id}$.`, true, T`Applying the identity before or after $T$ changes nothing.`, 'theorem'],
  [T`The composition $S \circ T$ is defined only when the domain of $S$ equals the codomain of $T$.`, true, T`$S$ is applied to $T(${xv})$, which lies in the codomain of $T$.`, 'definition'],
  [T`A zero transformation $T : \mathbb{R}^n \to \mathbb{R}^m$ has the $m \times n$ zero matrix as its standard matrix.`, true, T`Every $T(\vec{e}_i) = \vec{0}$.`, 'definition'],
  [T`Linear transformations $T : \mathbb{R}^2 \to \mathbb{R}^2$ and $S : \mathbb{R}^3 \to \mathbb{R}^2$ can be equal.`, false, T`Equality is only defined for transformations with the same domain and codomain.`, 'definition'],
  [T`For linear $${TS}$, $(T + S)(${xv}) = T(${xv}) + S(${xv})$ for every $${xv} \in \mathbb{R}^n$.`, true, T`That is the definition of $T + S$.`, 'definition'],
  [T`For linear $T : \mathbb{R}^n \to \mathbb{R}^m$ and $S : \mathbb{R}^m \to \mathbb{R}^p$, $(S \circ T)(${xv}) = T(S(${xv}))$ for every $${xv} \in \mathbb{R}^n$.`, false, T`By definition $(S \circ T)(${xv}) = S(T(${xv}))$: $T$ acts first. ($S(${xv})$ is not even defined unless $n = m$.)`, 'definition'],
  [T`For linear $${TS}$, $T = S$ means that $T(${xv}) = S(${xv})$ for at least one $${xv} \in \mathbb{R}^n$.`, false, T`$T = S$ means $T(${xv}) = S(${xv})$ for <i>every</i> $${xv} \in \mathbb{R}^n$. Any two linear transformations agree at $\vec{0}$.`, 'definition'],
  [T`If $${TS}$ are linear with $n \geq 2$ and $T(\vec{e}_1) = S(\vec{e}_1)$, then $T = S$.`, false, T`Every column of the standard matrices must agree. In $\mathbb{R}^2$, the identity and the projection onto the $x_1$-axis agree at $\vec{e}_1$ but not at $\vec{e}_2$.`, 'theorem'],
  [T`If $T : \mathbb{R}^n \to \mathbb{R}^m$ and $S : \mathbb{R}^m \to \mathbb{R}^p$ are linear with $n \neq m$, then $S \circ T : \mathbb{R}^m \to \mathbb{R}^p$.`, false, T`$S \circ T$ takes the inputs of $T$, so $S \circ T : \mathbb{R}^n \to \mathbb{R}^p$.`, 'theorem'],
  [T`For linear $T, S : \mathbb{R}^n \to \mathbb{R}^n$, $[\,T + S\,] = ${std('T')}${std('S')}$.`, false, T`$[\,T + S\,] = ${std('T')} + ${std('S')}$. For $T = S = \operatorname{Id}$, $[\,T + S\,] = 2I$ but $${std('T')}${std('S')} = I$.`, 'theorem'],
];

// ---------- Match the definition ----------

const fnp = s => T`the function $\mathbb{R}^n \to \mathbb{R}^p$ ${s}`, zf = s => T`the function $T : \mathbb{R}^n \to \mathbb{R}^m$ with ${s}`;
const definitions = [
  { term: T`the composition $S \circ T$ of $T : \mathbb{R}^n \to \mathbb{R}^m$ and $S : \mathbb{R}^m \to \mathbb{R}^p$`, def: fnp(T`with $(S \circ T)(${xv}) = S(T(${xv}))$ for every $${xv} \in \mathbb{R}^n$`),
    quote: fnp(T`sending each $${xv} \in \mathbb{R}^n$ to $S(T(${xv}))$`),
    wrong: [fnp(T`with $(S \circ T)(${xv}) = T(S(${xv}))$ for every $${xv} \in \mathbb{R}^n$`), T`the function $\mathbb{R}^m \to \mathbb{R}^p$ with $(S \circ T)(${xv}) = S(T(${xv}))$ for every $${xv} \in \mathbb{R}^m$`,
      fnp(T`with $(S \circ T)(${xv}) = S(${xv}) + T(${xv})$ for every $${xv} \in \mathbb{R}^n$`)] },
  { term: T`a zero transformation $\mathbb{R}^n \to \mathbb{R}^m$`, def: zf(T`$T(${xv}) = \vec{0}$ for every $${xv} \in \mathbb{R}^n$`),
    // Not "T(x) = 0 for some x": taking x = 0 makes that the same as T(0) = 0.
    wrong: [zf(T`$T(\vec{0}) = \vec{0}$`), zf(T`$T(${xv}) = \vec{0}$ only for $${xv} = \vec{0}$`), zf(T`$T(\vec{e}_1) = \vec{0}$`)] },
  { term: T`equality of linear transformations $${TS}$`, def: T`$T(${xv}) = S(${xv})$ for every $${xv} \in \mathbb{R}^n$`,
    // Not "T(x) = S(x) for some x": taking x = 0 makes that the same as T(0) = S(0).
    wrong: [T`$\|T(${xv})\| = \|S(${xv})\|$ for every $${xv} \in \mathbb{R}^n$`, T`$T(\vec{0}) = S(\vec{0})$`, T`$T(\vec{e}_1) = S(\vec{e}_1)$`] },
];

// ---------- Recall a theorem ----------

// No `group`s: the notes do not name these results, so "part of which result?" would only test keywords.
const theorems = [
  { text: true, name: 'the theorem on the standard matrix of a composition', ctx: T`linear $T : \mathbb{R}^n \to \mathbb{R}^m$ and $S : \mathbb{R}^m \to \mathbb{R}^p$`,
    stmt: T`$S \circ T$ is linear and $[\,S \circ T\,] = ${std('S')}${std('T')}$.`,
    wrong: [T`$S \circ T$ is linear and $[\,S \circ T\,] = ${std('T')}${std('S')}$.`, T`$S \circ T$ is linear and $[\,S \circ T\,] = ${std('S')} + ${std('T')}$.`, T`$S \circ T$ need not be linear.`] },
  { text: true, name: 'the theorem on sums and scalar multiples of linear transformations', ctx: T`linear $${TS}$ and $c \in \mathbb{R}$`,
    stmt: T`$T + S$ and $cT$ are linear, with $[\,T + S\,] = ${std('T')} + ${std('S')}$ and $[\,cT\,] = c${std('T')}$.`,
    wrong: [T`$T + S$ and $cT$ are linear, with $[\,T + S\,] = ${std('T')}${std('S')}$ and $[\,cT\,] = c${std('T')}$.`, T`$T + S$ is linear only when $T = S$.`, T`$cT$ is linear only when $c \neq 0$.`] },
  { text: true, name: 'the test for equality of linear transformations', ctx: T`linear $${TS}$`,
    stmt: T`$T = S$ if and only if $${std('T')} = ${std('S')}$.`,
    wrong: [T`$T = S$ if and only if $T(\vec{0}) = S(\vec{0})$.`, T`$T = S$ if and only if $${std('T')}$ and $${std('S')}$ have the same rank.`, T`$T = S$ if and only if $T(\vec{e}_1) = S(\vec{e}_1)$.`] },
];

export default { section: '5.3', questions, trueFalse, definitions, theorems };
