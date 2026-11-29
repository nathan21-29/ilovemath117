// Section 1.1: Vectors in ℝⁿ.
//
// Everything students see for this section lives in this file:
//   1. question generators (each `def({ id: '1.1-…' })`; the id is shown in the question card's footer),
//   2. `trueFalse`:   true/false statements, [statement, true?, explanation, 'definition' | 'theorem'],
//   3. `definitions`: the "Match the definition" bank (term, correct statement, near-miss wrong statements),
//   4. `theorems`:    the "Recall a theorem" bank.
// Questions here may only use material from Section 1.1 or earlier sections.
// After editing, run `npm test` from the project root.

import {
  T, add, sub, scale, norm2, isZero, paren, prod, col, pt, lc, mc,
} from '../../util.js';
import {
  x, y, u, v, w, d, R, OP, PQ, cross3, arrowFrom0,
} from './shared.js';

const questions = [];
const def = q => questions.push(q);

def({
  id: '1.1-add', section: '1.1', title: 'Add two vectors', ref: 'Definition of vector addition',
  generate(r) {
    const k = r.int(2, 4), a = r.vec(k, -9, 9), b = r.vec(k, -9, 9), s = add(a, b);
    return {
      prompt: T`Let $${x} = ${col(a)}$ and $${y} = ${col(b)}$. Compute $${x} + ${y}$.`,
      answer: { type: 'vector', n: k, expected: s },
      solution: T`Add corresponding entries (the definition of vector addition):
        $$${x} + ${y} = ${col(a.map((c, i) => `${c} + ${paren(b[i])}`))} = ${col(s)}.$$`,
    };
  },
});

def({
  id: '1.1-scalar', section: '1.1', title: 'Multiply by a scalar', ref: 'Definition of scalar multiplication',
  generate(r) {
    const k = r.int(2, 4), a = r.vec(k, -8, 8), c = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
    return {
      prompt: T`Let $${x} = ${col(a)}$. Compute $${c}${x}$.`,
      answer: { type: 'vector', n: k, expected: scale(c, a) },
      solution: T`Multiply every entry by the scalar $${c}$ (the definition of scalar multiplication):
        $$${c}${x} = ${col(a.map(t => prod(c, t)))} = ${col(scale(c, a))}.$$`,
    };
  },
});

def({
  id: '1.1-subtract', section: '1.1', title: 'Subtract vectors', ref: 'Definition of vector subtraction',
  generate(r) {
    const k = r.int(2, 4), a = r.vec(k, -9, 9), b = r.vec(k, -9, 9);
    const [p, q] = r.chance() ? [x, y] : [y, x];
    const [A, B] = p === x ? [a, b] : [b, a];
    return {
      prompt: T`Let $${x} = ${col(a)}$ and $${y} = ${col(b)}$. Compute $${p} - ${q}$.`,
      answer: { type: 'vector', n: k, expected: sub(A, B) },
      solution: T`Subtract corresponding entries (the definition of subtraction):
        $$${p} - ${q} = ${col(A.map((c, i) => `${c} - ${paren(B[i])}`))} = ${col(sub(A, B))}.$$
        Note the order matters: $${q} - ${p}$ would be the negative of this vector.`,
    };
  },
});

def({
  id: '1.1-points', section: '1.1', title: 'Vector from one point to another', ref: 'The vector from one point to another',
  generate(r) {
    const k = r.int(2, 3), A = r.vec(k, -7, 7), B = r.vec(k, -7, 7);
    return {
      prompt: T`Find the vector $${PQ('A', 'B')}$ from $${pt('A', A)}$ to $${pt('B', B)}$.`,
      answer: { type: 'vector', n: k, expected: sub(B, A) },
      solution: T`The vector from $A$ to $B$ is "head minus tail":
        $$${PQ('A', 'B')} = ${OP('B')} - ${OP('A')} = ${col(B)} - ${col(A)} = ${col(sub(B, A))}.$$`,
      hint: T`Use the position vectors: $${PQ('A', 'B')} = ${OP('B')} - ${OP('A')}$.`,
    };
  },
});

