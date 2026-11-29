// Section 5.4: Inverses of Linear Transformations.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '5.4-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 5.4 or earlier. Inverses are
// found with the matrix inversion algorithm (no determinants yet).
// Name results and definitions rather than citing their numbers in the notes.
// After editing, run `npm test` from the project root.

import { T, col, mc, yesno } from '../../util.js';
import {
  R, matTex, matVec, flat, std, formulaTex, niceInvertible, niceMatrix, randPivots, rowReduce, chainTex, superAug,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

const xv = T`\vec{x}`, yv = T`\vec{y}`;
const Tinv = T`[\,T^{-1}\,]`;

def({
  id: '5.4-inverse', section: '5.4', title: 'Standard matrix of the inverse', ref: 'Inverse of a linear transformation',
  generate(r) {
    const n = r.pick([2, 2, 3]), { A, inv } = niceInvertible(r, n, 5), { M, S } = superAug(A);
    return {
      prompt: T`Let $T : ${R(n)} \to ${R(n)}$ be the linear transformation $$${formulaTex('T', A)}.$$ $T$ is invertible. Find $${Tinv}$.`,
      answer: { type: 'matrix', rows: n, cols: n, expected: flat(inv) },
      solution: T`$${Tinv} = ${std()}^{-1}$, where $${std()} = ${matTex(A)}$. Row reduce $[\,${std()} \mid I\,]$:
        ${chainTex(M, S.steps, { split: n })}
        So $$${Tinv} = ${matTex(inv)}.$$`,
    };
  },
});

def({
  id: '5.4-invertible', section: '5.4', title: 'Is the transformation invertible?', ref: 'Inverse of a linear transformation', kind: 'concept',
  generate(r) {
    const n = r.int(2, 3), yes = r.chance();
    const A = yes ? niceInvertible(r, n, 5).A : niceMatrix(r, n, n, randPivots(r, n, n - 1), { bound: 5 }).A;
    const S = rowReduce(A);
    return {
      prompt: T`Is the linear transformation $T : ${R(n)} \to ${R(n)}$, $$${formulaTex('T', A)},$$ invertible?`,
      answer: yesno(yes),
      solution: T`$T$ is invertible exactly when $${std()}$ is. Row reduce $${std()} = ${matTex(A)}$:
        ${chainTex(A, S.steps)}
        ${yes ? T`The RREF is $I$, so <b>yes</b>.` : T`$\operatorname{rank}(${std()}) = ${S.rank} < ${n}$, so <b>no</b>.`}`,
    };
  },
});

def({
  id: '5.4-solve', section: '5.4', title: 'Find the vector with a given image', ref: 'Inverse of a linear transformation',
  generate(r) {
    const n = r.int(2, 3), { A } = niceInvertible(r, n, 5), x = r.vec(n, -4, 4), y = matVec(A, x);
    const M = A.map((row, i) => [...row, y[i]]), S = rowReduce(M, { cols: n });
    return {
      prompt: T`Let $T : ${R(n)} \to ${R(n)}$ be the invertible linear transformation with standard matrix $${std()} = ${matTex(A)}$. Find $${xv}$ with $T(${xv}) = ${col(y)}$.`,
      answer: { type: 'vector', n, expected: x },
      solution: T`Since $T$ is invertible, $${xv} = T^{-1}\left(${col(y)}\right)$ is the unique solution of $${std()}${xv} = ${col(y)}$. Row reduce $[\,${std()} \mid ${col(y)}\,]$:
        ${chainTex(M, S.steps, { aug: true })}
        so $${xv} = ${col(x)}$. Check: $${matTex(A)}${col(x)} = ${col(y)}$.`,
    };
  },
});

// Geometric transformations of R^2: name, inverse (null when not invertible), and near-miss wrong answers.
const NOT_INV = 'it is not invertible';
const GEO = [
  [T`a counterclockwise rotation about the origin by $\theta$`, T`a clockwise rotation about the origin by $\theta$`,
    [T`a counterclockwise rotation about the origin by $\theta$`, T`a counterclockwise rotation about the origin by $\pi - \theta$`, NOT_INV]],
  ['a reflection through a line through the origin', 'the same reflection',
    ['the reflection through the line through the origin perpendicular to it', 'the projection onto the same line', NOT_INV]],
  [T`a horizontal shear by a factor of $s \neq 0$`, T`a horizontal shear by a factor of $-s$`,
    [T`a horizontal shear by a factor of $\frac{1}{s}$`, T`a vertical shear by a factor of $-s$`, T`a horizontal shear by a factor of $s$`]],
  [T`a vertical shear by a factor of $s \neq 0$`, T`a vertical shear by a factor of $-s$`,
    [T`a vertical shear by a factor of $\frac{1}{s}$`, T`a horizontal shear by a factor of $-s$`, T`a vertical shear by a factor of $s$`]],
  [T`a horizontal stretch by a factor of $t > 1$`, T`a horizontal compression by a factor of $\frac{1}{t}$`,
    [T`a vertical compression by a factor of $\frac{1}{t}$`, T`a contraction by a factor of $\frac{1}{t}$`, T`a horizontal stretch by a factor of $t$`]],
  [T`a dilation by a factor of $t > 1$`, T`a contraction by a factor of $\frac{1}{t}$`,
    [T`a horizontal compression by a factor of $\frac{1}{t}$`, T`a vertical compression by a factor of $\frac{1}{t}$`, T`a dilation by a factor of $t$`]],
  ['a projection onto a line through the origin', null,
    ['the same projection', 'the projection onto the line through the origin perpendicular to it', 'the reflection through the same line']],
];
const cap = s => s[0].toUpperCase() + s.slice(1);

def({
  id: '5.4-geo-inverse', section: '5.4', title: 'Inverse of a geometric transformation', ref: 'Inverse of a linear transformation', kind: 'concept',
  generate(r) {
    const [name, inv, wrongs] = r.pick(GEO);
    return {
      prompt: T`Let $T : ${R(2)} \to ${R(2)}$ be ${name}. What is $T^{-1}$?`,
      answer: mc(r, cap(inv ?? NOT_INV), wrongs.map(cap)),
      solution: inv
        ? T`$T^{-1}$ undoes $T$: ${inv === 'the same reflection' ? 'reflecting twice returns every vector to where it started, so a reflection is its own inverse' : `the inverse of ${name} is ${inv}`}.`
        : T`A projection sends every vector on the perpendicular line to $\vec{0}$, so different vectors have the same image and nothing can undo it: <b>it is not invertible</b> (its standard matrix has rank $1$).`,
    };
  },
});

// ---------- True or false ----------

const TS = T`T, S : \mathbb{R}^n \to \mathbb{R}^n`;
const trueFalse = [
  [T`A linear transformation $T : \mathbb{R}^n \to \mathbb{R}^n$ is invertible if and only if $${std()}$ is invertible.`, true, T`$S$ is the inverse of $T$ exactly when $${std('S')}$ is the inverse of $${std()}$.`, 'theorem'],
  [T`If $T : \mathbb{R}^n \to \mathbb{R}^n$ is invertible, then $[\,T^{-1}\,] = ${std()}^{-1}$.`, true, T`$[\,T \circ T^{-1}\,] = ${std()}[\,T^{-1}\,] = I$.`, 'theorem'],
  [T`If $T : \mathbb{R}^n \to \mathbb{R}^n$ is invertible, then $[\,T^{-1}\,] = ${std()}^T$.`, false, T`$[\,T^{-1}\,] = ${std()}^{-1}$, which is usually not $${std()}^T$ (rotations and reflections are exceptions). For example, a dilation by a factor of $2$ has $${std()}^T = 2I$ but $${std()}^{-1} = \frac{1}{2}I$.`, 'theorem'],
  [T`An invertible linear transformation has exactly one inverse.`, true, T`If $S_1, S_2$ are inverses, $S_1 = S_1 \circ (T \circ S_2) = (S_1 \circ T) \circ S_2 = S_2$.`, 'theorem'],
  [T`A projection onto a line through the origin in $\mathbb{R}^2$ is invertible.`, false, T`Its standard matrix has rank $1$.`, 'theorem'],
  [T`The inverse of a counterclockwise rotation by $\theta$ is a counterclockwise rotation by $-\theta$.`, true, T`Rotating back by $\theta$ undoes the rotation.`, 'theorem'],
  [T`A reflection through a line through the origin in $\mathbb{R}^2$ is its own inverse.`, true, T`Reflecting twice gives back the original vector.`, 'theorem'],
  [T`For $${TS}$ linear, $S$ is the inverse of $T$ if $T \circ S = \operatorname{Id} = S \circ T$.`, true, T`That is the definition.`, 'definition'],
  [T`An inverse is defined for linear transformations $T : \mathbb{R}^n \to \mathbb{R}^m$ with $m \neq n$.`, false, T`Invertibility is defined for $T : \mathbb{R}^n \to \mathbb{R}^n$ only.`, 'definition'],
  [T`If $T(${xv}) = ${yv}$ and $T$ is invertible, then $${xv} = T^{-1}(${yv})$.`, true, T`Apply $T^{-1}$ to both sides.`, 'definition'],
  [T`For linear $${TS}$, $S$ is the inverse of $T$ whenever $T \circ S = S \circ T$.`, false, T`Commuting is not enough: $T = \operatorname{Id}$ and $S = 2\operatorname{Id}$ commute, but $T \circ S = 2\operatorname{Id} \neq \operatorname{Id}$. The definition needs $T \circ S = \operatorname{Id} = S \circ T$.`, 'definition'],
  [T`If $${TS}$ are invertible with $n \geq 2$, then always $(S \circ T)^{-1} = S^{-1} \circ T^{-1}$.`, false, T`$[\,S \circ T\,]^{-1} = (${std('S')}${std()})^{-1} = ${std()}^{-1}${std('S')}^{-1}$, so $(S \circ T)^{-1} = T^{-1} \circ S^{-1}$: undo $S$ first. The two orders differ when $${std()}^{-1}$ and $${std('S')}^{-1}$ do not commute, for example a shear and a rotation by $\frac{\pi}{2}$.`, 'theorem'],
  [T`Every linear transformation $T : \mathbb{R}^2 \to \mathbb{R}^2$ whose standard matrix has no zero entries is invertible.`, false, T`$${std()} = \begin{bmatrix} 1 & 1 \\ 1 & 1 \end{bmatrix}$ has no zero entries but rank $1$, so it is not invertible.`, 'theorem'],
];

// ---------- Match the definition ----------

const lin = s => T`a linear transformation $T : \mathbb{R}^n \to \mathbb{R}^n$ ${s}`;
const definitions = [
  { term: T`an invertible linear transformation $T : \mathbb{R}^n \to \mathbb{R}^n$`, def: lin(T`for which there is a linear $S : \mathbb{R}^n \to \mathbb{R}^n$ with $T \circ S = \operatorname{Id} = S \circ T$`),
    // Not "there is a linear S with T + S = Id" next to the T ∘ S = S ∘ T option: every linear T
    // satisfies both (take S = Id - T, and S = Id), so they would be the same option twice.
    wrong: [lin(T`for which $T(${xv}) \neq \vec{0}$ for some $${xv} \in \mathbb{R}^n$`), lin(T`for which there is a linear $S : \mathbb{R}^n \to \mathbb{R}^n$ with $T \circ S = S \circ T$`), lin(T`for which $T \circ T = \operatorname{Id}$`)] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { text: true, name: 'the test for inverses of linear transformations', ctx: T`linear $${TS}$`, group: 'inverses and standard matrices',
    stmt: T`$S$ is the inverse of $T$ if and only if $${std('S')}$ is the inverse of $${std()}$. In particular, $T$ is invertible if and only if $${std()}$ is invertible.`,
    wrong: [T`$S$ is the inverse of $T$ if and only if $${std('S')} = ${std()}^T$.`, T`$S$ is the inverse of $T$ if and only if $${std('S')} = -${std()}$.`, T`$T$ is invertible if and only if $${std()}$ has no zero entries.`] },
];

export default { section: '5.4', questions, trueFalse, definitions, theorems };
