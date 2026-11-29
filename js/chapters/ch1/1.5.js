// Section 1.5: The Cross Product in ℝ³.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.5-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.5 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, scale, dot, cross, isZero, near, parallel, prod, col, lc,
} from '../../util.js';
import {
  x, y, w, d, e, R, N3, notParallel,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '1.5-cross', section: '1.5', title: 'Compute a cross product', ref: 'Definition of the cross product',
  generate(r) {
    const a = r.vec(3, -5, 5), b = r.vec(3, -5, 5), c = cross(a, b);
    return {
      prompt: T`Compute $${x} \times ${y}$ for $${x} = ${col(a)}$ and $${y} = ${col(b)}$.`,
      answer: { type: 'vector', n: 3, expected: c },
      solution: T`By the definition of the cross product,
        $$${x}\times${y} = ${col([
          `${prod(a[1], b[2])} - ${prod(b[1], a[2])}`,
          `-\\big(${prod(a[0], b[2])} - ${prod(b[0], a[2])}\\big)`,
          `${prod(a[0], b[1])} - ${prod(b[0], a[1])}`,
        ])} = ${col(c)}.$$`,
    };
  },
});

def({
  id: '1.5-props', cat: 'theorem', section: '1.5', title: 'Use properties of the cross product', ref: 'Properties of the cross product',
  generate(r) {
    const W = r.vec(3, -6, 6), c = r.pick([-3, -2, 2, 3, 4]);
    // Property names, as in the Properties of the Cross Product.
    const anti = T`$${y}\times${x} = -(${x}\times${y})$`, self = T`$${x}\times${x} = \vec{0}$`;
    const forms = [
      [T`${y}\times${x}`, -1, T`The cross product is anticommutative: ${anti}.`],
      [T`(${c}${x})\times${y}`, c, T`Scalars factor out of a cross product: $(${c}${x})\times${y} = ${c}(${x}\times${y})$.`],
      [T`${y}\times(${c}${x})`, -c, T`Factor out the scalar, then use anticommutativity: $${y}\times(${c}${x}) = ${c}(${y}\times${x}) = ${-c}(${x}\times${y})$.`],
      [T`${x}\times(${x}+${y})`, 1, T`The cross product distributes over addition, and ${self}: $${x}\times(${x}+${y}) = ${x}\times${x} + ${x}\times${y} = \vec{0} + ${x}\times${y}$.`],
      [T`(${x}+${y})\times${y}`, 1, T`The cross product distributes over addition, and $${y}\times${y} = \vec{0}$: $(${x}+${y})\times${y} = ${x}\times${y} + ${y}\times${y} = ${x}\times${y}$.`],
      [T`(${x}-${y})\times(${x}+${y})`, 2, T`Distribute, then use $${x}\times${x} = ${y}\times${y} = \vec{0}$ and ${anti}: $${x}\times${x} + ${x}\times${y} - ${y}\times${x} - ${y}\times${y} = 2(${x}\times${y})$.`],
      [T`(${c}${x}+${y})\times${x}`, -1, T`Distribute and factor out the scalar, then use ${self} and anticommutativity: $${c}(${x}\times${x}) + ${y}\times${x} = \vec{0} - ${x}\times${y}$.`],
    ];
    const [expr, k, why] = r.pick(forms);
    return {
      prompt: T`Suppose $${x}, ${y} \in ${R(3)}$ satisfy $${x}\times${y} = ${col(W)}$. Compute $${expr}$.`,
      answer: { type: 'vector', n: 3, expected: scale(k, W).map(t => t + 0) },
      solution: T`${why} So the answer is $${k === 1 ? col(W) : `${lc([k], [col(W)])} = ${col(scale(k, W).map(t => t + 0))}`}$.`,
    };
  },
});