def({
  id: '1.1-equality', section: '1.1', title: 'Use equality of vectors', ref: 'Definition of equality of vectors',
  generate(r) {
    const vals = [r.int(-6, 6), r.int(-6, 6), r.int(-6, 6)];
    const p = r.nz(-5, 5), q = r.pick([-4, -3, -2, 2, 3, 4]), s = r.nz(-5, 5);
    const left = [T`a ${p > 0 ? '+' : '-'} ${Math.abs(p)}`, T`${q}b`, T`${s} - c`];
    const right = [vals[0] + p, q * vals[1], s - vals[2]];
    return {
      prompt: T`Find $a, b, c \in \mathbb{R}$ such that $$${col(left)} = ${col(right)}.$$`,
      answer: { type: 'numbers', labels: ['a', 'b', 'c'], expected: vals },
      solution: T`Two vectors are equal exactly when their corresponding entries are equal:
        $$a ${p > 0 ? '+' : '-'} ${Math.abs(p)} = ${right[0]},\qquad ${q}b = ${right[1]},\qquad ${s} - c = ${right[2]}.$$
        So $a = ${vals[0]}$, $b = ${vals[1]}$ and $c = ${vals[2]}$.`,
    };
  },
});

def({
  id: '1.1-solve', section: '1.1', title: 'Solve a vector equation', ref: 'Fundamental Properties of Vector Algebra',
  generate(r) {
    const k = r.int(2, 3), sol = r.vec(k, -5, 5), a = r.vec(k, -6, 6), c = r.pick([-3, -2, 2, 3, 4]);
    const b = add(scale(c, sol), a);
    return {
      prompt: T`Let $${u} = ${col(a)}$ and $${v} = ${col(b)}$. Find the vector $${x} \in ${R(k)}$ satisfying $$${c}${x} + ${u} = ${v}.$$`,
      answer: { type: 'vector', n: k, expected: sol },
      solution: T`Using the Fundamental Properties of Vector Algebra we can rearrange just as with real numbers:
        $$${x} = ${c < 0 ? '-' : ''}\frac{1}{${Math.abs(c)}}\left(${v} - ${u}\right) = ${c < 0 ? '-' : ''}\frac{1}{${Math.abs(c)}}${col(sub(b, a))} = ${col(sol)}.$$`,
    };
  },
});

def({
  id: '1.1-membership', cat: 'definition', section: '1.1', title: 'Which ℝⁿ does a vector live in?', ref: 'Vectors in ℝⁿ', kind: 'concept',
  generate(r) {
    const k = r.int(2, 5), a = r.vec(k, -9, 9);
    const opts = [2, 3, 4, 5].map(m => T`$${R(m)}$`);
    return {
      prompt: T`To which set does the vector $${col(a)}$ belong?`,
      answer: mc(r, opts[k - 2], opts.filter((_, i) => i !== k - 2)),
      solution: T`The vector has $${k}$ components, so it belongs to $${R(k)}$.`,
    };
  },
});

const PROPS = [
  { name: 'Addition is commutative', ex: c => T`${x} + ${y} = ${y} + ${x}` },
  { name: 'Addition is associative', ex: c => T`(${x} + ${y}) + ${w} = ${x} + (${y} + ${w})` },
  { name: 'Scalar multiplication is associative', ex: c => T`${c}(${c + 1}${x}) = (${c} \cdot ${c + 1})${x}` },
  { name: 'Distributive law (a vector times a sum of scalars)', ex: c => T`(${c} + ${c + 3})${x} = ${c}${x} + ${c + 3}${x}` },
  { name: 'Distributive law (a scalar times a sum of vectors)', ex: c => T`${c}(${x} + ${y}) = ${c}${x} + ${c}${y}` },
];
def({
  id: '1.1-property', cat: 'theorem', section: '1.1', title: 'Name the property of vector algebra', ref: 'Fundamental Properties of Vector Algebra', kind: 'concept',
  generate(r) {
    const p = r.pick(PROPS), c = r.int(2, 5);
    const others = PROPS.filter(o => o !== p).map(o => o.name).concat([T`$\mathbb{R}^n$ is closed under addition`]);
    return {
      prompt: T`Let $${w}, ${x}, ${y} \in \mathbb{R}^n$. Which property justifies $$${p.ex(c)}\,?$$`,
      answer: mc(r, p.name, r.sample(others, 3)),
      solution: T`This is one of the Fundamental Properties of Vector Algebra: ${p.name.toLowerCase()}.`,
    };
  },
});

def({
  id: '1.1-graph-read', section: '1.1', title: 'Read a vector from a picture', ref: 'Section 1.1', kind: 'graph',
  generate(r) {
    let A, B;
    do { A = [r.int(-5, 5), r.int(-5, 5)]; B = [r.int(-5, 5), r.int(-5, 5)]; } while (norm2(sub(B, A)) < 5);
    return {
      prompt: T`The arrow below is the directed line segment from $A$ to $B$. What vector does it represent?`,
      figure: { bbox: [-6.5, 6.5, 6.5, -6.5], draw: (b, c) => {
        b.create('point', A, { name: 'A', fixed: true, size: 3, color: c.ink, label: { offset: [-14, -10] } });
        b.create('point', B, { name: 'B', fixed: true, size: 3, color: c.ink });
        b.create('arrow', [A, B], { strokeColor: c.accent, strokeWidth: 3, fixed: true });
      } },
      answer: { type: 'vector', n: 2, expected: sub(B, A) },
      solution: T`Reading off the grid, $${pt('A', A)}$ and $${pt('B', B)}$, so
        $$${PQ('A', 'B')} = ${OP('B')} - ${OP('A')} = ${col(sub(B, A))}.$$`,
    };
  },
});

def({
  id: '1.1-graph-build', section: '1.1', title: 'Draw a sum or difference', ref: 'Section 1.1', kind: 'graph',
  generate(r) {
    let a, b, cs, target;
    do {
      a = [r.int(-4, 4), r.int(-4, 4)]; b = [r.int(-4, 4), r.int(-4, 4)];
      cs = r.pick([[1, 1], [1, -1], [-1, 1], [2, 1], [1, 2], [2, -1], [-1, -1]]);
      target = add(scale(cs[0], a), scale(cs[1], b));
    } while (isZero(cross3(a, b)) || target.some(t => Math.abs(t) > 7) || isZero(target));
    const expr = lc(cs, [u, v]);
    return {
      prompt: T`Drag the green point $P$ so that $${OP()} = ${expr}$, where $${u}$ and $${v}$ are shown below.`,
      answer: {
        type: 'graph', bbox: [-8.5, 8.5, 8.5, -8.5],
        setup(bd, c) {
          arrowFrom0(bd, a, u, c.accent);
          arrowFrom0(bd, b, v, c.accent2);
          const P = bd.create('point', [0.0001, 0.0001], { name: 'P', snapToGrid: true, size: 6, color: c.good, label: { fontSize: 16 } });
          bd.create('arrow', [[0, 0], P], { strokeColor: c.good, strokeWidth: 2, dash: 2, fixed: true });
          return () => [P.X(), P.Y()];
        },
        expected: target,
      },
      solution: T`From the picture, $${u} = ${col(a)}$ and $${v} = ${col(b)}$, so
        $$${expr} = ${col(target)}.$$ So $P$ should be at $${pt('', target)}$. Geometrically, place the vectors tip to tail.`,
    };
  },
});

// ---------- True or false ----------