def({
  id: '1.5-orth-both', section: '1.5', title: 'Find a vector orthogonal to two vectors', ref: 'The cross product is orthogonal to both vectors',
  generate(r) {
    const a = r.vec(3, -4, 4), b = notParallel(r, a, -4, 4), c = cross(a, b);
    return {
      prompt: T`Find a nonzero vector orthogonal to both $${x} = ${col(a)}$ and $${y} = ${col(b)}$.`,
      answer: {
        type: 'vector', n: 3, example: c,
        check(vals) {
          if (isZero(vals)) return { ok: false, msg: 'The vector must be nonzero.' };
          if (!near(dot(vals, a), 0)) return { ok: false, msg: T`Your vector is not orthogonal to $${x}$ (dot product $${+dot(vals, a).toFixed(4)}$).` };
          if (!near(dot(vals, b), 0)) return { ok: false, msg: T`Your vector is not orthogonal to $${y}$ (dot product $${+dot(vals, b).toFixed(4)}$).` };
          return { ok: true };
        },
      },
      solution: T`The cross product $${x}\times${y}$ is orthogonal to both $${x}$ and $${y}$, so compute it:
        $$${x}\times${y} = ${col(c)}.$$ Any nonzero multiple of it is also accepted.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`$${x}\times${y} = ${y}\times${x}$ for all $${x}, ${y}\in${R(3)}$.`, false, T`In fact $${x}\times${y} = -(${y}\times${x})$ (a property of the cross product).`, 'theorem'],
  [T`For all $${x}, ${y} \in ${R(3)}$, $${x}\times${y}$ is orthogonal to both $${x}$ and $${y}$.`, true, T`This is a basic property of the cross product.`, 'theorem'],
  [T`$${x}\times${x} = \vec{0}$ for every $${x}\in${R(3)}$.`, true, T`This is a property of the cross product: $${x}\times${x} = \vec{0}$.`, 'theorem'],
  [T`The cross product is defined for vectors in $${R(2)}$.`, false, T`In these notes the cross product is only defined in $${R(3)}$.`, 'definition'],
  [T`The cross product of two vectors in $${R(3)}$ is a real number.`, false, T`It is a vector in $${R(3)}$; it's the dot product that gives a number.`, 'definition'],
  [T`$(${x}\times${y})\cdot${x} = 0$ for all $${x}, ${y}\in${R(3)}$.`, true, T`$${x}\times${y}$ is orthogonal to $${x}$.`, 'theorem'],
  [T`The cross product of two vectors in $${R(3)}$ is a vector in $${R(3)}$.`, true, T`By definition $${x}\times${y} \in ${R(3)}$; it's the dot product that gives a real number.`, 'definition'],
  [T`$${col([1, 0, 0])}\times${col([0, 1, 0])} = ${col([0, 0, 1])}$`, true, T`By the definition, the entries are $0(0) - 1(0) = 0$, $-\big(1(0) - 0(0)\big) = 0$ and $1(1) - 0(0) = 1$.`, 'definition'],
  [T`$(${x}\times${y})\times${w} = ${x}\times(${y}\times${w})$ for all $${x}, ${y}, ${w} \in ${R(3)}$.`, false, T`The cross product is not associative: with $${x} = ${y} = ${e(1)}$ and $${w} = ${e(2)}$, the left side is $\vec{0}\times${e(2)} = \vec{0}$ but the right side is $${e(1)}\times${e(3)} = -${e(2)}$.`, 'theorem'],
  [T`For all $${x}, ${y} \in ${R(3)}$: if $${x}\times${y} = \vec{0}$, then $${x} = \vec{0}$ or $${y} = \vec{0}$.`, false, T`$${x}\times${x} = \vec{0}$ for every $${x}$, including nonzero ones.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the cross product of x and y in ℝ³', def: T`the vector $\begin{bmatrix} x_2y_3 - y_2x_3 \\ -(x_1y_3 - y_1x_3) \\ x_1y_2 - y_1x_2 \end{bmatrix}$`,
    wrong: [T`the vector $\begin{bmatrix} x_2y_3 - y_2x_3 \\ x_1y_3 - y_1x_3 \\ x_1y_2 - y_1x_2 \end{bmatrix}$`,
      T`the vector $\begin{bmatrix} x_2y_3 + y_2x_3 \\ -(x_1y_3 + y_1x_3) \\ x_1y_2 + y_1x_2 \end{bmatrix}$`,
      T`the vector $\begin{bmatrix} x_1y_2 - y_1x_2 \\ -(x_1y_3 - y_1x_3) \\ x_2y_3 - y_2x_3 \end{bmatrix}$`,
      T`the vector $\begin{bmatrix} x_1y_1 \\ x_2y_2 \\ x_3y_3 \end{bmatrix}$`] },
];

// ---------- Recall a theorem ----------

const theorems = [
  { name: 'a property of the cross product', ctx: N3,
    stmt: T`${x}\times${y} \text{ is orthogonal to both } ${x} \text{ and } ${y}`,
    wrong: [T`${x}\times${y} \text{ is parallel to both } ${x} \text{ and } ${y}`,
      T`${x}\times${y} \text{ is orthogonal to } ${x} \text{ but not necessarily to } ${y}`,
      T`${x}\times${y} \text{ is orthogonal to both } ${x} \text{ and } ${y} \text{ only when } ${x}\cdot${y} = 0`] },
  { name: 'a property of the cross product', ctx: T`${x} \in ${R(3)}`, group: 'the Properties of the Cross Product',
    stmt: T`${x}\times${x} = \vec{0}`,
    wrong: [T`${x}\times${x} = \|${x}\|^2`, T`${x}\times${x} = ${x}`, T`${x}\times${x} = 1`] },
  { name: 'a property of the cross product', ctx: N3, group: 'the Properties of the Cross Product',
    stmt: T`${x}\times${y} = -(${y}\times${x})`,
    wrong: [T`${x}\times${y} = ${y}\times${x}`, T`(-${x})\times${y} = ${x}\times${y}`, T`${x}\times${y} = \vec{0} \text{ only when } ${x} = \vec{0}`] },
  { name: 'a property of the cross product', ctx: T`${N3} \text{ and } c \in \mathbb{R}`, group: 'the Properties of the Cross Product',
    stmt: T`(c${x})\times${y} = c(${x}\times${y}) = ${x}\times(c${y})`,
    wrong: [T`(c${x})\times(c${y}) = c(${x}\times${y})`, T`(c${x})\times${y} = c^2(${x}\times${y})`, T`(c${x})\times${y} = -c(${x}\times${y})`] },
];

export default { section: '1.5', questions, trueFalse, definitions, theorems };