const trueFalse = [
  [T`$${col([1, 2])} = ${col([1, 2, 0])}$`, false, T`They live in different spaces ($${R(2)}$ and $${R(3)}$), so they can never be equal.`, 'definition'],
  [T`$\vec{0}_{${R(2)}} = \vec{0}_{${R(3)}}$`, false, T`One has 2 entries and the other has 3, so they are different vectors.`, 'definition'],
  [T`For every $${x} \in \mathbb{R}^n$, $${x} + (-1)${x} = \vec{0}$.`, true, T`Each entry is $x_i - x_i = 0$.`, 'definition'],
  [T`For all $${x}, ${y} \in \mathbb{R}^n$, $${x} - ${y} = ${y} - ${x}$.`, false, T`In fact $${y} - ${x} = -(${x} - ${y})$, so they are equal only when $${x} = ${y}$.`, 'theorem'],
  [T`For all $c, d \in \mathbb{R}$ and $${x} \in \mathbb{R}^n$, $(c+d)${x} = c${x} + d${x}$.`, true, T`This is a distributive law, one of the Fundamental Properties of Vector Algebra.`, 'theorem'],
  [T`We can add a vector in $${R(2)}$ to a vector in $${R(3)}$.`, false, T`Vector addition is only defined for two vectors in the same $\mathbb{R}^n$.`, 'definition'],
  [T`$${col([1, 2])} = ${col([2, 1])}$`, false, T`The first entries differ ($1 \neq 2$), so the vectors are not equal.`, 'definition'],
  [T`If $${x} \in \mathbb{R}^n$ and $c \in \mathbb{R}$, then $c${x} \in \mathbb{R}^n$.`, true, T`$\mathbb{R}^n$ is closed under scalar multiplication, one of the Fundamental Properties of Vector Algebra.`, 'theorem'],
  [T`$${col([1, 2])} + ${col([3, -1])} = ${col([4, 1])}$`, true, T`Add corresponding entries: $1 + 3 = 4$ and $2 + (-1) = 1$.`, 'definition'],
  [T`For all $${x}, ${y} \in \mathbb{R}^n$, $${x} - ${y} = ${x} + (-1)${y}$.`, true, T`This is the definition of vector subtraction.`, 'definition'],
  [T`$0${x} = \vec{0}$ for every $${x} \in \mathbb{R}^n$.`, true, T`Each entry of $0${x}$ is $0 \cdot x_i = 0$.`, 'definition'],
  [T`For all $c \in \mathbb{R}$ and $${x}, ${y} \in \mathbb{R}^n$, $c(${x} + ${y}) = c${x} + ${y}$.`, false, T`The distributive law gives $c(${x} + ${y}) = c${x} + c${y}$. For instance with $c = 2$ and $${x} = \vec{0}$ the left side is $2${y}$, not $${y}$, unless $${y} = \vec{0}$.`, 'theorem'],
];

// ---------- Match the definition ----------

const definitions = [
  { term: 'the zero vector in ℝⁿ', def: T`the vector in $\mathbb{R}^n$ whose $n$ entries are all zero`,
    wrong: [T`the vector in $\mathbb{R}^n$ whose $n$ entries are all $1$`, T`the vector in $\mathbb{R}^n$ whose first entry is zero`,
      T`the vector in $\mathbb{R}^n$ whose $n$ entries add up to zero`] },
  { term: 'equality of vectors', def: T`$${x}, ${y} \in \mathbb{R}^n$ are equal if $x_i = y_i$ for every $i$`,
    wrong: [T`$${x}, ${y} \in \mathbb{R}^n$ are equal if $x_1 + \cdots + x_n = y_1 + \cdots + y_n$`,
      T`$${x}, ${y} \in \mathbb{R}^n$ are equal if they have the same entries in any order`,
      T`$${x}, ${y} \in \mathbb{R}^n$ are equal if $x_i = y_i$ for some $i$`] },
  { term: 'vector subtraction', def: T`$${x} - ${y} = ${x} + (-1)${y}$`,
    wrong: [T`$${x} - ${y} = ${y} + (-1)${x}$`, T`$${x} - ${y} = (-1)(${x} + ${y})$`,
      T`$${x} - ${y} = \begin{bmatrix} |x_1 - y_1| \\ \vdots \\ |x_n - y_n| \end{bmatrix}$`] },
];

// ---------- Recall a theorem ----------

const theorems = [];

export default { section: '1.1', questions, trueFalse, definitions, theorems };
